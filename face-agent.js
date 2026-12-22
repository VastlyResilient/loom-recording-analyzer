/*
 * Super-Intelligent Live Face Scan Agent
 * Powered by Google MediaPipe FaceLandmarker (478 3D landmarks + 52 ARKit blendshapes + 4x4 Head Pose Matrix)
 * Runs 100% client-side in WebGL/WASM at ~30 FPS.
 *
 * Tracks in real time:
 *  - Full 478-point facial mapping contours (oval, brows, eyes, irises, nose, lips)
 *  - Exact Headroom & Crop Guard (prevents cropped hair/top-of-head!)
 *  - 3D Head Orientation (Yaw, Pitch, Roll in degrees)
 *  - Iris Eye-Contact / Lens Gaze Lock %
 *  - 52-Blendshape Emotion & Micro-Expression Engine (Warmth/Smile, Calm Brow, Eye Engagement, Lip Clarity, Tension)
 *  - Left vs Right Cheek Lighting Symmetry (samples real face pixels at cheek landmarks)
 */

const MEDIAPIPE_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

// Clean studio contour landmark chains (subset of 478 landmarks for crisp, low-clutter HUD)
const FACE_OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 10];
const LEFT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 33];
const RIGHT_EYE = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398, 362];
const LEFT_BROW = [70, 63, 105, 66, 107];
const RIGHT_BROW = [336, 296, 334, 293, 300];
const OUTER_LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185, 61];
const NOSE_BRIDGE = [168, 6, 197, 195, 5, 4, 1];

export class FaceScanAgent {
  constructor() {
    this.landmarker = null;
    this.loading = false;
    this.ready = false;
    this.error = null;
    this.lastVideoTime = -1;
  }

