/*
 * Quiet Live Face & Studio Scan Agent (MediaPipe 478-Point FaceLandmarker)
 * Runs silently in the background at ~20-30 FPS.
 * Surfaces ONLY 1 calm, plain-English human cue when needed — zero noisy dashboards.
 * Also tracks scene-aware eye gaze (Lens vs Screen) and selects the cleanest
 * anchor frame & office-swap separation metrics for the AI Avatar pipeline.
 */

const MEDIAPIPE_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

const ISSUE_PRIORITY = ["noFace", "headroom", "lighting", "pose", "gaze", "expression"];
const PERSIST_SCANS = 3; // ~0.5s at ~6 scans/sec before surfacing a cue
const CLEAR_SCANS = 2;   // consecutive clean scans before clearing an active cue

export class QuietFaceAgent {
  constructor() {
    this.landmarker = null;
    this.loading = false;
    this.ready = false;
    this.lastVideoTime = -1;
    this._resetCoachingState();
  }

  _resetCoachingState() {
    this.streaks = {
      noFace: 0,
      headroom: 0,
      lighting: 0,
      pose: 0,
      gaze: 0,
      expression: 0,
    };
    this.lastTexts = {
      noFace: null,
      headroom: null,
      lighting: null,
      pose: null,
      gaze: null,
      expression: null,
    };
    this.activeKey = null;
    this.activeCue = null;
    this.clearCount = 0;
    this.lastExpectedGaze = null;
  }

  _resolveCue(rawIssues, expectedGaze) {
    if (this.lastExpectedGaze !== null && this.lastExpectedGaze !== expectedGaze) {
      this.streaks.gaze = 0;
      this.lastTexts.gaze = null;
      if (this.activeKey === "gaze") {
        this.activeKey = null;
        this.activeCue = null;
        this.clearCount = 0;
      }
    }
    this.lastExpectedGaze = expectedGaze;

    for (const key of ISSUE_PRIORITY) {
      const issue = rawIssues[key];
      if (issue) {
        if (this.lastTexts[key] === issue.text) {
          this.streaks[key] += 1;
        } else {
          this.lastTexts[key] = issue.text;
          this.streaks[key] = 1;
        }
      } else {
        this.lastTexts[key] = null;
        this.streaks[key] = 0;
      }
    }

    let promotedKey = null;
    for (const key of ISSUE_PRIORITY) {
      if (this.streaks[key] >= PERSIST_SCANS && rawIssues[key]) {
        promotedKey = key;
        break;
      }
    }

    if (promotedKey) {
      const issue = rawIssues[promotedKey];
      this.activeKey = promotedKey;
      this.activeCue = { level: issue.level, text: issue.text, quiet: false };
      this.clearCount = 0;
      return this.activeCue;
    }

    if (this.activeKey) {
      if (rawIssues[this.activeKey]) {
        this.clearCount = 0;
        return this.activeCue;
      }
      this.clearCount += 1;
      if (this.clearCount < CLEAR_SCANS) {
        return this.activeCue;
      }
      this.activeKey = null;
      this.activeCue = null;
      this.clearCount = 0;
    }

    return { level: "ok", text: null, quiet: true };
  }

