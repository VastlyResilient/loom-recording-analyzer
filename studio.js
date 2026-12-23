/*
 * StarWell Studio — Main Controller (Nixtio UI + Dynamic Gaze Teleprompter + Auto-Save Library)
 * - Zero-scroll live recording studio with gaze-positioned captions (TOP under lens / BOTTOM for screen glance)
 * - Captions & guides are pure HTML overlays — NEVER burned into the raw 1080p recorded video!
 * - Auto-saves every completed take into IndexedDB under the active user profile (Dan / RJ / custom)
 *   along with lossless 44.1kHz PCM WAV voice file & AI Agent Dissection JSON!
 * - Animated Mac Built-In Edge Light Walkthrough modal
 */

import { QuietFaceAgent } from "./face-agent.js";
import {
  saveRecording,
  listRecordingsByProfile,
  countRecordingsByProfile,
  deleteRecording,
  getSavedProfiles,
  addSavedProfile,
  getActiveProfile,
  setActiveProfile,
} from "./storage.js";

const $ = (id) => document.getElementById(id);
const faceAgent = new QuietFaceAgent();

/**
 * Build bite-sized, zero-scroll teleprompter caption chunks mapped directly to
 * /Dan AEO Skill & /RJ AEO Skill (6 Brand-First V2 scenes + locked Carnegie/Hormozi Scene 4).
 * Each chunk tells the teleprompter WHERE to sit on screen:
 *   gaze: "lens"   -> floats cleanly at TOP center directly under the MacBook webcam lens!
 *   gaze: "screen" -> glides gently to BOTTOM center with a mini audit preview!
 */
export function buildTeleprompterChunks(speaker = "Dan", company = "Air Care") {
  const name = (speaker || "Dan").trim();
  const c = (company || "Air Care").trim();
  const domain = `${c.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`;

  return [
    {
      sceneId: "s1_live_hook",
      sceneNum: 1,
      beatLabel: "1 / 6 · Live Website Hook",
      gaze: "lens",
      text: `Hey there — ${name} here at StarWell. I just pulled up ${c}'s website and saw the reputation you've built locally.`,
      miniAudit: null,
    },
    {
      sceneId: "s1_live_hook",
      sceneNum: 1,
      beatLabel: "1 / 6 · Homeowner Story",
      gaze: "lens",
      text: `Picture a homeowner near you whose heat goes out tonight — they don't flip through pages anymore, they ask AI who to call.`,
      miniAudit: null,
    },
    {
      sceneId: "s2_ai_shift",
      sceneNum: 2,
      beatLabel: "2 / 6 · The 6% → 45% Shift",
      gaze: "screen",
      text: `Just a couple years ago, only 6% of local customers used AI to pick a company. Today that's jumped to 45% across ChatGPT, Perplexity, and Google AI.`,
      miniAudit: [
        { label: "6% Before → 45% Ask AI Today (7.5×)", tone: "green" },
        { label: domain, tone: "" },
      ],
    },
    {
      sceneId: "s2_ai_shift",
      sceneNum: 2,
      beatLabel: "2 / 6 · Top 3 Cutoff",
      gaze: "screen",
      text: `And AI only recommends the top three local companies — everyone else disappears from the answer.`,
      miniAudit: [
        { label: "3 Local Competitors Named", tone: "red" },
        { label: `${c} Cut Off After #3`, tone: "red" },
      ],
    },
    {
      sceneId: "s3_five_questions",
      sceneNum: 3,
      beatLabel: "3 / 6 · 5 Real Customer Questions",
      gaze: "screen",
      text: `We asked AI five real questions your local customers actually ask. On four out of five, callers never even see ${c} — not because your work isn't great, just because AI can't read your site yet.`,
      miniAudit: [
        { label: "4 of 5 Local Callers Never See You", tone: "red" },
        { label: "Work Is Great · AI Just Can't Read It", tone: "" },
      ],
    },
    {
      sceneId: "s4_carnegie_hormozi",
      sceneNum: 4,
      beatLabel: "4 / 6 · How We Fix It (Carnegie + Hormozi)",
      gaze: "lens",
      text: `You're busy keeping homes comfortable, and we'd love to see ${c} get the calls it's earned. We see exactly what's missing, and we'll handle everything.`,
      miniAudit: null,
    },
    {
      sceneId: "s4_carnegie_hormozi",
      sceneNum: 4,
      beatLabel: "4 / 6 · Zero Effort · Zero Risk",
      gaze: "lens",
      text: `Each service gets its own local page, we answer the questions neighbors ask, and your website, Google profile, and reviews all match. Zero effort, zero risk, and AI ranks ${c} higher faster than most agencies can.`,
      miniAudit: null,
    },
    {
      sceneId: "s5_before_after",
      sceneNum: 5,
      beatLabel: "5 / 6 · Before → After Phone",
      gaze: "screen",
      text: `Next time a homeowner asks AI who to call, ${c} shows up right at number one with your reviews and number ready to tap — turning into real bookings and steady calls.`,
      miniAudit: [
        { label: `#1 ${c} · Tap to Call`, tone: "green" },
        { label: "Illustrative Goal · Steady Local Calls", tone: "green" },
      ],
    },
    {
      sceneId: "s6_invite_cta",
      sceneNum: 6,
      beatLabel: "6 / 6 · Warm CTA + 2s Smile",
      gaze: "lens",
      text: `I put together a quick free one-page custom plan for ${c}. Just reply "yes" and I'll send it right over — appreciate your time.`,
      miniAudit: null,
    },
  ];
}

