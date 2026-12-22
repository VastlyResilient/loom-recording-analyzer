/*
 * StarWell Simple Recording Studio — Guided AEO + AI Avatar Capture
 * Built directly around /Dan AEO Skill, /RJ AEO Skill, and /starwell-ai-avatars:
 *  - Step 1: Plain location & office-swap prep + Mac Built-In Edge Light guide
 *  - Step 2: Clean 16:9 studio capture + 1 quiet smart face cue (only speaks when needed!)
 *            + Scene-by-scene 6-Beat AEO Teleprompter & Visual Screen Follow-Through
 *            + Scene-aware eye gaze tracking (Lens on Scenes 1/4/6, Screen Glance on 2/3/5)
 *  - Step 3: Clean 3-file AI Agent Dissection Export:
 *            1) Raw 1080p Studio Video (.mp4 / .webm)
 *            2) Lossless 44.1kHz PCM Voice Track (.wav) for ElevenLabs cloning
 *            3) Agent Dissection Map (.json) with scene timestamps, intro_end_sec,
 *               best_anchor_sec (for office swap + InfiniteTalk), and pause split points!
 */

import { QuietFaceAgent } from "./face-agent.js";

const $ = (id) => document.getElementById(id);
const faceAgent = new QuietFaceAgent();

export function buildAeoScenes(speakerName = "Dan", company = "Air Care") {
  const c = (company || "Air Care").trim();
  const name = (speakerName || "Dan").trim();
  return [
    {
      id: "s1_live_hook",
      title: "Live Website Hook",
      gaze: "lens",
      gazeLabel: "👀 Look at Camera Lens",
      line: `Hey there — ${name} here at StarWell. I just pulled up ${c}'s website and saw the reputation you've built locally. Now picture a homeowner in your area whose heat goes out tonight — they don't flip through pages anymore, they ask AI who to call.`,
      tip: "Warm, relaxed peer tone — like talking to one business owner. Full-screen intro for your AI Avatar.",
      screenHtml: `
        <div class="mock-top"><span>LIVE SITE REVIEWED ✓</span><span>${esc(c.toLowerCase().replace(/\s+/g, ""))}.com</span></div>
        <div class="mock-pill green">★ 4.9 Verified Local Reputation · ${esc(c)}</div>
        <div class="mock-pill mt-8">🏠 Homeowner asks AI: "Best local company near me tonight?"</div>
      `,
    },
    {
      id: "s2_ai_shift",
      title: "The 6% → 45% AI Shift",
      gaze: "screen",
      gazeLabel: "💻 Glance at Screen → Lens",
      line: `Just a couple years ago, only 6% of local customers used AI to pick a company. Today that's jumped to 45% across ChatGPT, Perplexity, and Google AI — and AI only names the top three. Everyone else disappears.`,
      tip: "Glance briefly at the 6% → 45% jump, then glance back to the lens on 'everyone else disappears.'",
      screenHtml: `
        <div class="mock-top"><span>BRIGHTLOCAL U.S. STUDY</span><span>7.5× JUMP</span></div>
        <div class="mock-stat-row">
          <div class="mock-bar gray">6% Before</div>
          <div class="mock-bar green">45% Ask AI Today</div>
        </div>
        <div class="mock-pill red">Top 3 Local Competitors Named · ${esc(c)} Cut Off</div>
      `,
    },
    {
      id: "s3_five_questions",
      title: "5 Real Customer Questions",
      gaze: "screen",
      gazeLabel: "💻 Glance at Screen",
      line: `We asked AI five real questions your local customers actually ask every week. On four out of five, callers never even see ${c} — not because your work isn't great, just because AI can't read what's on your site yet.`,
      tip: "Subtle natural nod while reviewing the 5 questions — never blame them, their work is already great.",
      screenHtml: `
        <div class="mock-top"><span>5 REAL LOCAL QUESTIONS</span><span>4 OF 5 MISSED</span></div>
        <div class="mock-pill-list">
          <div class="mock-pill red">✗ Emergency repair near me tonight?</div>
          <div class="mock-pill red">✗ Most trusted local installer with warranties?</div>
          <div class="mock-pill green">✓ ${esc(c)} direct brand search</div>
        </div>
      `,
    },
    {
      id: "s4_carnegie_hormozi",
      title: "How We Fix It (Carnegie + Hormozi)",
      gaze: "lens",
      gazeLabel: "👀 Look at Camera Lens",
      line: `You're busy keeping homes comfortable, and we'd love to see ${c} get the calls it's earned. We see exactly what's missing, and we'll handle everything. Each service gets its own local page, we answer the questions neighbors ask, and your website, Google profile, and reviews all match. Zero effort, zero risk, and AI ranks ${c} higher faster than most agencies can.`,
      tip: "LOCKED 5-BEAT PEER FAVOR: Look straight into the lens, calm & humble, zero hype, zero jargon.",
      screenHtml: `
        <div class="mock-top"><span>LOCAL AI SIGNAL MAP</span><span>ZERO EFFORT · ZERO RISK</span></div>
        <div class="mock-pill-list">
          <div class="mock-pill">1. Dedicated local service pages</div>
          <div class="mock-pill">2. Real neighbor Q&amp;A answers</div>
          <div class="mock-pill green">3. Website + Google + Reviews matched → 5 of 5 ✓</div>
        </div>
      `,
    },
    {
      id: "s5_before_after",
      title: "Before → After Result",
      gaze: "screen",
      gazeLabel: "💻 Glance at Screen → Lens",
      line: `So the next time a homeowner pulls out their phone and asks AI who to call, ${c} shows up right at number one with your reviews and number ready to tap — turning into real bookings and steady local calls.`,
      tip: "Upbeat, warm energy — glance at the #1 card, then smile back to the camera.",
      screenHtml: `
        <div class="mock-top"><span>ILLUSTRATIVE GOAL</span><span>#1 RECOMMENDED</span></div>
        <div class="mock-pill green">#1 ${esc(c)} · Tap to Call · Verified Reviews</div>
        <div class="mock-pill mt-8">More #1 local calls → Real bookings &amp; steady sales</div>
      `,
    },
    {
      id: "s6_invite_cta",
      title: "Warm Open Doorway CTA",
      gaze: "lens",
      gazeLabel: "👀 Look at Lens + 2s Smile",
      line: `I put together a quick free one-page custom plan showing the exact steps for ${c}. Just reply "yes" and I'll send it right over — no pitch, no strings. Appreciate your time.`,
      tip: "FINISH STRONG: After 'Appreciate your time', hold a relaxed closed-mouth smile at the lens for 2 full seconds before clicking Finish!",
      screenHtml: `
        <div class="mock-top"><span>FREE 1-PAGE CUSTOM PLAN</span><span>BUILT FOR ${esc(c.toUpperCase())}</span></div>
        <div class="mock-pill green">Reply "yes" to see your free plan →</div>
      `,
    },
  ];
}