  async init(onReady) {
    if (this.ready || this.loading) return this.ready;
    this.loading = true;
    try {
      const vision = await import(`${MEDIAPIPE_CDN}/+esm`);
      const fileset = await vision.FilesetResolver.forVisionTasks(`${MEDIAPIPE_CDN}/wasm`);
      try {
        this.landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
          outputFacialTransformationMatrixes: true,
        });
      } catch {
        this.landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
          outputFacialTransformationMatrixes: true,
        });
      }
      this._resetCoachingState();
      this.ready = true;
      this.loading = false;
      onReady?.(true);
      return true;
    } catch {
      this.loading = false;
      onReady?.(false);
      return false;
    }
  }

  /**
   * Analyze a single live video frame.
   * expectedGaze: "lens" (Scenes 1, 4, 6) | "screen" (Scenes 2, 3, 5)
   */
  scan(videoEl, rgba, sw = 160, sh = 90, expectedGaze = "lens") {
    if (!this.ready || !this.landmarker || !videoEl || videoEl.readyState < 2) return null;
    if (videoEl.currentTime === this.lastVideoTime) return null;
    this.lastVideoTime = videoEl.currentTime;

    const res = this.landmarker.detectForVideo(videoEl, performance.now());
    if (!res.faceLandmarks || !res.faceLandmarks.length) {
      const cue = this._resolveCue(
        { noFace: { level: "warn", text: "Step into the center frame" } },
        expectedGaze
      );
      return {
        faceDetected: false,
        headroomOk: false,
        lightOk: false,
        poseOk: false,
        gazeOk: false,
        gazeLockPct: 0,
        yaw: 0,
        pitch: 0,
        roll: 0,
        faceLum: 0,
        lightSymDelta: 0,
        wallUniformity: 0,
        backlightDelta: 0,
        emotion: "none",
        anchorScore: 0,
        cue,
      };
    }

    const lm = res.faceLandmarks[0];
    const bs = {};
    if (res.faceBlendshapes?.length) {
      for (const c of res.faceBlendshapes[0].categories) bs[c.categoryName] = c.score;
    }

    // 1. Headroom & Centering (Never crop hair/top-of-head)
    const forehead = lm[10];
    const chin = lm[152];
    const leftTemple = lm[234];
    const rightTemple = lm[454];
    const faceHeight = Math.max(0.05, chin.y - forehead.y);
    const estHairTopY = forehead.y - faceHeight * 0.28;
    const centerX = (leftTemple.x + rightTemple.x) / 2;
    const centerOffset = centerX - 0.5;

    let headroomOk = true;
    let headroomCue = null;
    if (estHairTopY < 0.045) {
      headroomOk = false;
      headroomCue = "Lower head slightly — hair near top";
    } else if (faceHeight > 0.46) {
      headroomOk = false;
      headroomCue = "Scoot back a touch";
    } else if (faceHeight < 0.19) {
      headroomOk = false;
      headroomCue = "Move a bit closer to camera";
    } else if (Math.abs(centerOffset) > 0.11) {
      headroomOk = false;
      headroomCue = "Center yourself in frame";
    }

    // 2. 3D Head Pose (Yaw, Pitch, Roll)
    let yaw = 0, pitch = 0, roll = 0;
    if (res.facialTransformationMatrixes?.length) {
      const m = res.facialTransformationMatrixes[0].data;
      const sy = Math.sqrt(m[0] * m[0] + m[1] * m[1]);
      pitch = Math.atan2(m[6], m[10]) * (180 / Math.PI);
      yaw = Math.atan2(-m[2], sy) * (180 / Math.PI);
      roll = Math.atan2(m[1], m[0]) * (180 / Math.PI);
    }

    let poseOk = true;
    let poseCue = null;
    if (Math.abs(pitch) > 15) {
      poseOk = false;
      poseCue = pitch > 0 ? "Raise laptop slightly to eye level" : "Tilt screen down to eye level";
    } else if (Math.abs(yaw) > 18) {
      poseOk = false;
      poseCue = "Face more toward the camera";
    } else if (Math.abs(roll) > 12) {
      poseOk = false;
      poseCue = "Level your head — slight tilt";
    }

    // 3. Scene-Aware Eye Gaze (Lens vs Natural Screen Glance)
    const lookH = Math.max(bs.eyeLookInLeft || 0, bs.eyeLookOutLeft || 0, bs.eyeLookInRight || 0, bs.eyeLookOutRight || 0);
    const lookDown = Math.max(bs.eyeLookDownLeft || 0, bs.eyeLookDownRight || 0);
    const blink = ((bs.eyeBlinkLeft || 0) + (bs.eyeBlinkRight || 0)) / 2;
    const isBlinking = blink > 0.55;
    const gazeLockPct = isBlinking
      ? 85
      : Math.max(0, Math.min(100, Math.round((1 - Math.max(lookH * 1.15, lookDown * 1.05) * 1.3) * 100)));

    let gazeOk = true;
    let gazeCue = null;
    if (!isBlinking) {
      if (expectedGaze === "lens" && gazeLockPct < 60) {
        gazeOk = false;
        gazeCue = "Lift eyes up to the camera lens";
      } else if (expectedGaze === "screen" && lookH > 0.68) {
        gazeOk = false;
        gazeCue = "Keep eyes on the screen preview";
      }
    }

    // 4. Calm Expression / Engagement (Quiet micro-coaching only when noticeably furrowed/squinting)
    const smile = ((bs.mouthSmileLeft || 0) + (bs.mouthSmileRight || 0)) / 2;
    const browDown = ((bs.browDownLeft || 0) + (bs.browDownRight || 0)) / 2;
    const eyeSquint = ((bs.eyeSquintLeft || 0) + (bs.eyeSquintRight || 0)) / 2;
    const mouthOpen = bs.jawOpen || 0;
    let emotion = "warm_calm";
    let emotionCue = null;
    if (browDown > 0.45 || (eyeSquint > 0.62 && smile < 0.2)) {
      emotion = "tense";
      emotionCue = "Relax your brow — soft smile";
    } else if (smile > 0.25) {
      emotion = "warm_smiling";
    }

    // 5. Cheek Lighting & Office-Swap Background Cleanliness
    let faceLum = 135, lightSymDelta = 0, wallUniformity = 85, backlightDelta = 0;
    let lightOk = true, lightCue = null;
    if (rgba) {
      const samplePatch = (nx, ny) => {
        const cx = Math.max(2, Math.min(sw - 3, Math.round(nx * sw)));
        const cy = Math.max(2, Math.min(sh - 3, Math.round(ny * sh)));
        let s = 0, n = 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const idx = ((cy + dy) * sw + (cx + dx)) * 4;
            s += 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
            n++;
          }
        }
        return s / Math.max(1, n);
      };
      const leftLum = samplePatch(lm[50].x, lm[50].y);
      const rightLum = samplePatch(lm[280].x, lm[280].y);
      faceLum = (leftLum + rightLum) / 2;
      lightSymDelta = Math.abs(leftLum - rightLum);

      // Measure background brightness + uniformity (for clean AI office background swap)
      let bgSum = 0, bgSq = 0, bgN = 0;
      for (let y = 4; y < sh - 4; y += 2) {
        for (let x = 4; x < sw - 4; x += 2) {
          if (x > sw * 0.26 && x < sw * 0.74 && y > sh * 0.12) continue;
          const idx = (y * sw + x) * 4;
          const l = 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
          bgSum += l; bgSq += l * l; bgN++;
        }
      }
      const bgMean = bgSum / Math.max(1, bgN);
      const bgStd = Math.sqrt(Math.max(0, bgSq / Math.max(1, bgN) - bgMean * bgMean));
      backlightDelta = bgMean - faceLum;
      wallUniformity = Math.max(0, Math.min(100, Math.round(100 - bgStd * 1.15)));

      if (faceLum < 72) {
        lightOk = false;
        lightCue = "Turn on Mac Edge Light (top bar)";
      } else if (backlightDelta > 44) {
        lightOk = false;
        lightCue = "Bright window behind you — turn around";
      } else if (lightSymDelta > 42) {
        lightOk = false;
        lightCue = "One side in shadow — turn on Edge Light";
      }
    }

    // Debounced calm coaching whisper (surfaces ONLY after 3 consecutive scans, clears smoothly)
    const cue = this._resolveCue(
      {
        headroom: headroomCue ? { level: "warn", text: headroomCue } : null,
        lighting: lightCue ? { level: "warn", text: lightCue } : null,
        pose: poseCue ? { level: "warn", text: poseCue } : null,
        gaze: gazeCue ? { level: "tip", text: gazeCue } : null,
        expression: emotionCue ? { level: "tip", text: emotionCue } : null,
      },
      expectedGaze
    );

    // Anchor Frame Quality Score (0–100) for InfiniteTalk / Office Swap base frame extraction
    let anchorScore = 100;
    if (!headroomOk) anchorScore -= 30;
    if (!lightOk) anchorScore -= 25;
    if (blink > 0.35) anchorScore -= 35; // never pick a blinking frame
    if (mouthOpen > 0.18) anchorScore -= 20; // prefer relaxed closed-mouth neutral/micro-smile anchor
    anchorScore -= Math.min(20, Math.abs(yaw) * 1.2 + Math.abs(pitch) * 1.2 + Math.abs(roll) * 0.8);
    anchorScore -= Math.min(15, lightSymDelta * 0.3);
    anchorScore = Math.max(0, Math.round(anchorScore));

    return {
      faceDetected: true,
      headroomOk,
      poseOk,
      gazeOk,
      lightOk,
      gazeLockPct,
      yaw: +yaw.toFixed(1),
      pitch: +pitch.toFixed(1),
      roll: +roll.toFixed(1),
      faceLum: Math.round(faceLum),
      lightSymDelta: Math.round(lightSymDelta),
      wallUniformity,
      backlightDelta: Math.round(backlightDelta),
      emotion,
      anchorScore,
      cue,
    };
  }
}
