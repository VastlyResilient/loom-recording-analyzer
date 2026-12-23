/*
 * StarWell Studio — Main Controller
 * Frontend: Ultra-simple Nixtio frosted UI + Zero-Scroll Self-Advancing Gaze Teleprompter
 * Backend (100% silent in-browser):
 *   - Hybrid Voice-Activity + Speech-Sync Karaoke Teleprompter (auto-changes captions on Record!)
 *   - Quiet 478-Point Face Scan Agent (only speaks up when needed)
 *   - Auto-Captured Full-Res 1080p Best Anchor PNG (for Office Swap + InfiniteTalk)
 *   - Optical Lighting RGB Temp + Shirt-to-Wall Matting Contrast + Audio SNR Telemetry
 *   - Lossless 44.1kHz PCM WAV Voice Extractor (for ElevenLabs voice cloning)
 *   - Per-Profile IndexedDB Auto-Save Library + 4-File AI Agent Dissection Export
 */

import { QuietFaceAgent } from "./face-agent.js";
import { renderExecutiveOfficePreview } from "./office-preview.js";
import { triggerMacEdgeLightShortcut, downloadMacEdgeLightHelper } from "./edge-light-helper.js";
import {
  BOBBY_DRIVE_FOLDER_URL,
  getDriveWebhookUrl,
  setDriveWebhookUrl,
  uploadBundleToDriveWebhook,
  APPS_SCRIPT_TEMPLATE,
} from "./drive-sync.js";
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

export function buildTeleprompterChunks(speaker = "Dan", company = "Air Care") {
  const name = (speaker || "Dan").trim();
  const c = (company || "Air Care").trim();
  const domain = `${c.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`;

  return [
    {
      sceneId: "s1_live_hook",
      beatLabel: "1 / 6 · Live Website Hook",
      gaze: "lens",
      text: `Hey there — ${name} here at StarWell. I just pulled up ${c}'s website and saw the reputation you've built locally.`,
      miniAudit: null,
    },
    {
      sceneId: "s1_live_hook",
      beatLabel: "1 / 6 · Homeowner Story",
      gaze: "lens",
      text: `Picture a homeowner near you whose heat goes out tonight — they don't flip through pages anymore, they ask AI who to call.`,
      miniAudit: null,
    },
    {
      sceneId: "s2_ai_shift",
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
      beatLabel: "4 / 6 · How We Fix It (Carnegie + Hormozi)",
      gaze: "lens",
      text: `You're busy keeping homes comfortable, and we'd love to see ${c} get the calls it's earned. We see exactly what's missing, and we'll handle everything.`,
      miniAudit: null,
    },
    {
      sceneId: "s4_carnegie_hormozi",
      beatLabel: "4 / 6 · Zero Effort · Zero Risk",
      gaze: "lens",
      text: `Each service gets its own local page, we answer the questions neighbors ask, and your website, Google profile, and reviews all match. Zero effort, zero risk, and AI ranks ${c} higher faster than most agencies can.`,
      miniAudit: null,
    },
    {
      sceneId: "s5_before_after",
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
      beatLabel: "6 / 6 · Warm CTA + 2s Smile",
      gaze: "lens",
      text: `I put together a quick free one-page custom plan for ${c}. Just reply "yes" and I'll send it right over — appreciate your time.`,
      miniAudit: null,
    },
  ];
}

/**
 * 2-Minute ElevenLabs eleven_v3 Voice Clone Warmup Script
 * Covers warm smiles, natural questions, numbers, local towns, empathetic tone, and calm downward cadence.
 */