function esc(str) {
  return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const state = {
  speaker: "Dan",
  company: "Air Care",
  scenes: [],
  sceneIdx: 0,
  stream: null,
  audioCtx: null,
  analyser: null,
  pcmBuffers: [], // lossless 44.1kHz float chunks captured during recording!
  pcmSampleRate: 44100,
  scriptNode: null,
  rafId: null,
  micTimer: null,
  recording: false,
  recorder: null,
  recChunks: [],
  recMime: "video/webm",
  recStartMs: 0,
  recTimer: null,
  speechRec: null,
  liveTranscript: "",
  // Agent dissection telemetry collected cleanly during the take
  takeLog: null,
  exports: { videoUrl: null, wavUrl: null, jsonUrl: null, baseName: "starwell_master" },
};

/* ==================== STEP NAVIGATION ==================== */
function showStep(n) {
  document.querySelectorAll(".step-screen").forEach((s) => s.classList.remove("active"));
  $(`step-${n}`).classList.add("active");
  document.querySelectorAll("#stepNav .step-pill").forEach((p) => {
    const s = Number(p.dataset.step);
    p.classList.remove("active", "done");
    if (s === n) p.classList.add("active");
    else if (s < n) p.classList.add("done");
  });
}

/* ==================== TELEPROMPTER & SCENE FOLLOW-THROUGH ==================== */
function renderScene() {
  const sc = state.scenes[state.sceneIdx];
  if (!sc) return;

  $("sceneCounter").textContent = `SCENE ${state.sceneIdx + 1} OF ${state.scenes.length}`;
  $("sceneTitle").textContent = sc.title;
  $("scriptLine").textContent = sc.line;
  $("deliveryTip").textContent = sc.tip;
  $("mockScreen").innerHTML = sc.screenHtml;

  const gb = $("gazeCueBadge");
  gb.textContent = sc.gazeLabel;
  gb.className = `gaze-badge ${sc.gaze}`;

  // Pulse top lens marker softly on lens-focused scenes
  $("lensDot").classList.toggle("pulse-cue", sc.gaze === "lens");

  $("prevSceneBtn").disabled = state.sceneIdx === 0;
  $("nextSceneBtn").textContent = state.sceneIdx === state.scenes.length - 1 ? "Done (Hold 2s Smile)" : "Next Beat →";

  $("sceneDots").innerHTML = state.scenes
    .map((_, i) => `<span class="scene-dot ${i === state.sceneIdx ? "active" : ""}" data-idx="${i}"></span>`)
    .join("");
  document.querySelectorAll(".scene-dot").forEach((dot) => {
    dot.addEventListener("click", () => goToScene(Number(dot.dataset.idx)));
  });
}

function goToScene(idx) {
  if (idx < 0 || idx >= state.scenes.length) return;
  state.sceneIdx = idx;
  if (state.recording && state.takeLog) {
    const tSec = +((Date.now() - state.recStartMs) / 1000).toFixed(2);
    state.takeLog.scene_markers.push({
      scene_id: state.scenes[idx].id,
      title: state.scenes[idx].title,
      expected_gaze: state.scenes[idx].gaze,
      start_sec: tSec,
    });
  }
  renderScene();
}

/* ==================== CAMERA, AUDIO & QUIET FACE SCAN AGENT ==================== */
async function populateMics() {
  try {
    const devs = await navigator.mediaDevices.enumerateDevices();
    const mics = devs.filter((d) => d.kind === "audioinput");
    const cur = $("micSelect").value;
    $("micSelect").innerHTML =
      mics.map((m, i) => `<option value="${esc(m.deviceId)}">${esc(m.label || `Microphone ${i + 1}`)}</option>`).join("") ||
      '<option value="">Default Mic</option>';
    if (cur) $("micSelect").value = cur;
  } catch {}
}

async function startCamera() {
  stopCamera();
  try {
    const micId = $("micSelect").value;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } },
      audio: {
        sampleRate: { ideal: 44100 },
        channelCount: 1,
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        ...(micId ? { deviceId: { exact: micId } } : {}),
      },
    });
    state.stream = stream;
    const vid = $("liveVideo");
    vid.srcObject = stream;

    await populateMics();
    const aTrack = stream.getAudioTracks()[0];
    if (aTrack?.getSettings?.().deviceId) $("micSelect").value = aTrack.getSettings().deviceId;

    // Setup clean AudioContext for live mic meter + lossless WAV capture during recording
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx({ sampleRate: 44100 });
    state.audioCtx = ctx;
    state.pcmSampleRate = ctx.sampleRate;
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    state.analyser = analyser;

    // Capture raw lossless Float32 mono PCM whenever recording is active
    const processor = ctx.createScriptProcessor(4096, 1, 1);
    const zeroGain = ctx.createGain();
    zeroGain.gain.value = 0;
    src.connect(processor);
    processor.connect(zeroGain);
    zeroGain.connect(ctx.destination);
    processor.onaudioprocess = (e) => {
      if (!state.recording) return;
      const ch = e.inputBuffer.getChannelData(0);
      state.pcmBuffers.push(new Float32Array(ch));
    };
    state.scriptNode = processor;

    // Initialize Quiet 478-Point Face Scan Agent silently
    faceAgent.init((ok) => {
      if (!ok) setWhisper("ok", "Camera ready — keep eyes level & press Start Recording");
    });

    const sCanvas = $("sampleCanvas");
    sCanvas.width = 160;
    sCanvas.height = 90;
    const sCtx = sCanvas.getContext("2d", { willReadFrequently: true });

    let lastScanMs = 0;
    const loop = (now) => {
      if (!state.stream) return;
      if (now - lastScanMs >= 160 && vid.readyState >= 2) {
        lastScanMs = now;
        sCtx.drawImage(vid, 0, 0, 160, 90);
        const rgba = sCtx.getImageData(0, 0, 160, 90).data;
        const expectedGaze = state.scenes[state.sceneIdx]?.gaze || "lens";
        const scan = faceAgent.scan(vid, rgba, 160, 90, expectedGaze);
        if (scan) {
          setWhisper(scan.cue.level, scan.cue.text);
          if (state.recording && state.takeLog && scan.faceDetected) {
            recordTakeSample(scan);
          }
        }
      }
      state.rafId = requestAnimationFrame(loop);
    };
    state.rafId = requestAnimationFrame(loop);

    // Lightweight mic level bar & silence pause detection (for InfiniteTalk <=55s zero-drift cuts!)
    const timeBuf = new Float32Array(analyser.fftSize);
    let silenceStartMs = null;
    state.micTimer = setInterval(() => {
      if (!state.analyser) return;
      state.analyser.getFloatTimeDomainData(timeBuf);
      let sq = 0, peak = 0;
      for (let i = 0; i < timeBuf.length; i++) {
        const v = timeBuf[i];
        sq += v * v;
        if (Math.abs(v) > peak) peak = Math.abs(v);
      }
      const rms = Math.sqrt(sq / timeBuf.length + 1e-12);
      const db = 20 * Math.log10(rms + 1e-12);
      const pct = Math.max(4, Math.min(100, Math.round(((db + 55) / 48) * 100)));
      const bar = $("micLevelBar");
      bar.style.width = `${pct}%`;
      bar.classList.toggle("clip", peak > 0.94);

      if (state.recording && state.takeLog) {
        if (peak > 0.94) state.takeLog.audio.clip_events++;
        const now = Date.now();
        if (db < -42) {
          if (!silenceStartMs) silenceStartMs = now;
        } else if (silenceStartMs) {
          const gapSec = (now - silenceStartMs) / 1000;
          if (gapSec >= 0.42) {
            const centerSec = +(((silenceStartMs + now) / 2 - state.recStartMs) / 1000).toFixed(2);
            state.takeLog.audio.speech_pauses_sec.push({
              center_sec: centerSec,
              duration_sec: +gapSec.toFixed(2),
            });
          }
          silenceStartMs = null;
        }
      }
    }, 100);
  } catch (err) {
    alert("Please allow Camera & Microphone access so the studio can open.\n" + err.message);
  }
}