function esc(str) {
  return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function fmtTime(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function showToast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add("hidden"), 2800);
}

const state = {
  view: "home",
  profile: "Dan",
  company: "Air Care",
  chunks: [],
  chunkIdx: 0,
  edgeModalShownThisSession: false,
  stream: null,
  audioCtx: null,
  analyser: null,
  scriptNode: null,
  pcmBuffers: [],
  pcmSampleRate: 44100,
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
  takeLog: null,
  activePlayerRecord: null,
  activePlayerUrls: [],
};

/* ==================== VIEW & PROFILE NAVIGATION ==================== */
async function switchView(viewName) {
  state.view = viewName;
  document.querySelectorAll(".view-pane").forEach((v) => v.classList.remove("active"));
  $(`view-${viewName}`).classList.add("active");

  document.querySelectorAll(".rail-btn[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  document.querySelectorAll(".nav-link[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));

  if (viewName === "record") {
    state.company = $("companyInput").value.trim() || "Air Care";
    state.chunks = buildTeleprompterChunks(state.profile, state.company);
    state.chunkIdx = 0;
    renderTeleprompter();
    await startCamera();
    if (!state.edgeModalShownThisSession) {
      state.edgeModalShownThisSession = true;
      openEdgeModal();
    }
  } else {
    if (state.stream) stopCamera();
    if (viewName === "library") await renderLibrary();
  }
}

async function syncProfileUI() {
  const p = state.profile;
  $("activeProfileLabel").textContent = p;
  $("heroUserName").textContent = p;
  $("bubbleUserName").textContent = p;
  $("libProfileTitle").textContent = p;

  const profiles = getSavedProfiles();
  $("profileOptions").innerHTML = profiles
    .map(
      (name) =>
        `<button type="button" class="profile-opt ${name === p ? "selected" : ""}" data-profile="${esc(name)}">
          <span>${esc(name)}</span>${name === p ? "<span>✓</span>" : ""}
        </button>`
    )
    .join("");

  document.querySelectorAll(".profile-opt[data-profile]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      state.profile = setActiveProfile(btn.dataset.profile);
      $("profileMenu").classList.add("hidden");
      await syncProfileUI();
      if (state.view === "library") await renderLibrary();
      if (state.view === "record") {
        state.chunks = buildTeleprompterChunks(state.profile, state.company);
        renderTeleprompter();
      }
      showToast(`Switched profile to ${state.profile}`);
    });
  });

  await refreshCounts();
}