export function buildVoiceWarmupChunks(speaker = "Dan") {
  const name = (speaker || "Dan").trim();
  return [
    { sceneId: "v1_intro", beatLabel: "1 / 8 · Warm Opener", gaze: "lens", text: `Hey, ${name} here — glad we got a quick minute to catch up. I'm speaking at my normal everyday pace, like I'm sitting across the table with a local business owner.`, miniAudit: null },
    { sceneId: "v2_numbers", beatLabel: "2 / 8 · Numbers & Clarity", gaze: "lens", text: `Last quarter alone, forty-five percent of homeowners checked ChatGPT, Google, or Perplexity before calling anyone — up from just six percent two years ago.`, miniAudit: null },
    { sceneId: "v3_towns", beatLabel: "3 / 8 · Local Towns & Names", gaze: "lens", text: `Whether someone lives in Fairfield, Stamford, New Haven, or right down the road in Greenwich, they want a trusted local team who picks up on the first ring.`, miniAudit: null },
    { sceneId: "v4_question", beatLabel: "4 / 8 · Natural Question Tone", gaze: "lens", text: `Have you ever wondered why a competitor with half your reviews still shows up above you? It's rarely about better workmanship — it's just clearer signals online.`, miniAudit: null },
    { sceneId: "v5_empathy", beatLabel: "5 / 8 · Warm Empathy", gaze: "lens", text: `Look, I know you're busy running trucks, answering calls, and taking care of customers all day. The last thing you need is another project sitting on your desk.`, miniAudit: null },
    { sceneId: "v6_upbeat", beatLabel: "6 / 8 · Bright & Upbeat", gaze: "lens", text: `That's actually the fun part of what we do — when everything finally clicks into place and your phone starts ringing with steady, high-trust local bookings every single week.`, miniAudit: null },
    { sceneId: "v7_calm", beatLabel: "7 / 8 · Calm Certainty", gaze: "lens", text: `Zero effort on your end, zero risk, and no long complicated contracts. We handle every detail behind the scenes while your team keeps doing great work.`, miniAudit: null },
    { sceneId: "v8_close", beatLabel: "8 / 8 · Warm Close + 2s Smile", gaze: "lens", text: `If you'd like to take a look, just shoot me a quick reply and I'll send everything straight over. Really appreciate your time today.`, miniAudit: null },
  ];
}

/**
 * Pure helper: advance karaoke word index based on spoken transcript tail.
 * Exported so Node unit tests can verify fuzzy speech matching cleanly.
 */
export function matchSpokenWordProgress(captionText, spokenTail, currentWordIdx = 0) {
  const capWords = captionText
    .split(/\s+/)
    .map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ""))
    .filter(Boolean);
  const spokenWords = (spokenTail || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  if (!capWords.length || !spokenWords.length) return currentWordIdx;

  let best = currentWordIdx;
  const recent = spokenWords.slice(-8);
  // Look forward within a small window (+6 words) so repeated words don't jump too far
  const maxScan = Math.min(capWords.length - 1, currentWordIdx + 7);
  for (let i = currentWordIdx; i <= maxScan; i++) {
    const cw = capWords[i];
    if (cw.length < 3) continue;
    if (recent.some((sw) => sw === cw || (cw.length >= 5 && sw.startsWith(cw.slice(0, 4))))) {
      best = Math.max(best, i + 1);
    }
  }
  return Math.min(capWords.length, best);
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
  scriptMode: "aeo_audit", // "aeo_audit" | "voice_warmup"
  profile: "Dan",
  company: "Air Care",
  chunks: [],
  chunkIdx: 0,
  autoCue: true,
  // Karaoke self-advance tracker for the current chunk
  wordProgress: 0,      // float word index (0..words.length)
  chunkWords: [],       // raw display words of active chunk
  chunkEnteredMs: 0,
  isSpeakingNow: false,
  holdingFinalSmile: false,
  autoTickTimer: null,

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
  activeOfficeBlob: null,
};

/* ==================== VIEW & PROFILE NAVIGATION ==================== */
function refreshChunksForMode() {
  state.company = $("companyInput").value.trim() || "Air Care";
  state.chunks =
    state.scriptMode === "voice_warmup"
      ? buildVoiceWarmupChunks(state.profile)
      : buildTeleprompterChunks(state.profile, state.company);
  state.chunkIdx = 0;
  state.holdingFinalSmile = false;
  const mt = $("scriptModeToggle");
  if (mt) mt.textContent = state.scriptMode === "voice_warmup" ? "Mode: 2m Voice Warmup" : "Mode: AEO Audit";
  renderTeleprompter();
}