function stopCamera() {
  if (state.recording) stopRecording();
  if (state.rafId) cancelAnimationFrame(state.rafId);
  if (state.micTimer) clearInterval(state.micTimer);
  if (state.scriptNode) { try { state.scriptNode.disconnect(); } catch {} }
  if (state.stream) state.stream.getTracks().forEach((t) => t.stop());
  if (state.audioCtx) state.audioCtx.close().catch(() => {});
  state.rafId = null;
  state.micTimer = null;
  state.scriptNode = null;
  state.stream = null;
  state.audioCtx = null;
  state.analyser = null;
}

function setWhisper(level, text) {
  const pill = $("whisperPill");
  pill.className = `whisper-pill ${level}`;
  $("whisperText").textContent = text;
}

function recordTakeSample(scan) {
  const tSec = +((Date.now() - state.recStartMs) / 1000).toFixed(2);
  const log = state.takeLog;
  log.frames_scanned++;
  if (scan.headroomOk) log.headroom_pass++;
  if (scan.lightOk) log.light_pass++;
  if (scan.poseOk) log.pose_pass++;
  if (scan.gazeOk) log.gaze_pass++;
  log.wall_uniformity_sum += scan.wallUniformity;
  log.light_sym_sum += scan.lightSymDelta;
  log.face_lum_sum += scan.faceLum;

  // Track single best clean anchor frame for InfiniteTalk / Office Background Swap
  if (scan.anchorScore > log.best_anchor.score && tSec >= 1.5) {
    log.best_anchor = {
      sec: tSec,
      score: scan.anchorScore,
      yaw: scan.yaw,
      pitch: scan.pitch,
      emotion: scan.emotion,
    };
  }
}