async function refreshCounts() {
  const count = await countRecordingsByProfile(state.profile);
  $("topLibCount").textContent = String(count);
  $("dockLibCount").textContent = String(count);
  const rb = $("railLibCount");
  rb.textContent = String(count);
  rb.classList.toggle("hidden", count === 0);
}

/* ==================== DYNAMIC GAZE-POSITIONED TELEPROMPTER ==================== */
function renderTeleprompter() {
  const ch = state.chunks[state.chunkIdx];
  if (!ch) return;

  const box = $("liveTeleprompter");
  box.className = `teleprompter ${ch.gaze === "lens" ? "pos-top" : "pos-bottom"}`;
  $("tpGazeTag").textContent = ch.gaze === "lens" ? "▲ LOOK AT CAMERA LENS" : "▼ GLANCE AT SCREEN PREVIEW";
  $("tpBeatLabel").textContent = ch.beatLabel;
  $("tpCaptionText").textContent = ch.text;

  const auditEl = $("tpMiniAudit");
  if (ch.miniAudit && ch.miniAudit.length) {
    auditEl.innerHTML = ch.miniAudit.map((m) => `<span class="mini-chip ${m.tone}">${esc(m.label)}</span>`).join("");
    auditEl.classList.remove("hidden");
  } else {
    auditEl.classList.add("hidden");
  }

  $("sceneProgressPills").innerHTML = state.chunks
    .map((_, i) => `<span class="sp-dot ${i === state.chunkIdx ? "active" : ""}" data-idx="${i}"></span>`)
    .join("");
  document.querySelectorAll(".sp-dot").forEach((d) => {
    d.addEventListener("click", () => goToChunk(Number(d.dataset.idx)));
  });
}

function goToChunk(idx) {
  if (idx < 0 || idx >= state.chunks.length) return;
  const prevScene = state.chunks[state.chunkIdx]?.sceneId;
  state.chunkIdx = idx;
  const next = state.chunks[idx];
  if (state.recording && state.takeLog && next.sceneId !== prevScene) {
    state.takeLog.scene_markers.push({
      scene_id: next.sceneId,
      beat_label: next.beatLabel,
      expected_gaze: next.gaze,
      start_sec: +((Date.now() - state.recStartMs) / 1000).toFixed(2),
    });
  }
  renderTeleprompter();
}