async function switchView(viewName, forcedMode = null) {
  if (forcedMode) state.scriptMode = forcedMode;
  state.view = viewName;
  document.querySelectorAll(".view-pane").forEach((v) => v.classList.remove("active"));
  $(`view-${viewName}`).classList.add("active");

  document.querySelectorAll(".rail-btn[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
  document.querySelectorAll(".nav-link[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));

  if (viewName === "record") {
    refreshChunksForMode();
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

/* ==================== SELF-ADVANCING GAZE TELEPROMPTER ==================== */
function renderTeleprompter() {
  const ch = state.chunks[state.chunkIdx];
  if (!ch) return;

  state.chunkWords = ch.text.split(/\s+/);
  state.wordProgress = 0;
  state.chunkEnteredMs = Date.now();

  const box = $("liveTeleprompter");
  box.className = `teleprompter ${ch.gaze === "lens" ? "pos-top" : "pos-bottom"} ${state.recording ? "" : "idle-preview"}`;
  $("tpGazeTag").textContent = ch.gaze === "lens" ? "▲ LOOK AT CAMERA LENS" : "▼ GLANCE AT SCREEN PREVIEW";
  $("tpBeatLabel").textContent = ch.beatLabel;

  $("tpCaptionText").innerHTML = state.chunkWords
    .map((w, i) => `<span class="tp-word" data-wi="${i}">${esc(w)}</span>`)
    .join(" ");

  const pb = $("tpProgressBar");
  if (pb) pb.style.width = "0%";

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

function paintKaraokeProgress() {
  const total = Math.max(1, state.chunkWords.length);
  const idx = Math.floor(state.wordProgress);
  const spans = $("tpCaptionText").querySelectorAll(".tp-word");
  spans.forEach((el, i) => {
    el.classList.toggle("spoken", i < idx);
    el.classList.toggle("current", i === idx);
  });
  const pct = Math.min(100, Math.round((state.wordProgress / total) * 100));
  const pb = $("tpProgressBar");
  if (pb) pb.style.width = `${pct}%`;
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

/**
 * Voice-Activity-Aware Auto-Flow Tick (runs every 100ms while recording + Auto-Flow ON).
 * Only advances while the user is actually speaking (pauses naturally if they take a breath!),
 * and automatically moves to the next caption the moment they finish the line.
 */
function startAutoCaptionFlow() {
  stopAutoCaptionFlow();
  const WORDS_PER_SEC = 2.45; // natural ~147 WPM conversational StarWell pace
  state.autoTickTimer = setInterval(() => {
    if (!state.recording || !state.autoCue || state.holdingFinalSmile) return;
    const total = state.chunkWords.length;
    if (!total) return;

    // Advance smoothly while speaking, or very gently (0.35x) if quiet after 2s so it never freezes on quiet mics
    const elapsedInChunk = (Date.now() - state.chunkEnteredMs) / 1000;
    if (state.isSpeakingNow) {
      state.wordProgress = Math.min(total + 0.8, state.wordProgress + WORDS_PER_SEC * 0.1);
    } else if (elapsedInChunk > 2.2 && state.wordProgress > 1) {
      state.wordProgress = Math.min(total + 0.8, state.wordProgress + WORDS_PER_SEC * 0.035);
    }

    paintKaraokeProgress();

    // Auto-switch to next caption once line finishes!
    if (state.wordProgress >= total + 0.55) {
      if (state.chunkIdx < state.chunks.length - 1) {
        goToChunk(state.chunkIdx + 1);
      } else {
        // Finished final CTA! Cue a clean 2-second closed-mouth smile for AI Avatar anchor & auto-save!
        state.holdingFinalSmile = true;
        $("tpGazeTag").textContent = "✓ PERFECT — HOLD A CALM 2s SMILE";
        $("tpCaptionText").innerHTML = '<span class="tp-word spoken">Saving your studio master in 2 seconds…</span>';
        $("tpProgressBar").style.width = "100%";
        setTimeout(() => {
          if (state.recording) stopRecording();
        }, 2100);
      }
    }
  }, 100);
}

function stopAutoCaptionFlow() {
  if (state.autoTickTimer) clearInterval(state.autoTickTimer);
  state.autoTickTimer = null;
}

/* ==================== CAMERA, AUDIO & SILENT GENIUS BACKEND ==================== */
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

/**
 * Silent optical sampler: extracts average face key-light RGB color temperature +
 * shirt-to-wall matting contrast so our AI agent can match executive office lighting!
 */
function sampleOpticalProfile(rgba, sw, sh) {
  const avgRgb = (x0, x1, y0, y1) => {
    let r = 0, g = 0, b = 0, n = 0;
    for (let y = y0; y < y1; y += 2) {
      for (let x = x0; x < x1; x += 2) {
        const i = (y * sw + x) * 4;
        r += rgba[i]; g += rgba[i + 1]; b += rgba[i + 2]; n++;
      }
    }
    return [Math.round(r / Math.max(1, n)), Math.round(g / Math.max(1, n)), Math.round(b / Math.max(1, n))];
  };
  const faceRgb = avgRgb(Math.floor(sw * 0.42), Math.floor(sw * 0.58), Math.floor(sh * 0.28), Math.floor(sh * 0.52));
  const shirtRgb = avgRgb(Math.floor(sw * 0.40), Math.floor(sw * 0.60), Math.floor(sh * 0.74), Math.floor(sh * 0.94));
  const wallRgb = avgRgb(4, Math.floor(sw * 0.22), 8, Math.floor(sh * 0.65));
  const contrastDelta = Math.round(
    Math.sqrt((shirtRgb[0] - wallRgb[0]) ** 2 + (shirtRgb[1] - wallRgb[1]) ** 2 + (shirtRgb[2] - wallRgb[2]) ** 2)
  );
  return { faceRgb, shirtRgb, wallRgb, contrastDelta };
}

function captureFullResAnchorBlob() {
  const vid = $("liveVideo");
  if (!vid || vid.readyState < 2) return Promise.resolve(null);
  const c = document.createElement("canvas");
  c.width = vid.videoWidth || 1280;
  c.height = vid.videoHeight || 720;
  c.getContext("2d").drawImage(vid, 0, 0, c.width, c.height);
  return new Promise((resolve) => c.toBlob((blob) => resolve(blob), "image/png"));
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
            logTakeSample(scan, rgba, 160, 90);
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
      state.isSpeakingNow = db > -40;

      const led = $("micLed");
      led.className = `mic-led ${peak > 0.94 ? "clip" : state.isSpeakingNow ? "live" : ""}`;

      if (state.recording && state.takeLog) {
        state.takeLog.audio.db_samples.push(+db.toFixed(1));
        if (peak > 0.94) state.takeLog.audio.clip_events++;
        const now = Date.now();
        if (db < -42) {
          if (!silenceStart) silenceStart = now;
        } else if (silenceStart) {
          const gap = (now - silenceStart) / 1000;
          if (gap >= 0.40) {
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
  stopAutoCaptionFlow();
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

function logTakeSample(scan, rgba, sw, sh) {
  const tSec = +((Date.now() - state.recStartMs) / 1000).toFixed(2);
  const log = state.takeLog;
  log.frames_scanned++;
  if (scan.headroomOk) log.headroom_pass++;
  if (scan.lightOk) log.light_pass++;
  if (scan.poseOk) log.pose_pass++;
  if (scan.gazeOk) log.gaze_pass++;
  log.wall_uniformity_sum += scan.wallUniformity;
  log.light_sym_sum += scan.lightSymDelta;

  if (log.frames_scanned % 10 === 1) {
    log.optical = sampleOpticalProfile(rgba, sw, sh);
  }

  // Silently snapshot a full-res 1080p PNG whenever we hit a new cleanest anchor frame!
  if (scan.anchorScore > log.best_anchor.score && tSec >= 1.2) {
    log.best_anchor = { sec: tSec, score: scan.anchorScore, yaw: scan.yaw, pitch: scan.pitch, emotion: scan.emotion };
    captureFullResAnchorBlob().then((blob) => {
      if (blob && state.takeLog === log) log.anchorBlob = blob;
    });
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
  state.holdingFinalSmile = false;
  state.recording = true;
  state.recStartMs = Date.now();
  renderTeleprompter();

  const thumb = captureThumbnail();
  state.takeLog = {
    thumbnailDataUrl: thumb,
    anchorBlob: null,
    optical: null,
    frames_scanned: 0,
    headroom_pass: 0,
    light_pass: 0,
    pose_pass: 0,
    gaze_pass: 0,
    wall_uniformity_sum: 0,
    light_sym_sum: 0,
    best_anchor: { sec: 2.0, score: 0, yaw: 0, pitch: 0, emotion: "warm_calm" },
    scene_markers: [{ scene_id: state.chunks[0].sceneId, beat_label: state.chunks[0].beatLabel, expected_gaze: state.chunks[0].gaze, start_sec: 0 }],
    audio: { sample_rate: state.pcmSampleRate, clip_events: 0, speech_pauses_sec: [], db_samples: [] },
  };
  captureFullResAnchorBlob().then((b) => { if (b && state.takeLog && !state.takeLog.anchorBlob) state.takeLog.anchorBlob = b; });

  // Captures strictly from raw camera + mic stream — ZERO captions or overlays ever burned in!
  const opts = { videoBitsPerSecond: 10_000_000, audioBitsPerSecond: 192_000 };
  if (mime) opts.mimeType = mime;
  const rec = new MediaRecorder(state.stream, opts);
  state.recorder = rec;
  rec.ondataavailable = (e) => { if (e.data?.size > 0) state.recChunks.push(e.data); };
  rec.onstop = () => autoSaveCompletedTake();
  rec.start(400);

  $("recordBtn").classList.add("recording");
  $("recordBtnLabel").textContent = "Finish & Save";
  $("recLivePill").classList.remove("hidden");

  // Start automatic self-changing captions!
  startAutoCaptionFlow();

  // Live speech recognition booster: pulls karaoke highlight forward in real time as they speak
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    try {
      const sr = new SR();
      sr.continuous = true;
      sr.interimResults = true;
      sr.lang = "en-US";
      sr.onresult = (ev) => {
        let latest = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const piece = ev.results[i][0].transcript;
          latest += piece + " ";
          if (ev.results[i].isFinal) state.liveTranscript += piece + " ";
        }
        if (state.autoCue && state.recording && !state.holdingFinalSmile) {
          const cur = state.chunks[state.chunkIdx];
          if (cur) {
            const matched = matchSpokenWordProgress(cur.text, latest, Math.floor(state.wordProgress));
            if (matched > state.wordProgress) {
              state.wordProgress = matched;
              paintKaraokeProgress();
            }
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
  stopAutoCaptionFlow();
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

  // Silent Audio SNR calculation for ElevenLabs voice cloning
  const dbs = [...log.audio.db_samples].sort((a, b) => a - b);
  const noiseFloorDb = dbs.length ? dbs[Math.floor(dbs.length * 0.12)] : -50;
  const speechDb = dbs.length ? dbs[Math.floor(dbs.length * 0.85)] : -18;
  const snrDb = +(Math.max(0, speechDb - noiseFloorDb)).toFixed(1);
  const readyForAvatar = headroomPct >= 75 && lightPct >= 70 && log.audio.clip_events === 0;

  // Compute <=55s natural pause splits for InfiniteTalk v2 zero-drift pipeline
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
    schema: "starwell_avatar_master_v3",
    speaker: state.profile,
    sample_company: state.company,
    recorded_at: new Date().toISOString(),
    video: { width, height, duration_sec: durationSec, mime: state.recMime, clean_raw_no_captions: true },
    avatar_pipeline_hints: {
      intro_end_sec: s2 ? s2.start_sec : Math.min(14, durationSec * 0.2),
      best_anchor_frame: log.best_anchor,
      has_1080p_anchor_png: Boolean(log.anchorBlob),
      recommended_infinitetalk_splits_sec: splits,
      office_swap_optics: {
        wall_uniformity_score: wallUniformity,
        lighting_symmetry_delta: lightSym,
        shirt_wall_contrast_delta: log.optical?.contrastDelta ?? null,
        face_key_light_rgb: log.optical?.faceRgb ?? null,
        ready_for_office_swap: readyForAvatar && wallUniformity >= 55,
      },
      elevenlabs_voice_readiness: {
        sample_rate_hz: state.pcmSampleRate,
        estimated_snr_db: snrDb,
        noise_floor_db: noiseFloorDb,
        speech_level_db: speechDb,
        clip_events: log.audio.clip_events,
        ready_for_voice_clone: snrDb >= 16 && log.audio.clip_events === 0,
      },
    },
    quality_summary: { headroom_pct: headroomPct, lighting_pct: lightPct, scene_gaze_pct: gazePct, audio_snr_db: snrDb, audio_clip_events: log.audio.clip_events },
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
    anchorBlob: log.anchorBlob || null,
    agentPack,
  };

  await saveRecording(record);
  await refreshCounts();

  // If Bobby's Drive Auto-Sync webhook is configured, upload silently in the background!
  if (getDriveWebhookUrl()) {
    showToast(`✓ Saved locally · Syncing to Bobby's Drive…`);
    uploadBundleToDriveWebhook(record).then((r) => {
      if (r.uploaded) showToast(`☁️ Synced ${state.profile}'s take to StarWell_Avatars Drive!`);
    }).catch(() => {});
  } else {
    showToast(`✓ Auto-saved to ${state.profile}'s Recordings!`);
  }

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
        <p style="margin:0 0 16px;">Every take auto-saves here cleanly with its lossless voice WAV, 1080p best anchor frame &amp; AI Agent map.</p>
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
    el.addEventListener("click", () => downloadAllAgentFiles(byId.get(el.dataset.dl)));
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

function downloadAllAgentFiles(rec) {
  if (!rec) return;
  const slug = `${rec.profile.replace(/[^a-zA-Z0-9]+/g, "_")}_${(rec.company || "AEO").replace(/[^a-zA-Z0-9]+/g, "_")}_${new Date(rec.createdAt).toISOString().slice(0, 10)}`;
  if (rec.videoBlob) triggerDownload(rec.videoBlob, `${slug}.${rec.videoExt || "mp4"}`);
  if (rec.wavBlob) setTimeout(() => triggerDownload(rec.wavBlob, `${slug}_voice_44k.wav`), 280);
  if (rec.anchorBlob) setTimeout(() => triggerDownload(rec.anchorBlob, `${slug}_best_anchor.png`), 560);
  if (rec.agentPack) {
    const jBlob = new Blob([JSON.stringify(rec.agentPack, null, 2)], { type: "application/json" });
    setTimeout(() => triggerDownload(jBlob, `${slug}_agent_map.json`), 840);
  }
  showToast("Downloading Video + 44.1kHz WAV + Best Anchor PNG + Agent JSON...");
}

/* ==================== MODALS ==================== */
function openEdgeModal() { $("edgeModal").classList.remove("hidden"); }
function closeEdgeModal() { $("edgeModal").classList.add("hidden"); }

function openPlayerModal(rec) {
  if (!rec) return;
  state.activePlayerUrls.forEach((u) => URL.revokeObjectURL(u));
  state.activePlayerUrls = [];
  state.activePlayerRecord = rec;
  state.activeOfficeBlob = null;

  const vUrl = rec.videoBlob ? URL.createObjectURL(rec.videoBlob) : "";
  if (vUrl) state.activePlayerUrls.push(vUrl);

  $("pmTitle").textContent = `${rec.profile} — ${rec.company} (${fmtTime(rec.durationSec)})`;
  $("pmSub").textContent = `${rec.width}×${rec.height} · CLEAN RAW CAPTURE (ZERO CAPTIONS BURNED IN)`;
  $("pmVideo").src = vUrl;

  // Reset modal to Clean Video tab
  $("pmTabVideo").classList.add("active");
  $("pmTabOffice").classList.remove("active");
  $("pmVideoPane").classList.remove("hidden");
  $("pmOfficePane").classList.add("hidden");
  $("officePreviewImg").classList.add("hidden");
  $("dlOfficePortraitBtn").classList.add("hidden");
  $("officeLoading").classList.remove("hidden");
  $("officeLoading").textContent = "Compositing your 1080p anchor frame into StarWell Executive Office…";

  const q = rec.agentPack?.quality_summary || {};
  const anc = rec.agentPack?.avatar_pipeline_hints?.best_anchor_frame;
  $("pmStats").innerHTML = [
    `<span class="pm-chip ${rec.readyForAvatar ? "pass" : ""}">${rec.readyForAvatar ? "✓ AI Avatar & Office-Swap Ready" : "⚠ Check Lighting/Framing"}</span>`,
    `<span class="pm-chip">Headroom ${q.headroom_pct ?? "--"}%</span>`,
    `<span class="pm-chip">Lighting ${q.lighting_pct ?? "--"}%</span>`,
    `<span class="pm-chip">Audio SNR ${q.audio_snr_db ?? "--"} dB</span>`,
    anc ? `<span class="pm-chip">Best Anchor: ${anc.sec}s ${rec.anchorBlob ? "(PNG ✓)" : ""}</span>` : "",
  ].join("");

  $("playerModal").classList.remove("hidden");
}

async function openOfficePreviewTab() {
  const rec = state.activePlayerRecord;
  if (!rec) return;
  $("pmTabVideo").classList.remove("active");
  $("pmTabOffice").classList.add("active");
  $("pmVideoPane").classList.add("hidden");
  $("pmOfficePane").classList.remove("hidden");
  $("pmVideo").pause();

  if (state.activeOfficeBlob) return; // already rendered for this recording

  const src = rec.anchorBlob || rec.thumbnailDataUrl;
  if (!src) {
    $("officeLoading").textContent = "No anchor image captured for this take.";
    return;
  }
  try {
    $("officeLoading").textContent = "Running AI hair/shoulder matting & placing you in the StarWell Executive Office…";
    const { dataUrl, blob } = await renderExecutiveOfficePreview(src, "./assets/executive-office-bg.jpg");
    state.activeOfficeBlob = blob;
    $("officePreviewImg").src = dataUrl;
    $("officePreviewImg").classList.remove("hidden");
    $("officeLoading").classList.add("hidden");
    $("dlOfficePortraitBtn").classList.remove("hidden");
  } catch (err) {
    $("officeLoading").textContent = `Could not render office preview: ${err.message}`;
  }
}

async function handleSendToDrive(rec) {
  if (!rec) return;
  const hook = getDriveWebhookUrl();
  if (hook) {
    showToast("☁️ Uploading files directly to Bobby's Drive…");
    try {
      await uploadBundleToDriveWebhook(rec, state.activeOfficeBlob, (msg) => showToast(msg));
      showToast(`✓ Sent ${rec.profile}'s take straight to StarWell_Avatars Drive!`);
    } catch (err) {
      showToast("Drive upload error — opening folder manually.");
      window.open(BOBBY_DRIVE_FOLDER_URL, "_blank", "noopener");
    }
  } else {
    downloadAllAgentFiles(rec);
    window.open(BOBBY_DRIVE_FOLDER_URL, "_blank", "noopener");
    showToast("Downloaded Agent Pack & opened Bobby's StarWell_Avatars Drive folder!");
  }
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

    document.querySelectorAll("[data-view]").forEach((el) => {
      el.addEventListener("click", () => switchView(el.dataset.view));
    });
    $("railNewRecBtn").addEventListener("click", () => switchView("record", "aeo_audit"));
    $("topActionBtn").addEventListener("click", () => switchView("record", "aeo_audit"));
    $("dockGoBtn").addEventListener("click", () => switchView("record", "aeo_audit"));
    $("pillStartRec").addEventListener("click", () => switchView("record", "aeo_audit"));
    $("pillVoiceWarmup").addEventListener("click", () => switchView("record", "voice_warmup"));
    $("libNewRecBtn").addEventListener("click", () => switchView("record", "aeo_audit"));
    $("pillLibrary").addEventListener("click", () => switchView("library"));

    $("scriptModeToggle").addEventListener("click", () => {
      if (state.recording) return;
      state.scriptMode = state.scriptMode === "aeo_audit" ? "voice_warmup" : "aeo_audit";
      refreshChunksForMode();
      showToast(state.scriptMode === "voice_warmup" ? "Switched to 2-Min Voice Clone Warmup" : "Switched to AEO Audit Script");
    });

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
        showToast(`Switched to ${state.profile}`);
      }
    });

    [$("railEdgeGuideBtn"), $("cardEdgeLight"), $("dockEdgeBtn"), $("pillEdgeGuide"), $("studioEdgeBtn")].forEach((btn) => {
      btn?.addEventListener("click", openEdgeModal);
    });
    $("closeEdgeModal").addEventListener("click", closeEdgeModal);
    $("runMacShortcutBtn").addEventListener("click", () => {
      triggerMacEdgeLightShortcut();
      showToast("Triggered Mac Shortcut 'StarWell Edge Light'!");
    });
    $("installMacHelperBtn").addEventListener("click", () => {
      downloadMacEdgeLightHelper();
      showToast("Downloaded 1-Click Mac Helper — double-click to install!");
    });
    $("confirmEdgeDone").addEventListener("click", () => {
      closeEdgeModal();
      showToast("Mac Edge Light ON (Manual) — press Start Recording!");
    });

    $("autoCueToggle").addEventListener("click", () => {
      state.autoCue = !state.autoCue;
      $("autoCueToggle").classList.toggle("on", state.autoCue);
      $("autoCueToggle").textContent = state.autoCue ? "Auto-Flow ON" : "Manual (Space)";
    });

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

    $("closePlayerModal").addEventListener("click", closePlayerModal);
    $("pmTabVideo").addEventListener("click", () => {
      $("pmTabVideo").classList.add("active");
      $("pmTabOffice").classList.remove("active");
      $("pmVideoPane").classList.remove("hidden");
      $("pmOfficePane").classList.add("hidden");
    });
    $("pmTabOffice").addEventListener("click", openOfficePreviewTab);
    $("dlOfficePortraitBtn").addEventListener("click", () => {
      if (!state.activeOfficeBlob || !state.activePlayerRecord) return;
      const slug = `${state.activePlayerRecord.profile.replace(/[^a-zA-Z0-9]+/g, "_")}_Executive_Office_${new Date().toISOString().slice(0, 10)}.png`;
      triggerDownload(state.activeOfficeBlob, slug);
      showToast("Downloaded Executive Office Portrait (.png)!");
    });
    $("pmSendDriveBtn").addEventListener("click", () => handleSendToDrive(state.activePlayerRecord));
    $("pmDownloadAll").addEventListener("click", () => downloadAllAgentFiles(state.activePlayerRecord));
    $("pmDeleteBtn").addEventListener("click", async () => {
      if (!state.activePlayerRecord) return;
      if (!confirm("Delete this recording permanently?")) return;
      await deleteRecording(state.activePlayerRecord.id);
      closePlayerModal();
      await refreshCounts();
      await renderLibrary();
      showToast("Recording deleted");
    });

    // Drive Sync Settings modal
    $("driveSetupBtn").addEventListener("click", () => {
      $("driveHookInput").value = getDriveWebhookUrl();
      $("driveModal").classList.remove("hidden");
    });
    $("closeDriveModal").addEventListener("click", () => $("driveModal").classList.add("hidden"));
    $("saveDriveHookBtn").addEventListener("click", () => {
      setDriveWebhookUrl($("driveHookInput").value);
      $("driveModal").classList.add("hidden");
      showToast(getDriveWebhookUrl() ? "✓ Drive Auto-Sync URL saved!" : "Cleared Drive Sync URL");
    });
    $("copyGasCodeBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
        showToast("Copied Google Apps Script! Paste at script.google.com");
      } catch {
        alert(APPS_SCRIPT_TEMPLATE);
      }
    });
    $("copyTeamLinkBtn").addEventListener("click", async () => {
      const hook = $("driveHookInput").value.trim() || getDriveWebhookUrl();
      const base = window.location.origin + window.location.pathname;
      const share = hook ? `${base}?driveHook=${encodeURIComponent(hook)}` : base;
      try {
        await navigator.clipboard.writeText(share);
        showToast(hook ? "Copied pre-linked Team Studio URL (auto-sync enabled)!" : "Copied Studio URL!");
      } catch {
        prompt("Copy Team Studio URL:", share);
      }
    });
  });
}