/* ==================== RECORDING + LOSSLESS 44.1kHz WAV + AGENT JSON ==================== */
function pickMime() {
  const list = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  return list.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) || "";
}

function encodeWavBlob(floatChunks, sampleRate) {
  const totalSamples = floatChunks.reduce((s, c) => s + c.length, 0);
  const buf = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buf);
  const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, totalSamples * 2, true);

  let offset = 44;
  for (const chunk of floatChunks) {
    for (let i = 0; i < chunk.length; i++) {
      const s = Math.max(-1, Math.min(1, chunk[i]));
      view.setInt16(offset, s < 0 ? s * 32768 : s * 32767, true);
      offset += 2;
    }
  }
  return new Blob([buf], { type: "audio/wav" });
}

function toggleRecording() {
  if (!state.stream) return;
  if (state.recording) {
    stopRecording();
    return;
  }

  // Clean 3-2-1 countdown so hands are off the mouse and eyes are locked on lens!
  const ov = $("countdownOverlay");
  const num = $("countdownNum");
  ov.classList.remove("hidden");
  let c = 3;
  num.textContent = "3";
  const iv = setInterval(() => {
    c--;
    if (c > 0) num.textContent = String(c);
    else {
      clearInterval(iv);
      ov.classList.add("hidden");
      beginCapture();
    }
  }, 850);
}