/* ==================== CAMERA, MIC & QUIET FACE SCAN AGENT ==================== */
async function populateMics() {
  try {
    const devs = await navigator.mediaDevices.enumerateDevices();
    const mics = devs.filter((d) => d.kind === "audioinput");
    const cur = $("micSelect").value;
    $("micSelect").innerHTML =
      mics.map((m, i) => `<option value="${esc(m.deviceId)}">${esc(m.label || `Mic ${i + 1}`)}</option>`).join("") ||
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
    const at = stream.getAudioTracks()[0];
    if (at?.getSettings?.().deviceId) $("micSelect").value = at.getSettings().deviceId;

    // Lossless 44.1kHz PCM audio tap + live mic LED
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx({ sampleRate: 44100 });
    state.audioCtx = ctx;
    state.pcmSampleRate = ctx.sampleRate;
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    state.analyser = analyser;

    const proc = ctx.createScriptProcessor(4096, 1, 1);
    const zero = ctx.createGain();
    zero.gain.value = 0;
    src.connect(proc);
    proc.connect(zero);
    zero.connect(ctx.destination);
    proc.onaudioprocess = (e) => {
      if (!state.recording) return;
      state.pcmBuffers.push(new Float32Array(e.inputBuffer.getChannelData(0)));
    };
    state.scriptNode = proc;

    // Start Quiet Face Agent silently
    faceAgent.init();

    const sCanvas = $("sampleCanvas");
    sCanvas.width = 160;
    sCanvas.height = 90;
    const sCtx = sCanvas.getContext("2d", { willReadFrequently: true });

    let lastScan = 0;
    const loop = (now) => {
      if (!state.stream) return;
      if (now - lastScan >= 160 && vid.readyState >= 2) {
        lastScan = now;
        sCtx.drawImage(vid, 0, 0, 160, 90);
        const rgba = sCtx.getImageData(0, 0, 160, 90).data;
        const expectedGaze = state.chunks[state.chunkIdx]?.gaze || "lens";
        const scan = faceAgent.scan(vid, rgba, 160, 90, expectedGaze);
        if (scan) {
          const wEl = $("quietWhisper");
          if (scan.cue.quiet || !scan.cue.text) {
            wEl.classList.add("hidden");
          } else {
            wEl.className = `quiet-whisper ${scan.cue.level}`;
            $("quietWhisperText").textContent = scan.cue.text;
            wEl.classList.remove("hidden");
          }
          if (state.recording && state.takeLog && scan.faceDetected) {
            logTakeSample(scan);
          }
        }
      }
      state.rafId = requestAnimationFrame(loop);
    };
    state.rafId = requestAnimationFrame(loop);

    const timeBuf = new Float32Array(analyser.fftSize);
    let silenceStart = null;
    state.micTimer = setInterval(() => {
      if (!state.analyser) return;
      state.analyser.getFloatTimeDomainData(timeBuf);
      let sq = 0, peak = 0;
      for (let i = 0; i < timeBuf.length; i++) {
        const v = timeBuf[i];
        sq += v * v;
        if (Math.abs(v) > peak) peak = Math.abs(v);
      }
      const db = 20 * Math.log10(Math.sqrt(sq / timeBuf.length + 1e-12) + 1e-12);
      const led = $("micLed");
      led.className = `mic-led ${peak > 0.94 ? "clip" : db > -40 ? "live" : ""}`;

      if (state.recording && state.takeLog) {
        if (peak > 0.94) state.takeLog.audio.clip_events++;
        const now = Date.now();
        if (db < -42) {
          if (!silenceStart) silenceStart = now;
        } else if (silenceStart) {
          const gap = (now - silenceStart) / 1000;
          if (gap >= 0.42) {
            state.takeLog.audio.speech_pauses_sec.push({
              center_sec: +(((silenceStart + now) / 2 - state.recStartMs) / 1000).toFixed(2),
              duration_sec: +gap.toFixed(2),
            });
          }
          silenceStart = null;
        }
      }
    }, 100);
  } catch (err) {
    showToast("Please allow Camera & Mic access to record.");
    console.error(err);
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

function logTakeSample(scan) {
  const tSec = +((Date.now() - state.recStartMs) / 1000).toFixed(2);
  const log = state.takeLog;
  log.frames_scanned++;
  if (scan.headroomOk) log.headroom_pass++;
  if (scan.lightOk) log.light_pass++;
  if (scan.poseOk) log.pose_pass++;
  if (scan.gazeOk) log.gaze_pass++;
  log.wall_uniformity_sum += scan.wallUniformity;
  log.light_sym_sum += scan.lightSymDelta;
  if (scan.anchorScore > log.best_anchor.score && tSec >= 1.5) {
    log.best_anchor = { sec: tSec, score: scan.anchorScore, yaw: scan.yaw, pitch: scan.pitch, emotion: scan.emotion };
  }
}

/* ==================== RECORDING + AUTO-SAVE TO INDEXEDDB ==================== */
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
  const total = floatChunks.reduce((s, c) => s + c.length, 0);
  const buf = new ArrayBuffer(44 + total * 2);
  const view = new DataView(buf);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, "RIFF"); view.setUint32(4, 36 + total * 2, true);
  ws(8, "WAVE"); ws(12, "fmt "); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  ws(36, "data"); view.setUint32(40, total * 2, true);
  let off = 44;
  for (const chunk of floatChunks) {
    for (let i = 0; i < chunk.length; i++) {
      const s = Math.max(-1, Math.min(1, chunk[i]));
      view.setInt16(off, s < 0 ? s * 32768 : s * 32767, true);
      off += 2;
    }
  }
  return new Blob([buf], { type: "audio/wav" });
}