  async init(onStatus) {
    if (this.ready) return true;
    if (this.loading) return false;
    this.loading = true;
    onStatus?.("Loading 478-pt AI Face Scan Engine...");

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
        // Fallback cleanly to CPU delegate if WebGL GPU unavailable
        this.landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: "CPU" },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
          outputFacialTransformationMatrixes: true,
        });
      }
      this.ready = true;
      this.loading = false;
      onStatus?.("478-pt AI Face Scan Active ✓");
      return true;
    } catch (err) {
      this.loading = false;
      this.error = err.message || String(err);
      onStatus?.(`Face Scan fallback (${this.error})`);
      return false;
    }
  }

  /**
   * Run 478-point landmark + 52-blendshape + 3D pose scan on current video frame.
   * Also samples cheek lighting symmetry from optional low-res RGBA buffer (w x h).
   */
  scanFrame(videoEl, sampleRgba = null, sw = 160, sh = 90) {
    if (!this.ready || !this.landmarker || !videoEl || videoEl.readyState < 2) return null;
    if (videoEl.currentTime === this.lastVideoTime) return null;
    this.lastVideoTime = videoEl.currentTime;

    const res = this.landmarker.detectForVideo(videoEl, performance.now());
    if (!res.faceLandmarks || !res.faceLandmarks.length) {
      return {
        faceDetected: false,
        coachTip: "No face detected — step into center frame and face the camera.",
      };
    }

    const lm = res.faceLandmarks[0];
    const bsMap = {};
    if (res.faceBlendshapes && res.faceBlendshapes.length) {
      for (const c of res.faceBlendshapes[0].categories) {
        bsMap[c.categoryName] = c.score;
      }
    }

    // 1. Exact Headroom, Eye-Level, Framing & Distance Analysis (0..1 normalized coords)
    const forehead = lm[10];
    const chin = lm[152];
    const leftEdge = lm[234];
    const rightEdge = lm[454];
    const leftEyeCenter = lm[468] || lm[159];
    const rightEyeCenter = lm[473] || lm[386];

    const faceHeight = Math.max(0.05, chin.y - forehead.y);
    const estHairTopY = forehead.y - faceHeight * 0.28; // accounts for hair above forehead!
    const eyeLineY = (leftEyeCenter.y + rightEyeCenter.y) / 2;
    const centerX = (leftEdge.x + rightEdge.x) / 2;
    const centerOffsetX = centerX - 0.5; // negative = shifted left, positive = right

    let framingStatus = "pass";
    let framingNote = "Headroom & centering ideal for AI Avatar cloning ✓";
    if (estHairTopY < 0.04) {
      framingStatus = "fail";
      framingNote = "Top of head is too close to edge! Tilt camera slightly UP or sit lower.";
    } else if (estHairTopY > 0.26) {
      framingStatus = "warn";
      framingNote = "Too much empty space above head — tilt camera slightly DOWN so eyes sit in green band.";
    } else if (faceHeight > 0.48) {
      framingStatus = "warn";
      framingNote = "Slightly too close to camera — scoot back 6–10 inches so shoulders frame cleanly.";
    } else if (faceHeight < 0.19) {
      framingStatus = "warn";
      framingNote = "Too far from camera — move closer so AI captures crisp lip & eye detail.";
    } else if (Math.abs(centerOffsetX) > 0.11) {
      framingStatus = "warn";
      framingNote = centerOffsetX > 0 ? "Shift slightly left to center your face." : "Shift slightly right to center your face.";
    } else if (eyeLineY < 0.28 || eyeLineY > 0.52) {
      framingStatus = "warn";
      framingNote = "Adjust chair or laptop height so eyes sit inside the green Eye Zone.";
    }

    // 2. 3D Head Orientation (Yaw, Pitch, Roll in degrees from 4x4 column-major matrix)
    let yaw = 0, pitch = 0, roll = 0;
    if (res.facialTransformationMatrixes && res.facialTransformationMatrixes.length) {
      const m = res.facialTransformationMatrixes[0].data;
      // MediaPipe matrix is column-major 4x4: r00=m[0], r10=m[1], r20=m[2], r01=m[4], r11=m[5], r21=m[6], r02=m[8], r12=m[9], r22=m[10]
      const r00 = m[0], r10 = m[1], r20 = m[2];
      const r21 = m[6], r22 = m[10];
      const sy = Math.sqrt(r00 * r00 + r10 * r10);
      pitch = Math.atan2(r21, r22) * (180 / Math.PI);
      yaw = Math.atan2(-r20, sy) * (180 / Math.PI);
      roll = Math.atan2(r10, r00) * (180 / Math.PI);
    }

    const poseMax = Math.max(Math.abs(yaw), Math.abs(pitch));
    let poseStatus = "pass";
    let poseNote = `Level & facing lens (Yaw ${Math.round(yaw)}° · Pitch ${Math.round(pitch)}° · Roll ${Math.round(roll)}°)`;
    if (Math.abs(pitch) > 15) {
      poseStatus = "fail";
      poseNote = pitch > 0 ? "Camera too low (looking down at lens) — raise laptop on stand/books!" : "Camera too high (chin tilted up) — lower camera to eye level.";
    } else if (Math.abs(yaw) > 16) {
      poseStatus = "warn";
      poseNote = `Head turned ${Math.round(Math.abs(yaw))}° off-axis — face directly into the camera lens.`;
    } else if (Math.abs(roll) > 9) {
      poseStatus = "warn";
      poseNote = `Head tilted ${Math.round(Math.abs(roll))}° sideways — keep shoulders & head level.`;
    }

    // 3. True Iris Gaze Lock (Looking into Camera Lens vs Reading Off-Screen)
    const lookAwayH = Math.max(
      bsMap.eyeLookInLeft || 0,
      bsMap.eyeLookOutLeft || 0,
      bsMap.eyeLookInRight || 0,
      bsMap.eyeLookOutRight || 0
    );
    const lookDown = Math.max(bsMap.eyeLookDownLeft || 0, bsMap.eyeLookDownRight || 0);
    const lookUp = Math.max(bsMap.eyeLookUpLeft || 0, bsMap.eyeLookUpRight || 0);
    const blinkAvg = ((bsMap.eyeBlinkLeft || 0) + (bsMap.eyeBlinkRight || 0)) / 2;

    const gazeDeviation = Math.max(lookAwayH * 1.15, lookDown * 1.05, lookUp * 0.9);
    const gazeLockPct = blinkAvg > 0.65 ? 85 : Math.max(0, Math.min(100, Math.round((1 - gazeDeviation * 1.35) * 100)));
    let gazeStatus = "pass";
    let gazeNote = `Locked on camera lens (${gazeLockPct}%) ✓`;
    if (gazeLockPct < 58) {
      gazeStatus = "fail";
      gazeNote = lookDown > lookAwayH
        ? "Eyes looking down at screen — lift gaze up to the green lens beacon!"
        : "Eyes drifting sideways — look directly into the webcam lens.";
    } else if (gazeLockPct < 76) {
      gazeStatus = "warn";
      gazeNote = `Slightly off-lens (${gazeLockPct}%) — glance straight into the lens.`;
    }

    // 4. 52-Blendshape Emotion & Micro-Expression Engine
    const smile = Math.min(1, ((bsMap.mouthSmileLeft || 0) + (bsMap.mouthSmileRight || 0)) / 1.5);
    const cheekWarmth = ((bsMap.cheekSquintLeft || 0) + (bsMap.cheekSquintRight || 0)) / 2;
    const warmthPct = Math.min(100, Math.round((smile * 0.75 + cheekWarmth * 0.25) * 130));

    const browTension = ((bsMap.browDownLeft || 0) + (bsMap.browDownRight || 0)) / 2;
    const browStress = bsMap.browInnerUp || 0;
    const eyeSquint = ((bsMap.eyeSquintLeft || 0) + (bsMap.eyeSquintRight || 0)) / 2;
    const mouthPress = ((bsMap.mouthPressLeft || 0) + (bsMap.mouthPressRight || 0)) / 2;
    const tensionPct = Math.min(100, Math.round((browTension * 0.55 + browStress * 0.2 + mouthPress * 0.25) * 140));
    const calmPct = Math.max(0, 100 - tensionPct);

    const alertnessPct = Math.min(100, Math.max(20, Math.round((1 - blinkAvg * 0.7 - eyeSquint * 0.3) * 100)));

    const lipMotion = Math.min(
      1,
      (bsMap.jawOpen || 0) * 1.3 +
      (bsMap.mouthFunnel || 0) * 0.7 +
      (bsMap.mouthPucker || 0) * 0.6 +
      ((bsMap.mouthStretchLeft || 0) + (bsMap.mouthStretchRight || 0)) * 0.5
    );
    const lipClarityPct = Math.min(100, Math.round(lipMotion * 115));

    // Dominant Emotion Label
    let emotionLabel = "Calm & Neutral";
    let emotionTone = "pass";
    if (tensionPct >= 45) {
      emotionLabel = "Tense / Furrowed Brow";
      emotionTone = "warn";
    } else if (warmthPct >= 35 && calmPct >= 65) {
      emotionLabel = "Warm & Confident ✓";
      emotionTone = "pass";
    } else if (warmthPct >= 15 && calmPct >= 70) {
      emotionLabel = "Approachable & Relaxed ✓";
      emotionTone = "pass";
    } else if (eyeSquint > 0.45) {
      emotionLabel = "Squinting (Check Screen Glare)";
      emotionTone = "warn";
    }

    // 5. Left vs Right Cheek Lighting Symmetry (Real pixel sampling at exact face cheeks!)
    let leftCheekLum = null, rightCheekLum = null, lightSymDelta = 0, lightSymStatus = "pass", lightSymNote = "Even studio lighting across both sides of face ✓";
    if (sampleRgba) {
      const samplePatch = (nx, ny) => {
        const cx = Math.max(2, Math.min(sw - 3, Math.round(nx * sw)));
        const cy = Math.max(2, Math.min(sh - 3, Math.round(ny * sh)));
        let sum = 0, n = 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const idx = ((cy + dy) * sw + (cx + dx)) * 4;
            sum += 0.299 * sampleRgba[idx] + 0.587 * sampleRgba[idx + 1] + 0.114 * sampleRgba[idx + 2];
            n++;
          }
        }
        return sum / Math.max(1, n);
      };
      // Landmarks #50 (left cheek) & #280 (right cheek)
      const lc = lm[50], rc = lm[280];
      leftCheekLum = Math.round(samplePatch(lc.x, lc.y));
      rightCheekLum = Math.round(samplePatch(rc.x, rc.y));
      lightSymDelta = Math.abs(leftCheekLum - rightCheekLum);
      if (lightSymDelta > 42) {
        lightSymStatus = "fail";
        lightSymNote = `Strong side shadow (L:${leftCheekLum} vs R:${rightCheekLum}) — turn ON Edge Light or face light evenly!`;
      } else if (lightSymDelta > 26) {
        lightSymStatus = "warn";
        lightSymNote = `Slight side shadow (L:${leftCheekLum} vs R:${rightCheekLum}) — bump Edge Light brightness up.`;
      } else {
        lightSymNote = `Balanced L/R lighting (${leftCheekLum} vs ${rightCheekLum}) ✓`;
      }
    }

    // Prioritize top single live coach tip
    let coachTip = "Picture-perfect face lock — ready for 1080p AI Avatar capture!";
    if (framingStatus === "fail") coachTip = framingNote;
    else if (poseStatus === "fail") coachTip = poseNote;
    else if (gazeStatus === "fail") coachTip = gazeNote;
    else if (lightSymStatus === "fail") coachTip = lightSymNote;
    else if (emotionTone === "warn") coachTip = "Relax your brow & add a subtle warm micro-smile.";
    else if (framingStatus === "warn") coachTip = framingNote;
    else if (poseStatus === "warn") coachTip = poseNote;

    return {
      faceDetected: true,
      landmarks: lm,
      framing: { status: framingStatus, note: framingNote, estHairTopY, eyeLineY, faceHeight, centerOffsetX },
      pose: { status: poseStatus, note: poseNote, yaw: +yaw.toFixed(1), pitch: +pitch.toFixed(1), roll: +roll.toFixed(1) },
      gaze: { status: gazeStatus, note: gazeNote, pct: gazeLockPct },
      emotions: {
        label: emotionLabel,
        tone: emotionTone,
        warmthPct,
        calmPct,
        alertnessPct,
        lipClarityPct,
        tensionPct,
      },
      lightingSym: { status: lightSymStatus, note: lightSymNote, leftCheekLum, rightCheekLum, delta: lightSymDelta },
      coachTip,
    };
  }

  /**
   * Draw sleek studio facial-mapping overlay onto transparent canvas (mirrored to match video preview).
   */
  drawMesh(canvasEl, scan, showMesh = true) {
    const ctx = canvasEl.getContext("2d");
    const w = canvasEl.width;
    const h = canvasEl.height;
    ctx.clearRect(0, 0, w, h);
    if (!showMesh || !scan || !scan.faceDetected || !scan.landmarks) return;

    const lm = scan.landmarks;
    // Mirror X coordinate so it matches CSS transform: scaleX(-1) on the preview video
    const px = (idx) => (1 - lm[idx].x) * w;
    const py = (idx) => lm[idx].y * h;

    const strokeChain = (chain, color, lw = 1.4) => {
      ctx.beginPath();
      chain.forEach((idx, i) => {
        if (!lm[idx]) return;
        if (i === 0) ctx.moveTo(px(idx), py(idx));
        else ctx.lineTo(px(idx), py(idx));
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.stroke();
    };

    const accent = scan.framing.status === "fail" ? "rgba(248, 113, 113, 0.85)" : "rgba(56, 189, 248, 0.72)";
    const green = "rgba(74, 222, 128, 0.9)";

    // Face contours
    strokeChain(FACE_OVAL, accent, 1.5);
    strokeChain(LEFT_BROW, "rgba(255,255,255,0.65)", 1.3);
    strokeChain(RIGHT_BROW, "rgba(255,255,255,0.65)", 1.3);
    strokeChain(LEFT_EYE, green, 1.5);
    strokeChain(RIGHT_EYE, green, 1.5);
    strokeChain(NOSE_BRIDGE, "rgba(255,255,255,0.4)", 1.1);
    strokeChain(OUTER_LIPS, "rgba(251, 191, 36, 0.85)", 1.6);

    // Iris lock reticles (#468 & #473)
    [468, 473].forEach((idx) => {
      if (!lm[idx]) return;
      ctx.beginPath();
      ctx.arc(px(idx), py(idx), 4, 0, Math.PI * 2);
      ctx.fillStyle = scan.gaze.status === "pass" ? "#4ade80" : "#facc15";
      ctx.fill();
    });

    // Estimated top-of-hair headroom marker line
    const hairY = Math.max(4, scan.framing.estHairTopY * h);
    const centerX = (1 - (lm[234].x + lm[454].x) / 2) * w;
    ctx.strokeStyle = scan.framing.status === "fail" ? "#ef4444" : "#4ade80";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 38, hairY);
    ctx.lineTo(centerX + 38, hairY);
    ctx.stroke();
  }
}