function beginCapture() {
  const mime = pickMime();
  state.recMime = mime || "video/webm";
  state.recChunks = [];
  state.pcmBuffers = [];
  state.liveTranscript = "";
  state.sceneIdx = 0;
  renderScene();

  state.takeLog = {
    speaker: state.speaker,
    sample_company: state.company,
    recorded_at: new Date().toISOString(),
    frames_scanned: 0,
    headroom_pass: 0,
    light_pass: 0,
    pose_pass: 0,
    gaze_pass: 0,
    wall_uniformity_sum: 0,
    light_sym_sum: 0,
    face_lum_sum: 0,
    best_anchor: { sec: 2.0, score: 0, yaw: 0, pitch: 0, emotion: "warm_calm" },
    scene_markers: [{ scene_id: state.scenes[0].id, title: state.scenes[0].title, expected_gaze: state.scenes[0].gaze, start_sec: 0.0 }],
    audio: { sample_rate: state.pcmSampleRate, clip_events: 0, speech_pauses_sec: [] },
  };

  const opts = { videoBitsPerSecond: 10_000_000, audioBitsPerSecond: 192_000 };
  if (mime) opts.mimeType = mime;
  const rec = new MediaRecorder(state.stream, opts);
  state.recorder = rec;
  rec.ondataavailable = (e) => { if (e.data?.size > 0) state.recChunks.push(e.data); };
  rec.onstop = () => finishAndShowReview();
  rec.start(400);

  state.recording = true;
  state.recStartMs = Date.now();
  $("recordBtn").textContent = "⏹ Finish Take";
  $("recordBtn").classList.add("recording");
  $("recBadge").classList.remove("hidden");

  // Silent background Web Speech API transcription for the AI Agent JSON pack
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    try {
      const sr = new SR();
      sr.continuous = true;
      sr.interimResults = false;
      sr.lang = "en-US";
      sr.onresult = (ev) => {
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) state.liveTranscript += ev.results[i][0].transcript + " ";
        }
      };
      sr.onend = () => { if (state.recording) { try { sr.start(); } catch {} } };
      sr.start();
      state.speechRec = sr;
    } catch {}
  }

  state.recTimer = setInterval(() => {
    const s = Math.floor((Date.now() - state.recStartMs) / 1000);
    $("recTimer").textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }, 250);
}