function captureThumbnail() {
  const vid = $("liveVideo");
  if (!vid || vid.readyState < 2) return "";
  const c = document.createElement("canvas");
  c.width = 480;
  c.height = 270;
  c.getContext("2d").drawImage(vid, 0, 0, 480, 270);
  return c.toDataURL("image/jpeg", 0.78);
}

function toggleRecording() {
  if (!state.stream) return;
  if (state.recording) {
    stopRecording();
    return;
  }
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
  }, 800);
}

function beginCapture() {
  const mime = pickMime();
  state.recMime = mime || "video/webm";
  state.recChunks = [];
  state.pcmBuffers = [];
  state.liveTranscript = "";
  state.chunkIdx = 0;
  renderTeleprompter();

  const thumb = captureThumbnail();
  state.takeLog = {
    thumbnailDataUrl: thumb,
    frames_scanned: 0,
    headroom_pass: 0,
    light_pass: 0,
    pose_pass: 0,
    gaze_pass: 0,
    wall_uniformity_sum: 0,
    light_sym_sum: 0,
    best_anchor: { sec: 2.0, score: 0, yaw: 0, pitch: 0, emotion: "warm_calm" },
    scene_markers: [{ scene_id: state.chunks[0].sceneId, beat_label: state.chunks[0].beatLabel, expected_gaze: state.chunks[0].gaze, start_sec: 0 }],
    audio: { sample_rate: state.pcmSampleRate, clip_events: 0, speech_pauses_sec: [] },
  };

  // Records STRICTLY from raw camera/mic stream — captions are NEVER burned in!
  const opts = { videoBitsPerSecond: 10_000_000, audioBitsPerSecond: 192_000 };
  if (mime) opts.mimeType = mime;
  const rec = new MediaRecorder(state.stream, opts);
  state.recorder = rec;
  rec.ondataavailable = (e) => { if (e.data?.size > 0) state.recChunks.push(e.data); };
  rec.onstop = () => autoSaveCompletedTake();
  rec.start(400);

  state.recording = true;
  state.recStartMs = Date.now();
  $("recordBtn").classList.add("recording");
  $("recordBtnLabel").textContent = "Finish & Save";
  $("recLivePill").classList.remove("hidden");

  // Silent background speech recognition (for Agent JSON + auto-advancing captions smoothly!)
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    try {
      const sr = new SR();
      sr.continuous = true;
      sr.interimResults = true;
      sr.lang = "en-US";
      let lastAutoAdvanceMs = Date.now();
      sr.onresult = (ev) => {
        let latestText = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const piece = ev.results[i][0].transcript;
          latestText += piece + " ";
          if (ev.results[i].isFinal) state.liveTranscript += piece + " ";
        }
        // Smart auto-advance when speaker finishes the last 2 keywords of the current caption!
        const cur = state.chunks[state.chunkIdx];
        if (cur && state.chunkIdx < state.chunks.length - 1 && Date.now() - lastAutoAdvanceMs > 2800) {
          const tailWords = cur.text.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/).filter((w) => w.length > 3).slice(-2);
          const spoken = latestText.toLowerCase();
          if (tailWords.length && tailWords.every((w) => spoken.includes(w))) {
            lastAutoAdvanceMs = Date.now();
            goToChunk(state.chunkIdx + 1);
          }
        }
      };
      sr.onend = () => { if (state.recording) { try { sr.start(); } catch {} } };
      sr.start();
      state.speechRec = sr;
    } catch {}
  }

  state.recTimer = setInterval(() => {
    $("recTimerText").textContent = fmtTime((Date.now() - state.recStartMs) / 1000);
  }, 250);
}

function stopRecording() {
  if (!state.recording) return;
  state.recording = false;
  if (state.recTimer) clearInterval(state.recTimer);
  state.recTimer = null;
  if (state.speechRec) { try { state.speechRec.stop(); } catch {} state.speechRec = null; }
  $("recordBtn").classList.remove("recording");
  $("recordBtnLabel").textContent = "Start Recording";
  $("recLivePill").classList.add("hidden");
  if (state.recorder && state.recorder.state !== "inactive") state.recorder.stop();
}