function stopRecording() {
  if (!state.recording) return;
  state.recording = false;
  if (state.recTimer) clearInterval(state.recTimer);
  state.recTimer = null;
  if (state.speechRec) { try { state.speechRec.stop(); } catch {} state.speechRec = null; }
  $("recordBtn").textContent = "● Start Recording";
  $("recordBtn").classList.remove("recording");
  $("recBadge").classList.add("hidden");
  if (state.recorder && state.recorder.state !== "inactive") state.recorder.stop();
}

function finishAndShowReview() {
  const durationSec = +((Date.now() - state.recStartMs) / 1000).toFixed(1);
  const videoBlob = new Blob(state.recChunks, { type: state.recMime });
  const wavBlob = encodeWavBlob(state.pcmBuffers, state.pcmSampleRate);

  const vid = $("liveVideo");
  const w = vid.videoWidth || 1280;
  const h = vid.videoHeight || 720;

  const log = state.takeLog;
  const n = Math.max(1, log.frames_scanned);
  const headroomPct = Math.round((log.headroom_pass / n) * 100);
  const lightPct = Math.round((log.light_pass / n) * 100);
  const gazePct = Math.round((log.gaze_pass / n) * 100);
  const avgWallUniformity = Math.round(log.wall_uniformity_sum / n);
  const avgLightSym = Math.round(log.light_sym_sum / n);
  const clipOk = log.audio.clip_events === 0;

  // Recommend <=55s InfiniteTalk zero-drift split points from real speech pauses!
  const recommendedSplits = [];
  let lastCut = 0;
  for (const p of log.audio.speech_pauses_sec) {
    if (p.center_sec - lastCut >= 42 && p.center_sec - lastCut <= 55 && durationSec - p.center_sec > 10) {
      recommendedSplits.push(p.center_sec);
      lastCut = p.center_sec;
    }
  }

  const s2Marker = log.scene_markers.find((m) => m.scene_id === "s2_ai_shift");
  const agentPack = {
    schema: "starwell_avatar_master_v1",
    speaker: state.speaker,
    sample_company: state.company,
    recorded_at: log.recorded_at,
    video: {
      width: w,
      height: h,
      duration_sec: durationSec,
      mime: state.recMime,
      clean_raw_capture: true,
    },
    avatar_pipeline_hints: {
      intro_end_sec: s2Marker ? s2Marker.start_sec : Math.min(14, durationSec * 0.2),
      best_anchor_frame: log.best_anchor,
      recommended_infinitetalk_splits_sec: recommendedSplits,
      office_swap_readiness: {
        wall_uniformity_score: avgWallUniformity,
        lighting_symmetry_delta: avgLightSym,
        headroom_clear_pct: headroomPct,
        ready_for_office_swap: headroomPct >= 75 && lightPct >= 70 && avgWallUniformity >= 55,
      },
    },
    quality_summary: {
      headroom_pct: headroomPct,
      lighting_pct: lightPct,
      scene_gaze_pct: gazePct,
      audio_clip_events: log.audio.clip_events,
    },
    scene_markers: log.scene_markers,
    audio_pauses_sec: log.audio.speech_pauses_sec,
    spoken_transcript: state.liveTranscript.trim(),
    reference_script_scenes: state.scenes.map(({ id, title, gaze, line }) => ({ id, title, gaze, line })),
  };

  const jsonBlob = new Blob([JSON.stringify(agentPack, null, 2)], { type: "application/json" });

  // Clean old URLs
  ["videoUrl", "wavUrl", "jsonUrl"].forEach((k) => { if (state.exports[k]) URL.revokeObjectURL(state.exports[k]); });

  const ext = state.recMime.includes("mp4") ? "mp4" : "webm";
  const slug = `${state.speaker.replace(/[^a-zA-Z0-9]+/g, "_")}_StarWell_Master_${new Date().toISOString().slice(0, 10)}`;
  state.exports = {
    videoUrl: URL.createObjectURL(videoBlob),
    wavUrl: URL.createObjectURL(wavBlob),
    jsonUrl: URL.createObjectURL(jsonBlob),
    baseName: slug,
  };

  $("playbackVideo").src = state.exports.videoUrl;
  $("dlVideoLink").href = state.exports.videoUrl;
  $("dlVideoLink").download = `${slug}.${ext}`;
  $("dlVideoLink").textContent = `Video (.${ext})`;

  $("dlAudioLink").href = state.exports.wavUrl;
  $("dlAudioLink").download = `${slug}_voice_44k.wav`;

  $("dlJsonLink").href = state.exports.jsonUrl;
  $("dlJsonLink").download = `${slug}_agent_map.json`;

  const mb = (videoBlob.size / (1024 * 1024)).toFixed(1);
  $("reviewHeadline").textContent = `${state.speaker}'s Studio Master (${durationSec}s)`;
  $("reviewFileMeta").textContent = `${w}×${h} · ${mb} MB clean raw capture + 44.1kHz lossless voice WAV`;

  const ready = headroomPct >= 75 && lightPct >= 70 && clipOk;
  const badge = $("reviewBadge");
  badge.textContent = ready ? "✓ Ready for AI Avatar & Office Swap" : "⚠ Usable — Or Try One Quick Retake";
  badge.className = `status-pill ${ready ? "pass" : "warn"}`;

  const row = (label, ok, val) =>
    `<div class="r-item ${ok ? "pass" : "warn"}"><span>${esc(label)}</span><strong>${esc(val)}</strong></div>`;

  $("reviewChecks").innerHTML = [
    row("Framing & Full Headroom", headroomPct >= 75, `${headroomPct}% clean`),
    row("Even Front Lighting (Office-Swap Ready)", lightPct >= 70, `${lightPct}% even`),
    row("Natural Lens & Screen Eye Flow", gazePct >= 70, `${gazePct}% aligned`),
    row("Studio Voice Clarity (44.1kHz WAV)", clipOk, clipOk ? "Crisp · 0 clips" : `${log.audio.clip_events} loud clips`),
    row("Best Clean Anchor Frame Found", true, `at ${log.best_anchor.sec}s`),
  ].join("");

  showStep(3);
}