async function autoSaveCompletedTake() {
  const durationSec = +((Date.now() - state.recStartMs) / 1000).toFixed(1);
  const videoBlob = new Blob(state.recChunks, { type: state.recMime });
  const wavBlob = encodeWavBlob(state.pcmBuffers, state.pcmSampleRate);
  const videoExt = state.recMime.includes("mp4") ? "mp4" : "webm";

  const vid = $("liveVideo");
  const width = vid.videoWidth || 1280;
  const height = vid.videoHeight || 720;

  const log = state.takeLog;
  const n = Math.max(1, log.frames_scanned);
  const headroomPct = Math.round((log.headroom_pass / n) * 100);
  const lightPct = Math.round((log.light_pass / n) * 100);
  const gazePct = Math.round((log.gaze_pass / n) * 100);
  const wallUniformity = Math.round(log.wall_uniformity_sum / n);
  const lightSym = Math.round(log.light_sym_sum / n);
  const readyForAvatar = headroomPct >= 75 && lightPct >= 70 && log.audio.clip_events === 0;

  const splits = [];
  let lastCut = 0;
  for (const p of log.audio.speech_pauses_sec) {
    if (p.center_sec - lastCut >= 42 && p.center_sec - lastCut <= 55 && durationSec - p.center_sec > 10) {
      splits.push(p.center_sec);
      lastCut = p.center_sec;
    }
  }
  const s2 = log.scene_markers.find((m) => m.scene_id === "s2_ai_shift");

  const agentPack = {
    schema: "starwell_avatar_master_v2",
    speaker: state.profile,
    sample_company: state.company,
    recorded_at: new Date().toISOString(),
    video: { width, height, duration_sec: durationSec, mime: state.recMime, clean_raw_no_captions: true },
    avatar_pipeline_hints: {
      intro_end_sec: s2 ? s2.start_sec : Math.min(14, durationSec * 0.2),
      best_anchor_frame: log.best_anchor,
      recommended_infinitetalk_splits_sec: splits,
      office_swap_readiness: {
        wall_uniformity_score: wallUniformity,
        lighting_symmetry_delta: lightSym,
        headroom_clear_pct: headroomPct,
        ready_for_office_swap: readyForAvatar && wallUniformity >= 55,
      },
    },
    quality_summary: { headroom_pct: headroomPct, lighting_pct: lightPct, scene_gaze_pct: gazePct, audio_clip_events: log.audio.clip_events },
    scene_markers: log.scene_markers,
    audio_pauses_sec: log.audio.speech_pauses_sec,
    spoken_transcript: state.liveTranscript.trim(),
  };

  const id = `rec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const record = {
    id,
    profile: state.profile,
    company: state.company,
    createdAt: Date.now(),
    durationSec,
    width,
    height,
    readyForAvatar,
    thumbnailDataUrl: log.thumbnailDataUrl || captureThumbnail(),
    videoBlob,
    videoExt,
    wavBlob,
    agentPack,
  };

  await saveRecording(record);
  await refreshCounts();
  showToast(`✓ Auto-saved to ${state.profile}'s Recordings!`);
  await switchView("library");
  openPlayerModal(record);
}