/* ==================== BOOT ==================== */
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    // Speaker toggle (Dan / RJ / Other)
    document.querySelectorAll("#speakerToggle .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#speakerToggle .seg-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const val = btn.dataset.speaker;
        $("customNameInput").classList.toggle("hidden", val !== "Custom");
        if (val !== "Custom") state.speaker = val;
      });
    });

    $("enterStudioBtn").addEventListener("click", async () => {
      const activeBtn = document.querySelector("#speakerToggle .seg-btn.active");
      if (activeBtn?.dataset.speaker === "Custom") {
        state.speaker = $("customNameInput").value.trim() || "Team Member";
      } else {
        state.speaker = activeBtn?.dataset.speaker || "Dan";
      }
      state.company = $("sampleCompanyInput").value.trim() || "Air Care";
      state.scenes = buildAeoScenes(state.speaker, state.company);
      state.sceneIdx = 0;
      renderScene();
      showStep(2);
      await startCamera();
    });

    $("dismissMacBanner").addEventListener("click", () => $("macEdgeBanner").classList.add("hidden"));
    $("backPrepBtn").addEventListener("click", () => { stopCamera(); showStep(1); });
    $("micSelect").addEventListener("change", () => { if (state.stream && !state.recording) startCamera(); });
    $("recordBtn").addEventListener("click", toggleRecording);

    $("prevSceneBtn").addEventListener("click", () => goToScene(state.sceneIdx - 1));
    $("nextSceneBtn").addEventListener("click", () => goToScene(state.sceneIdx + 1));

    // Spacebar or Right/Left arrows step cleanly through the AEO script while recording!
    document.addEventListener("keydown", (e) => {
      if (!$("step-2").classList.contains("active")) return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.code === "Space" || e.code === "ArrowRight") {
        e.preventDefault();
        goToScene(state.sceneIdx + 1);
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        goToScene(state.sceneIdx - 1);
      }
    });

    $("downloadAllBtn").addEventListener("click", () => {
      $("dlVideoLink").click();
      setTimeout(() => $("dlAudioLink").click(), 350);
      setTimeout(() => $("dlJsonLink").click(), 700);
    });

    $("recordAgainBtn").addEventListener("click", () => {
      state.sceneIdx = 0;
      renderScene();
      showStep(2);
      if (!state.stream) startCamera();
    });
  });
}