/* ==================== SAVED RECORDINGS LIBRARY ==================== */
async function renderLibrary() {
  const list = await listRecordingsByProfile(state.profile);
  const grid = $("libGrid");

  if (!list.length) {
    grid.innerHTML = `
      <div class="lib-empty">
        <p style="font-size:15px;font-weight:600;color:#111521;margin:0 0 6px;">No recordings saved for ${esc(state.profile)} yet</p>
        <p style="margin:0 0 16px;">Every take you record automatically saves right here with its lossless voice WAV &amp; AI Agent map.</p>
        <button type="button" class="obsidian-pill" id="emptyStartBtn">🎬 Record First Take</button>
      </div>
    `;
    $("emptyStartBtn")?.addEventListener("click", () => switchView("record"));
    return;
  }

  grid.innerHTML = list
    .map((rec) => {
      const dateStr = new Date(rec.createdAt).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
      const mb = rec.videoBlob ? (rec.videoBlob.size / (1024 * 1024)).toFixed(1) : "0";
      return `
        <div class="lib-card" data-id="${esc(rec.id)}">
          <div class="lib-thumb-wrap" data-play="${esc(rec.id)}">
            ${rec.thumbnailDataUrl ? `<img src="${rec.thumbnailDataUrl}" alt="Recording thumbnail" />` : ""}
            <span class="lib-dur">${fmtTime(rec.durationSec)}</span>
          </div>
          <div class="lib-body">
            <div class="lib-title">${esc(rec.company || "AEO Master")} · ${rec.readyForAvatar ? "✓ Ready" : "Review"}</div>
            <div class="lib-meta">${esc(dateStr)} · ${rec.width}×${rec.height} · ${mb} MB</div>
            <div class="lib-actions">
              <button type="button" class="obsidian-pill sm" data-dl="${esc(rec.id)}">⬇ Agent Pack</button>
              <button type="button" class="ghost-pill sm danger-pill" data-del="${esc(rec.id)}">Delete</button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  const byId = new Map(list.map((r) => [r.id, r]));
  grid.querySelectorAll("[data-play]").forEach((el) => {
    el.addEventListener("click", () => openPlayerModal(byId.get(el.dataset.play)));
  });
  grid.querySelectorAll("[data-dl]").forEach((el) => {
    el.addEventListener("click", () => downloadAll3Files(byId.get(el.dataset.dl)));
  });
  grid.querySelectorAll("[data-del]").forEach((el) => {
    el.addEventListener("click", async () => {
      if (!confirm("Delete this saved recording permanently?")) return;
      await deleteRecording(el.dataset.del);
      await refreshCounts();
      await renderLibrary();
      showToast("Recording deleted");
    });
  });
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadAll3Files(rec) {
  if (!rec) return;
  const slug = `${rec.profile.replace(/[^a-zA-Z0-9]+/g, "_")}_${(rec.company || "AEO").replace(/[^a-zA-Z0-9]+/g, "_")}_${new Date(rec.createdAt).toISOString().slice(0, 10)}`;
  if (rec.videoBlob) triggerDownload(rec.videoBlob, `${slug}.${rec.videoExt || "mp4"}`);
  if (rec.wavBlob) setTimeout(() => triggerDownload(rec.wavBlob, `${slug}_voice_44k.wav`), 300);
  if (rec.agentPack) {
    const jBlob = new Blob([JSON.stringify(rec.agentPack, null, 2)], { type: "application/json" });
    setTimeout(() => triggerDownload(jBlob, `${slug}_agent_map.json`), 600);
  }
  showToast("Downloading Video + 44.1kHz Voice WAV + Agent JSON...");
}

/* ==================== MODALS (EDGE LIGHT ANIMATION & PLAYER) ==================== */
function openEdgeModal() {
  $("edgeModal").classList.remove("hidden");
}
function closeEdgeModal() {
  $("edgeModal").classList.add("hidden");
}

function openPlayerModal(rec) {
  if (!rec) return;
  state.activePlayerUrls.forEach((u) => URL.revokeObjectURL(u));
  state.activePlayerUrls = [];
  state.activePlayerRecord = rec;

  const vUrl = rec.videoBlob ? URL.createObjectURL(rec.videoBlob) : "";
  if (vUrl) state.activePlayerUrls.push(vUrl);

  $("pmTitle").textContent = `${rec.profile} — ${rec.company} (${fmtTime(rec.durationSec)})`;
  $("pmSub").textContent = `${rec.width}×${rec.height} · CLEAN RAW CAPTURE (ZERO CAPTIONS BURNED IN)`;
  $("pmVideo").src = vUrl;

  const q = rec.agentPack?.quality_summary || {};
  const anc = rec.agentPack?.avatar_pipeline_hints?.best_anchor_frame;
  $("pmStats").innerHTML = [
    `<span class="pm-chip ${rec.readyForAvatar ? "pass" : ""}">${rec.readyForAvatar ? "✓ AI Avatar & Office-Swap Ready" : "⚠ Review Lighting/Framing"}</span>`,
    `<span class="pm-chip">Headroom ${q.headroom_pct ?? "--"}%</span>`,
    `<span class="pm-chip">Lighting ${q.lighting_pct ?? "--"}%</span>`,
    `<span class="pm-chip">Eye Flow ${q.scene_gaze_pct ?? "--"}%</span>`,
    anc ? `<span class="pm-chip">Best Anchor: ${anc.sec}s</span>` : "",
  ].join("");

  $("playerModal").classList.remove("hidden");
}

function closePlayerModal() {
  $("pmVideo").pause();
  $("pmVideo").src = "";
  $("playerModal").classList.add("hidden");
}

/* ==================== BOOT ==================== */
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", async () => {
    state.profile = getActiveProfile();
    await syncProfileUI();

    // Navigation bindings
    document.querySelectorAll("[data-view]").forEach((el) => {
      el.addEventListener("click", () => switchView(el.dataset.view));
    });
    $("railNewRecBtn").addEventListener("click", () => switchView("record"));
    $("topActionBtn").addEventListener("click", () => switchView("record"));
    $("dockGoBtn").addEventListener("click", () => switchView("record"));
    $("pillStartRec").addEventListener("click", () => switchView("record"));
    $("libNewRecBtn").addEventListener("click", () => switchView("record"));
    $("pillLibrary").addEventListener("click", () => switchView("library"));

    // Profile menu
    $("profilePillBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      $("profileMenu").classList.toggle("hidden");
    });
    document.addEventListener("click", () => $("profileMenu").classList.add("hidden"));
    $("addProfileBtn").addEventListener("click", async (e) => {
      e.stopPropagation();
      const name = prompt("Enter team member's first name:");
      if (name && name.trim()) {
        addSavedProfile(name.trim());
        state.profile = setActiveProfile(name.trim());
        $("profileMenu").classList.add("hidden");
        await syncProfileUI();
        if (state.view === "library") await renderLibrary();
        showToast(`Added & switched to ${state.profile}`);
      }
    });

    // Animated Mac Edge Light Guide modal triggers
    [$("railEdgeGuideBtn"), $("cardEdgeLight"), $("dockEdgeBtn"), $("pillEdgeGuide"), $("studioEdgeBtn")].forEach((btn) => {
      btn?.addEventListener("click", openEdgeModal);
    });
    $("closeEdgeModal").addEventListener("click", closeEdgeModal);
    $("skipEdgeModal").addEventListener("click", closeEdgeModal);
    $("confirmEdgeDone").addEventListener("click", () => {
      closeEdgeModal();
      showToast("Mac Edge Light ready — let's record!");
    });

    // Studio recording & teleprompter controls
    $("recordBtn").addEventListener("click", toggleRecording);
    $("micSelect").addEventListener("change", () => { if (state.stream && !state.recording) startCamera(); });
    $("prevChunkBtn").addEventListener("click", () => goToChunk(state.chunkIdx - 1));
    $("nextChunkBtn").addEventListener("click", () => goToChunk(state.chunkIdx + 1));

    document.addEventListener("keydown", (e) => {
      if (state.view !== "record") return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (!$("edgeModal").classList.contains("hidden")) return;
      if (e.code === "Space" || e.code === "ArrowRight") {
        e.preventDefault();
        goToChunk(state.chunkIdx + 1);
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        goToChunk(state.chunkIdx - 1);
      }
    });

    // Player modal
    $("closePlayerModal").addEventListener("click", closePlayerModal);
    $("pmDownloadAll").addEventListener("click", () => downloadAll3Files(state.activePlayerRecord));
    $("pmDeleteBtn").addEventListener("click", async () => {
      if (!state.activePlayerRecord) return;
      if (!confirm("Delete this recording permanently?")) return;
      await deleteRecording(state.activePlayerRecord.id);
      closePlayerModal();
      await refreshCounts();
      await renderLibrary();
      showToast("Recording deleted");
    });
  });
}
