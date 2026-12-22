/*
 * AI Avatar & Loom Live Studio — Main Controller
 * Combines:
 *  - macOS-style Full-Viewport Edge Light (Brightness, Ring Size, Color Temp, Fullscreen)
 *  - Fixed Avatar-Safe Headroom + Eye-Zone Framing (Zero cropped hair!)
 *  - Super-Intelligent 478-Point Face Scan Agent (MediaPipe FaceLandmarker + 52 Blendshapes + 3D Pose)
 *  - Real-Time Audio DSP + Yale Vocal Warmth + 3-Sec Quiet Room Noise Floor Test
 *  - Real-Time Speech & Script Checker (Web Speech API)
 *  - Direct In-App 1080p Studio Video Recorder (MediaRecorder — clean raw stream, zero HUD burned in)
 *    with 3-2-1 countdown, live take telemetry, Clone-Readiness Report Card & 1-click download!
 */

import { FaceScanAgent } from "./face-agent.js";

export const MODES = {
  avatar_master: {
    id: "avatar_master",
    label: "AI Avatar Master",
    idealMin: 120,
    idealMax: 185,
    hardMax: 240,
    targetLabel: "2–3 min",
    blueprintTitle: "AI Avatar Master Recording Guide (2–3 min)",
    bullets: [
      ["Headroom & Framing", "Top of hair cleanly below yellow ceiling line; full head, neck & upper shoulders visible."],
      ["Eye Contact & 3D Pose", "Lock eyes on the camera lens. Keep Yaw/Pitch under 10° and shoulders steady."],
      ["Clean AI Lip-Sync & Pauses", "Speak naturally at 135–160 WPM. Pause 1–2 seconds with a relaxed closed-mouth smile between paragraphs!"],
      ["Voice Cloning Audio", "External mic close to mouth, zero room echo, warm steady vocal energy — never cover your mouth."],
    ],
  },
  cold_audit: {
    id: "cold_audit",
    label: "Mode 1: Cold Audit",
    idealMin: 45,
    idealMax: 95,
    hardMax: 120,
    targetLabel: "60–90s",
    blueprintTitle: "Mode 1 Cold Audit Cue Card (60–90s · Calm Peer)",
    bullets: [
      ["0:00–0:08 · Pattern Interrupt", "Lead with prospect's first name + company + 1 visible gap. Zero 'hope your week is great'."],
      ["0:08–0:40 · Show Opportunity", "Explain what the gap costs them in plain Grade-5 English (zero agency jargon)."],
      ["0:40–0:65 · Quick Proof + Fit", "Share 1 concrete client outcome (booked calls/jobs) + genuine reason you picked them."],
      ["0:65–0:85 · Soft Peer CTA", "'Reply yes for the 1-page breakdown, or grab 10 min below.'"],
    ],
  },
  warm_intro: {
    id: "warm_intro",
    label: "Mode 2: Warm Intro",
    idealMin: 45,
    idealMax: 95,
    hardMax: 120,
    targetLabel: "45–90s",
    blueprintTitle: "Mode 2 Warm Intro Cue Card (45–90s · High-Status)",
    bullets: [
      ["0:00–0:05 · Warm Smile + Lens", "Address prospect by name with upbeat, clear energy."],
      ["0:05–0:30 · High-Level Proof", "Share 1 crisp metric (years, pipeline, booked results) — zero life story."],
      ["0:30–0:65 · Why THIS Company", "Show direct experience, client story, or specific research alignment."],
      ["0:65–0:80 · Expectation CTA", "'I'm open [Days/Times] — looking forward to working together!'"],
    ],
  },
  async_closer: {
    id: "async_closer",
    label: "Mode 3: Async Closer",
    idealMin: 150,
    idealMax: 330,
    hardMax: 390,
    targetLabel: "3–5 min",
    blueprintTitle: "Mode 3 Async Closer Cue Card (3–5 min · Transparent)",
    bullets: [
      ["0:00–0:30 · Confirm Goal", "Recap what they raised their hand for in their own words."],
      ["0:30–2:30 · Show the AFTER", "Demonstrate tangible proof (sample call, booked calendar, before/after)."],
      ["2:30–3:30 · Contextualize Price", "State exact price right beside the concrete deliverable so value dwarfs price."],
      ["3:30–4:30 · Exact Buy Steps", "Walk through clicking the button/form + invite any quick question."],
    ],
  },
};

const FILLER_WORDS = ["um", "uh", "umm", "uhh", "erm", "like", "you know", "basically", "actually", "literally", "sort of", "kind of", "i mean"];
const WEAK_OPENERS = ["hope you're having a great", "hope you are having a great", "hope your week is going", "hope you're doing well today", "sorry to bother you", "sorry to interrupt", "just reaching out to see", "just wanted to touch base", "my name is", "i am the founder", "i'm the founder"];
const NEEDY_CLOSERS = ["hopefully i hear back", "hope to hear back", "sorry to bother", "sorry for taking your time", "if you ever have a chance", "if you're not too busy", "no worries if not", "hopefully we can"];
const CTA_SIGNALS = ["reply yes", "shoot me a quick reply", "click the button", "button below", "link below", "looking forward to", "can't wait to", "available", "grab 10 minutes", "get started", "fill out the form", "let me know what you think", "thank you"];
const AGENCY_JARGON = ["synergy", "deliverables", "retainer", "backlinks", "domain authority", "ctr", "cpc", "roas", "cpm", "algorithm", "omnichannel", "kpi alignment", "cro", "tech stack", "retargeting", "schema markup"];
const OUTCOME_WORDS = ["calls", "booked", "clients", "customers", "jobs", "revenue", "sales", "appointments", "leads", "pipeline", "save", "hours", "profit", "results", "phone ringing", "inquiries", "help", "grow", "team"];

const $ = (id) => document.getElementById(id);

const faceAgent = new FaceScanAgent();

const state = {
  mode: "avatar_master",
  stream: null,
  audioCtx: null,
  analyser: null,
  rafId: null,
  dspTimer: null,
  noiseFloorDb: null,
  noiseTestRunning: false,
  lastScan: null,
  sensors: {
    headroom: "idle",
    light: "idle",
    backlight: "idle",
    gaze: "idle",
    pose: "idle",
    audio: "idle",
  },
  // Speech recognition
  recognition: null,
  speechActive: false,
  speechStartMs: 0,
  speechTimer: null,
  finalTranscript: "",
  interimTranscript: "",
  speechEval: null,
  // Studio MediaRecorder
  recorder: null,
  recording: false,
  recStartMs: 0,
  recChunks: [],
  recMime: "video/webm",
  recTimer: null,
  lastBlobUrl: null,
  takeStats: null,
  checklistDone: 0,
  checklistTotal: 6,
};

function esc(str) {
  return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function findPhrases(textLower, phrases) {
  const found = [];
  for (const p of phrases) {
    const escaped = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const m = textLower.match(new RegExp(`\\b${escaped}\\b`, "gi"));
    if (m) found.push({ phrase: p, count: m.length });
  }
  return found;
}

/* ==================== PURE SPEECH EVALUATOR (EXPORTED FOR UNIT TESTS) ==================== */
export function evaluateLiveSpeech(rawText, elapsedSec, modeId = "avatar_master", prospectName = "", prospectCompany = "") {
  const clean = (rawText || "").replace(/\s+/g, " ").trim();
  const words = clean.match(/[A-Za-z0-9'$%-]+/g) || [];
  const wordCount = words.length;
  const wpm = elapsedSec >= 3 && wordCount >= 3 ? Math.round((wordCount / elapsedSec) * 60) : 0;

  const lower = clean.toLowerCase();
  const opening = words.slice(0, 22).join(" ").toLowerCase();
  const closing = words.slice(-40).join(" ").toLowerCase();

  const fillers = findPhrases(lower, FILLER_WORDS);
  const fillerTotal = fillers.reduce((s, f) => s + f.count, 0);
  const weakOpeners = findPhrases(opening, WEAK_OPENERS);
  const needyClosers = findPhrases(closing, NEEDY_CLOSERS);
  const ctaHits = findPhrases(closing, CTA_SIGNALS);
  const jargonHits = findPhrases(lower, AGENCY_JARGON);
  const outcomeHits = findPhrases(lower, OUTCOME_WORDS);

  const youCount = (lower.match(/\b(you|your|you're|yours|guys)\b/g) || []).length;
  const selfCount = (lower.match(/\b(i|i'm|i've|my|me|we|we're|we've|our)\b/g) || []).length;
  const youPct = youCount + selfCount > 0 ? Math.round((youCount / (youCount + selfCount)) * 100) : null;

  const gates = {
    hook: { status: "idle", detail: "Start speaking — skip weak pleasantries & stay natural." },
    fillers: { status: "idle", detail: "Tracking 'um', 'uh', 'like', 'you know', 'basically'..." },
    outcome: { status: "idle", detail: "Plain Grade-5 English, crisp articulation, zero jargon." },
    cta: { status: "idle", detail: "Zero needy closers — end clean with a relaxed 2-second smile." },
  };

  if (wordCount >= 4) {
    if (weakOpeners.length && modeId !== "avatar_master") {
      gates.hook = { status: "fail", detail: `Cut weak opener (${weakOpeners.map((w) => `"${w.phrase}"`).join(", ")}).` };
    } else {
      const pName = (prospectName || "").trim();
      const hasName = pName && opening.includes(pName.toLowerCase());
      gates.hook = {
        status: "pass",
        detail: hasName ? `Clean hook with '${pName}' right up front ✓` : "Clean, natural opening ✓",
      };
    }

    if (fillerTotal === 0) gates.fillers = { status: "pass", detail: "0 filler words — studio-clean vocal take ✓" };
    else if (fillerTotal <= 2) gates.fillers = { status: "warn", detail: `${fillerTotal} filler(s): ${fillers.map((f) => `"${f.phrase}"`).join(", ")}. Pause silently instead.` };
    else gates.fillers = { status: "fail", detail: `${fillerTotal} fillers detected — slow down slightly and breathe between phrases.` };

    const jTotal = jargonHits.reduce((s, x) => s + x.count, 0);
    const oTotal = outcomeHits.reduce((s, x) => s + x.count, 0);
    if (jTotal >= 2) gates.outcome = { status: "fail", detail: `Drop heavy jargon (${jargonHits.map((j) => `"${j.phrase}"`).join(", ")}).` };
    else if (oTotal >= 1 || modeId === "avatar_master") gates.outcome = { status: "pass", detail: "Clear, natural everyday phrasing ✓" };
    else gates.outcome = { status: "warn", detail: "State a tangible outcome (calls, booked jobs, clients, revenue)." };

    if (needyClosers.length) gates.cta = { status: "fail", detail: `Needy close (${needyClosers.map((n) => `"${n.phrase}"`).join(", ")}) — finish confident!` };
    else if (ctaHits.length || modeId === "avatar_master") gates.cta = { status: "pass", detail: modeId === "avatar_master" ? "Hold a calm 2-second smile after finishing your last sentence ✓" : "Strong, confident CTA ✓" };
    else if (wordCount >= 22) gates.cta = { status: "warn", detail: "Land a clear CTA ('Reply yes...' or 'Click the button below')." };
  }

  return { wordCount, wpm, fillerTotal, fillers, weakOpeners, needyClosers, jargonHits, outcomeHits, youPct, gates };
}

/* ==================== macOS STUDIO EDGE LIGHT CONTROLS ==================== */
function syncEdgeLight() {
  const on = $("edgeLightToggle").checked;
  const bright = Number($("edgeBright").value) / 100;
  const width = Number($("edgeWidth").value);
  const activeDot = document.querySelector("#tempBtns .temp-dot.active");
  const color = activeDot ? activeDot.dataset.color : "#fff7e6";

  const root = document.documentElement;
  root.style.setProperty("--edge-color", color);
  root.style.setProperty("--edge-opacity", String(bright));
  root.style.setProperty("--edge-size", `${width}px`);

  $("edgeLightFrame").classList.toggle("active", on);
  document.body.classList.toggle("edge-light-on", on);
}

function initEdgeLight() {
  $("edgeLightToggle").addEventListener("change", syncEdgeLight);
  $("edgeBright").addEventListener("input", syncEdgeLight);
  $("edgeWidth").addEventListener("input", syncEdgeLight);
  document.querySelectorAll("#tempBtns .temp-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      document.querySelectorAll("#tempBtns .temp-dot").forEach((d) => d.classList.remove("active"));
      dot.classList.add("active");
      syncEdgeLight();
    });
  });

  $("fullscreenBtn").addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        $("fullscreenBtn").textContent = "✕ Exit Fullscreen";
      } else {
        await document.exitFullscreen();
        $("fullscreenBtn").textContent = "⛶ Fullscreen";
      }
    } catch {}
  });
  document.addEventListener("fullscreenchange", () => {
    $("fullscreenBtn").textContent = document.fullscreenElement ? "✕ Exit Fullscreen" : "⛶ Fullscreen";
  });

  syncEdgeLight();
}

/* ==================== MODE & UI HELPERS ==================== */
function renderMode(modeId) {
  state.mode = modeId;
  const m = MODES[modeId] || MODES.avatar_master;
  $("kpiTarget").textContent = m.targetLabel;
  $("blueprintTitle").textContent = m.blueprintTitle;
  $("blueprintList").innerHTML = m.bullets
    .map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`)
    .join("");
  refreshSpeechUI();
}

function setSensor(cardId, valId, barId, hintId, status, valueText, pct, hintText, key) {
  state.sensors[key] = status;
  $(cardId).className = `sensor-card ${status === "idle" ? "" : status}`;
  $(valId).textContent = valueText;
  const bar = $(barId);
  bar.style.width = `${Math.max(4, Math.min(100, pct))}%`;
  bar.className = `bar-fill ${status === "pass" ? "" : status}`;
  $(hintId).textContent = hintText;
}

function updateMasterStatus() {
  const pill = $("masterStatusPill");
  const txt = $("masterStatusText");
  if (state.recording) {
    pill.className = "master-pill fail";
    txt.textContent = "● RECORDING STUDIO MASTER — STAY LOCKED ON LENS";
    return;
  }

  const active = Object.values(state.sensors).filter((s) => s !== "idle");
  if (!active.length) {
    pill.className = "master-pill idle";
    txt.textContent = "Start Camera to Begin Live Scan";
    return;
  }

  const fails = active.filter((s) => s === "fail").length;
  const warns = active.filter((s) => s === "warn").length;

  if (fails > 0) {
    pill.className = "master-pill fail";
    txt.textContent = `FIX ${fails} RED SENSOR${fails > 1 ? "S" : ""} BEFORE RECORDING`;
  } else if (warns > 0) {
    pill.className = "master-pill warn";
    txt.textContent = `ALMOST PICTURE-PERFECT · ${warns} Tweak${warns > 1 ? "s" : ""}`;
  } else {
    pill.className = "master-pill pass";
    txt.textContent = "PICTURE & AUDIO PERFECT — CLICK RECORD!";
  }
}

/* ==================== CAMERA, 478-PT FACE AGENT & AUDIO DSP ==================== */
async function populateDevices() {
  try {
    const devs = await navigator.mediaDevices.enumerateDevices();
    const cams = devs.filter((d) => d.kind === "videoinput");
    const mics = devs.filter((d) => d.kind === "audioinput");
    const curCam = $("camSelect").value;
    const curMic = $("micSelect").value;

    $("camSelect").innerHTML = cams.map((c, i) => `<option value="${esc(c.deviceId)}">${esc(c.label || `Camera ${i + 1}`)}</option>`).join("") || '<option value="">Default Camera</option>';
    $("micSelect").innerHTML = mics.map((m, i) => `<option value="${esc(m.deviceId)}">${esc(m.label || `Microphone ${i + 1}`)}</option>`).join("") || '<option value="">Default Microphone</option>';
    if (curCam) $("camSelect").value = curCam;
    if (curMic) $("micSelect").value = curMic;
    checkMicLabel();
  } catch {}
}

function checkMicLabel() {
  const label = ($("micSelect").selectedOptions?.[0]?.textContent || "").toLowerCase();
  const badge = $("micTypeBadge");
  if (!label || label === "default microphone") {
    badge.textContent = "Check Input";
    badge.className = "badge badge-muted";
  } else if (label.includes("macbook") || label.includes("built-in") || label.includes("internal")) {
    badge.textContent = "Built-In Mic (Use External!)";
    badge.className = "badge badge-warn";
  } else {
    badge.textContent = "External / Pro Mic ✓";
    badge.className = "badge badge-pass";
  }
}

async function startStudioCamera() {
  stopStudioCamera();
  try {
    const camId = $("camSelect").value;
    const micId = $("micSelect").value;
    const rawAudio = $("toggleStudioAudio").checked;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        frameRate: { ideal: 30 },
        ...(camId ? { deviceId: { exact: camId } } : {}),
      },
      audio: {
        sampleRate: { ideal: 48000 },
        channelCount: 1,
        echoCancellation: !rawAudio,
        noiseSuppression: !rawAudio,
        autoGainControl: !rawAudio,
        ...(micId ? { deviceId: { exact: micId } } : {}),
      },
    });

    state.stream = stream;
    const vid = $("liveVideo");
    vid.srcObject = stream;
    $("camPlaceholder").classList.add("hidden");
    $("toggleCamBtn").textContent = "Stop Camera";
    $("recordBtn").disabled = false;
    $("noiseTestBtn").disabled = false;
    updateAiButtonState();

    await populateDevices();
    const vt = stream.getVideoTracks()[0];
    const at = stream.getAudioTracks()[0];
    if (vt?.getSettings?.().deviceId) $("camSelect").value = vt.getSettings().deviceId;
    if (at?.getSettings?.().deviceId) $("micSelect").value = at.getSettings().deviceId;
    checkMicLabel();

    // Load MediaPipe 478-Point Face Scan Agent in background
    faceAgent.init((msg) => {
      $("faceAgentStatus").textContent = `${msg} · Edge Light illuminates your face cleanly (never burned into video)`;
    });

    // Audio DSP Analyser
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    state.audioCtx = ctx;
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.65;
    src.connect(analyser);
    state.analyser = analyser;

    const timeBuf = new Float32Array(analyser.fftSize);
    const freqBuf = new Uint8Array(analyser.frequencyBinCount);
    const binHz = ctx.sampleRate / analyser.fftSize;

    const sampleCanvas = $("sampleCanvas");
    sampleCanvas.width = 160;
    sampleCanvas.height = 90;
    const sCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

    const meshCanvas = $("meshCanvas");
    const waveCanvas = $("waveCanvas");
    const wCtx = waveCanvas.getContext("2d");

    // 1) High-FPS Face Scan + Mesh Render Loop
    const faceLoop = () => {
      if (!state.stream) return;
      if (vid.readyState >= 2) {
        const vw = vid.videoWidth || 1280;
        const vh = vid.videoHeight || 720;
        if (meshCanvas.width !== 640) {
          meshCanvas.width = 640;
          meshCanvas.height = Math.round((640 * vh) / Math.max(1, vw));
        }

        sCtx.drawImage(vid, 0, 0, 160, 90);
        const rgba = sCtx.getImageData(0, 0, 160, 90).data;

        const scan = faceAgent.scanFrame(vid, rgba, 160, 90);
        if (scan) {
          state.lastScan = scan;
          const showMesh = $("toggleMesh").checked && !state.recording;
          faceAgent.drawMesh(meshCanvas, scan, showMesh);
          applyFaceScanToUI(scan);
        } else if (!faceAgent.ready) {
          meshCanvas.getContext("2d").clearRect(0, 0, meshCanvas.width, meshCanvas.height);
        }
      }
      state.rafId = requestAnimationFrame(faceLoop);
    };
    state.rafId = requestAnimationFrame(faceLoop);

    // 2) Lighting, Backlight, Background Clutter & Audio DSP Loop (5 Hz)
    state.dspTimer = setInterval(() => {
      if (!state.stream || vid.readyState < 2) return;

      const vw = vid.videoWidth || 0;
      const vh = vid.videoHeight || 0;
      $("resChip").textContent = `${vw}×${vh} ${vh >= 1080 ? "1080p ✓" : vh >= 720 ? "720p HD" : "Low Res"}`;
      $("resChip").className = `badge ${vh >= 1080 ? "badge-pass" : vh >= 720 ? "badge-warn" : "badge-fail"}`;

      // Sample brightness, backlight & BG clutter
      sCtx.drawImage(vid, 0, 0, 160, 90);
      const rgba = sCtx.getImageData(0, 0, 160, 90).data;
      const gray = new Float32Array(160 * 90);
      let faceSum = 0, faceN = 0, bgSum = 0, bgN = 0;
      for (let y = 0; y < 90; y++) {
        for (let x = 0; x < 160; x++) {
          const idx = (y * 160 + x) * 4;
          const lum = 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
          gray[y * 160 + x] = lum;
          if (x >= 48 && x <= 112 && y >= 16 && y <= 68) { faceSum += lum; faceN++; }
          else { bgSum += lum; bgN++; }
        }
      }
      let bgEdges = 0, bgEdgeN = 0;
      for (let y = 1; y < 89; y++) {
        for (let x = 1; x < 159; x++) {
          if (x < 44 || x > 116 || y < 12) {
            bgEdgeN++;
            if (Math.abs(gray[y * 160 + x + 1] - gray[y * 160 + x - 1]) + Math.abs(gray[(y + 1) * 160 + x] - gray[(y - 1) * 160 + x]) > 36) bgEdges++;
          }
        }
      }

      const faceBright = faceSum / Math.max(1, faceN);
      const bgBright = bgSum / Math.max(1, bgN);
      const backlight = bgBright - faceBright;
      const bgClutter = bgEdges / Math.max(1, bgEdgeN);

      // Front Lighting + L/R Cheek Symmetry
      const sym = state.lastScan?.lightingSym;
      if (faceBright < 72) {
        setSensor("sLight", "vLight", "bLight", "hLight", "fail", `${Math.round(faceBright)} Dark`, (faceBright / 220) * 100, "Turn Edge Light brighter or face a front lamp!", "light");
      } else if (faceBright > 220) {
        setSensor("sLight", "vLight", "bLight", "hLight", "warn", `${Math.round(faceBright)} Bright`, 96, "Slightly bright — lower Edge Light brightness slightly.", "light");
      } else if (sym && sym.status !== "pass") {
        setSensor("sLight", "vLight", "bLight", "hLight", sym.status, `Δ${sym.delta} Shadow`, 70, sym.note, "light");
      } else {
        setSensor("sLight", "vLight", "bLight", "hLight", "pass", `${Math.round(faceBright)} Even ✓`, (faceBright / 220) * 100, sym?.note || "Even front studio exposure ✓", "light");
      }

      // Backlight + BG Clutter
      if (backlight > 42) {
        setSensor("sBacklight", "vBacklight", "bBacklight", "hBacklight", "fail", "Backlit!", 95, "Bright window behind you — close blinds or turn around!", "backlight");
      } else if (bgClutter > 0.25) {
        setSensor("sBacklight", "vBacklight", "bBacklight", "hBacklight", "warn", "Busy BG", 75, "Background looks busy — tidy items behind you.", "backlight");
      } else {
        setSensor("sBacklight", "vBacklight", "bBacklight", "hBacklight", "pass", "Clean ✓", 20, "Zero backlighting · Tidy background ✓", "backlight");
      }

      // Audio Waveform + Yale Warmth
      analyser.getFloatTimeDomainData(timeBuf);
      analyser.getByteFrequencyData(freqBuf);
      let sumSq = 0, peak = 0;
      for (let i = 0; i < timeBuf.length; i++) {
        const v = timeBuf[i];
        sumSq += v * v;
        if (Math.abs(v) > peak) peak = Math.abs(v);
      }
      const db = 20 * Math.log10(Math.sqrt(sumSq / timeBuf.length + 1e-12) + 1e-12);

      wCtx.fillStyle = "#0f172a";
      wCtx.fillRect(0, 0, waveCanvas.width, waveCanvas.height);
      wCtx.strokeStyle = peak > 0.92 ? "#ef4444" : db > -38 ? "#38bdf8" : "#475569";
      wCtx.lineWidth = 2;
      wCtx.beginPath();
      const slice = waveCanvas.width / timeBuf.length;
      for (let i = 0; i < timeBuf.length; i += 2) {
        const x = i * slice;
        const y = (0.5 + timeBuf[i] * 0.45) * waveCanvas.height;
        if (i === 0) wCtx.moveTo(x, y);
        else wCtx.lineTo(x, y);
      }
      wCtx.stroke();

      const pct = Math.max(5, Math.min(100, Math.round(((db + 58) / 52) * 100)));
      if (peak > 0.94) {
        setSensor("sAudio", "vAudio", "bAudio", "hAudio", "fail", "Clipping!", 100, "Audio distorted — lower mic input volume!", "audio");
        if (state.takeStats) state.takeStats.clipEvents++;
      } else if (db > -36) {
        const bandAvg = (lo, hi) => {
          const b0 = Math.max(1, Math.floor(lo / binHz));
          const b1 = Math.min(freqBuf.length - 1, Math.ceil(hi / binHz));
          let s = 0;
          for (let b = b0; b < b1; b++) s += freqBuf[b];
          return s / Math.max(1, b1 - b0);
        };
        const warm = bandAvg(90, 350);
        const harsh = bandAvg(1800, 5500);
        const tinny = warm < 28 && harsh > warm * 1.45;
        if (tinny) {
          setSensor("sAudio", "vAudio", "bAudio", "hAudio", "warn", "Thin/Tinny", pct, "Move closer to external mic for warmer AI voice cloning.", "audio");
        } else {
          setSensor("sAudio", "vAudio", "bAudio", "hAudio", "pass", `${Math.round(db)} dB Warm ✓`, pct, "Rich, broadcast vocal clarity ✓", "audio");
        }
      } else if (state.sensors.audio === "idle") {
        setSensor("sAudio", "vAudio", "bAudio", "hAudio", "warn", "Speak to Test", pct, "Speak a sentence to verify vocal warmth & mic level.", "audio");
      }

      // Accumulate live telemetry during active recording
      if (state.recording && state.takeStats) {
        state.takeStats.samples++;
        if (state.sensors.headroom === "pass") state.takeStats.headroomPass++;
        if (state.sensors.pose === "pass") state.takeStats.posePass++;
        if (state.sensors.light === "pass") state.takeStats.lightPass++;
        if (state.lastScan?.faceDetected) {
          state.takeStats.gazeSum += state.lastScan.gaze.pct;
          state.takeStats.gazeN++;
          const emo = state.lastScan.emotions.label;
          state.takeStats.emotions[emo] = (state.takeStats.emotions[emo] || 0) + 1;
        }
      }

      updateMasterStatus();
    }, 200);
  } catch (err) {
    alert("Could not start webcam/mic. Please allow Camera & Microphone permissions.\n" + err.message);
  }
}

function applyFaceScanToUI(scan) {
  if (!scan.faceDetected) {
    $("hudCoachTip").textContent = scan.coachTip;
    $("emotionBadge").textContent = "No Face";
    $("emotionBadge").className = "badge badge-fail";
    setSensor("sHeadroom", "vHeadroom", "bHeadroom", "hHeadroom", "fail", "No Face", 10, "Step into center frame.", "headroom");
    return;
  }

  $("hudCoachTip").textContent = scan.coachTip;

  // Headroom & Framing
  const f = scan.framing;
  setSensor(
    "sHeadroom", "vHeadroom", "bHeadroom", "hHeadroom",
    f.status,
    f.status === "pass" ? "Perfect ✓" : f.status === "fail" ? "Head Cropped!" : "Adjust",
    f.status === "pass" ? 100 : f.status === "warn" ? 65 : 25,
    f.note,
    "headroom"
  );

  // Gaze Lock
  const g = scan.gaze;
  setSensor(
    "sGaze", "vGaze", "bGaze", "hGaze",
    g.status,
    `${g.pct}%`,
    g.pct,
    g.note,
    "gaze"
  );

  // 3D Head Pose
  const p = scan.pose;
  setSensor(
    "sPose", "vPose", "bPose", "hPose",
    p.status,
    p.status === "pass" ? "Level ✓" : "Tilt Fix",
    p.status === "pass" ? 95 : p.status === "warn" ? 60 : 25,
    p.note,
    "pose"
  );
  $("pYaw").textContent = `${p.yaw}°`;
  $("pPitch").textContent = `${p.pitch}°`;
  $("pRoll").textContent = `${p.roll}°`;
  $("pSym").textContent = scan.lightingSym.leftCheekLum !== null
    ? `${scan.lightingSym.leftCheekLum}/${scan.lightingSym.rightCheekLum}`
    : "--";

  // Emotion Engine Bars
  const e = scan.emotions;
  $("emotionBadge").textContent = e.label;
  $("emotionBadge").className = `badge ${e.tone === "pass" ? "badge-pass" : "badge-warn"}`;

  const setEmoBar = (barId, valId, pct, warnLow = false) => {
    $(valId).textContent = `${pct}%`;
    const b = $(barId);
    b.style.width = `${Math.max(4, pct)}%`;
    b.className = `bar-fill ${warnLow && pct < 55 ? "warn" : ""}`;
  };
  setEmoBar("ebWarmth", "evWarmth", e.warmthPct);
  setEmoBar("ebCalm", "evCalm", e.calmPct, true);
  setEmoBar("ebAlert", "evAlert", e.alertnessPct, true);
  setEmoBar("ebLip", "evLip", e.lipClarityPct);
}

function stopStudioCamera() {
  if (state.recording) stopStudioRecording();
  if (state.rafId) cancelAnimationFrame(state.rafId);
  if (state.dspTimer) clearInterval(state.dspTimer);
  if (state.stream) state.stream.getTracks().forEach((t) => t.stop());
  if (state.audioCtx) state.audioCtx.close().catch(() => {});
  state.rafId = null;
  state.dspTimer = null;
  state.stream = null;
  state.audioCtx = null;
  state.analyser = null;
  $("liveVideo").srcObject = null;
  $("meshCanvas").getContext("2d").clearRect(0, 0, $("meshCanvas").width, $("meshCanvas").height);
  $("camPlaceholder").classList.remove("hidden");
  $("toggleCamBtn").textContent = "Start Camera & Face Scan";
  $("recordBtn").disabled = true;
  $("noiseTestBtn").disabled = true;
  updateAiButtonState();
}

/* ==================== DIRECT IN-APP 1080p STUDIO RECORDER ==================== */
function pickBestMimeType() {
  const candidates = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  for (const m of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) return m;
  }
  return "";
}

function startRecordingWithOptionalCountdown() {
  if (!state.stream) return;
  if (state.recording) {
    stopStudioRecording();
    return;
  }

  $("takeReviewCard").classList.add("hidden");

  if ($("toggleCountdown").checked) {
    const ov = $("countdownOverlay");
    const num = $("countdownNum");
    ov.classList.remove("hidden");
    let count = 3;
    num.textContent = "3";
    const iv = setInterval(() => {
      count--;
      if (count > 0) {
        num.textContent = String(count);
      } else {
        clearInterval(iv);
        ov.classList.add("hidden");
        beginActualRecording();
      }
    }, 900);
  } else {
    beginActualRecording();
  }
}

function beginActualRecording() {
  if (!state.stream) return;
  const mime = pickBestMimeType();
  state.recMime = mime || "video/webm";
  state.recChunks = [];
  state.takeStats = {
    samples: 0,
    headroomPass: 0,
    posePass: 0,
    lightPass: 0,
    gazeSum: 0,
    gazeN: 0,
    clipEvents: 0,
    emotions: {},
  };

  try {
    const opts = {
      videoBitsPerSecond: 8_000_000, // 8 Mbps studio crispness for AI Avatar cloning
      audioBitsPerSecond: 192_000,   // 192 kbps crisp voice cloning audio
    };
    if (mime) opts.mimeType = mime;
    const rec = new MediaRecorder(state.stream, opts);
    state.recorder = rec;

    rec.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) state.recChunks.push(e.data);
    };
    rec.onstop = () => finalizeRecordedTake();
    rec.start(500);

    state.recording = true;
    state.recStartMs = Date.now();
    $("recordBtn").textContent = "⏹ Stop Recording";
    $("recordBtn").classList.add("active-rec");
    $("hudRecBadge").classList.remove("hidden");

    // Auto-start live speech tracking during recording!
    resetSpeech();
    startLiveSpeech();

    state.recTimer = setInterval(() => {
      const sec = (Date.now() - state.recStartMs) / 1000;
      $("recTimerHud").textContent = formatTimer(sec);
    }, 250);

    updateMasterStatus();
  } catch (err) {
    alert("MediaRecorder failed to start: " + err.message);
  }
}

function stopStudioRecording() {
  if (!state.recording) return;
  state.recording = false;
  if (state.recTimer) clearInterval(state.recTimer);
  state.recTimer = null;
  if (state.speechActive) stopLiveSpeech();
  if (state.recorder && state.recorder.state !== "inactive") {
    state.recorder.stop();
  }
  $("recordBtn").textContent = "● Record Master Video";
  $("recordBtn").classList.remove("active-rec");
  $("hudRecBadge").classList.add("hidden");
  updateMasterStatus();
}

function finalizeRecordedTake() {
  if (!state.recChunks.length) return;
  const blob = new Blob(state.recChunks, { type: state.recMime });
  if (state.lastBlobUrl) URL.revokeObjectURL(state.lastBlobUrl);
  const url = URL.createObjectURL(blob);
  state.lastBlobUrl = url;

  const durationSec = Math.max(1, Math.round((Date.now() - state.recStartMs) / 1000));
  const ext = state.recMime.includes("mp4") ? "mp4" : "webm";
  const repSlug = ($("repName").value.trim() || "TeamMember").replace(/[^a-zA-Z0-9_-]+/g, "_");
  const dateStr = new Date().toISOString().slice(0, 10);
  const fileName = `${repSlug}_${state.mode}_${dateStr}.${ext}`;

  $("playbackVideo").src = url;
  const dlBtn = $("downloadVideoBtn");
  dlBtn.href = url;
  dlBtn.download = fileName;

  const vid = $("liveVideo");
  const resText = `${vid.videoWidth || 1280}×${vid.videoHeight || 720}`;
  const mb = (blob.size / (1024 * 1024)).toFixed(1);
  $("takeMetaLine").textContent = `${fileName} · ${resText} · ${formatTimer(durationSec)} · ${mb} MB (Raw clean capture — zero HUD burned in)`;

  // Compute Avatar-Clone Readiness Report Card for the recorded take
  const ts = state.takeStats || { samples: 1, headroomPass: 1, posePass: 1, lightPass: 1, gazeSum: 85, gazeN: 1, clipEvents: 0, emotions: {} };
  const n = Math.max(1, ts.samples);
  const avgGaze = ts.gazeN ? Math.round(ts.gazeSum / ts.gazeN) : 85;
  const headroomPct = Math.round((ts.headroomPass / n) * 100);
  const posePct = Math.round((ts.posePass / n) * 100);
  const lightPct = Math.round((ts.lightPass / n) * 100);
  const topEmo = Object.entries(ts.emotions).sort((a, b) => b[1] - a[1])[0]?.[0] || "Calm & Natural";
  const clipOk = ts.clipEvents === 0;

  const ready = avgGaze >= 75 && headroomPct >= 75 && lightPct >= 70 && clipOk;
  const vb = $("takeVerdictBadge");
  vb.textContent = ready ? "STUDIO MASTER READY ✓" : "GOOD — CHECK TWEAKS";
  vb.className = `badge ${ready ? "badge-pass" : "badge-warn"}`;

  $("takeStatsGrid").innerHTML = `
    <div class="mini-stat ${avgGaze >= 75 ? "pass" : "warn"}"><span>Avg Lens Gaze</span><strong>${avgGaze}%</strong><small>Target ≥75%</small></div>
    <div class="mini-stat ${headroomPct >= 75 ? "pass" : "warn"}"><span>Headroom Lock</span><strong>${headroomPct}%</strong><small>Pose ${posePct}%</small></div>
    <div class="mini-stat ${lightPct >= 70 ? "pass" : "warn"}"><span>Lighting Even</span><strong>${lightPct}%</strong><small>${clipOk ? "Audio Clean ✓" : `${ts.clipEvents} clips!`}</small></div>
    <div class="mini-stat pass"><span>Dominant Mood</span><strong style="font-size:12.5px">${esc(topEmo)}</strong><small>${state.speechEval?.wpm || "--"} WPM · ${state.speechEval?.fillerTotal || 0} fillers</small></div>
  `;

  $("takeReviewCard").classList.remove("hidden");
  $("takeReviewCard").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ==================== QUIET ROOM NOISE TEST ==================== */
function runNoiseFloorTest() {
  if (!state.analyser || state.noiseTestRunning) return;
  state.noiseTestRunning = true;
  const btn = $("noiseTestBtn");
  const out = $("noiseTestResult");
  btn.disabled = true;
  out.textContent = "Stay completely silent for 3 seconds...";

  const buf = new Float32Array(state.analyser.fftSize);
  const samples = [];
  const iv = setInterval(() => {
    state.analyser.getFloatTimeDomainData(buf);
    let sq = 0;
    for (let i = 0; i < buf.length; i++) sq += buf[i] * buf[i];
    samples.push(20 * Math.log10(Math.sqrt(sq / buf.length + 1e-12) + 1e-12));
  }, 100);

  setTimeout(() => {
    clearInterval(iv);
    state.noiseTestRunning = false;
    btn.disabled = false;
    const avgDb = samples.reduce((s, v) => s + v, 0) / Math.max(1, samples.length);
    state.noiseFloorDb = +avgDb.toFixed(1);
    if (avgDb <= -44) out.innerHTML = `<span class="badge badge-pass">Studio Quiet ✓ (${avgDb.toFixed(1)} dB)</span> Clean for AI voice cloning.`;
    else if (avgDb <= -35) out.innerHTML = `<span class="badge badge-warn">Moderate Room Hum (${avgDb.toFixed(1)} dB)</span> Move mic closer or mute AC/fan.`;
    else out.innerHTML = `<span class="badge badge-fail">Noisy Room (${avgDb.toFixed(1)} dB)</span> Close doors/windows & switch to external mic.`;
  }, 3000);
}

/* ==================== OPTIONAL 1-CLICK GEMINI FRAME AUDIT ==================== */
function updateAiButtonState() {
  const key = $("geminiKey").value.trim();
  $("aiBadge").textContent = key ? "Ready" : "Optional";
  $("aiBadge").className = `badge ${key ? "badge-pass" : "badge-muted"}`;
  $("aiSnapBtn").disabled = !(key && state.stream);
}

async function runAiLiveSnapshot() {
  const key = $("geminiKey").value.trim();
  const vid = $("liveVideo");
  if (!key || !state.stream || vid.readyState < 2) return;
  const btn = $("aiSnapBtn");
  const box = $("aiSnapResult");
  btn.disabled = true;
  btn.textContent = "Inspecting...";
  box.classList.remove("hidden");
  box.innerHTML = "<span class='hint'>Checking headroom, background tidiness, lighting &amp; wardrobe for AI Avatar cloning...</span>";

  try {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = Math.round((640 * (vid.videoHeight || 720)) / Math.max(1, vid.videoWidth || 1280));
    c.getContext("2d").drawImage(vid, 0, 0, c.width, c.height);
    const b64 = c.toDataURL("image/jpeg", 0.85).split(",")[1];

    const prompt = `You are an AI Avatar Studio Director inspecting a live webcam frame before recording a 1080p master video to clone an AI Avatar. Return ONLY valid JSON:
{
  "headroom_framing": {"status": "pass|warn|fail", "note": "Full head/hair + shoulders cleanly framed?"},
  "lighting": {"status": "pass|warn|fail", "note": "Even front lighting vs side shadows or glare?"},
  "background": {"status": "pass|warn|fail", "note": "Clean professional room vs clutter/bed/distractions?"},
  "wardrobe": {"status": "pass|warn|fail", "note": "Clean solid attire (no distracting busy stripes/moiré)?"},
  "quick_fix": "Single best 1-sentence tweak before hitting Record."
}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: "image/jpeg", data: b64 } }] }],
          generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    let raw = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
    if (raw.startsWith("```")) raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(raw);

    box.innerHTML = ["headroom_framing", "lighting", "background", "wardrobe"]
      .map((k) => {
        const it = parsed[k] || { status: "warn", note: "" };
        const cls = it.status === "pass" ? "badge-pass" : it.status === "warn" ? "badge-warn" : "badge-fail";
        return `<div><span class="badge ${cls}">${esc(it.status.toUpperCase())}</span> <strong>${esc(k.replace("_", " "))}:</strong> ${esc(it.note)}</div>`;
      })
      .join("") + `<div class="mt-10"><strong>Top Tweak:</strong> ${esc(parsed.quick_fix || "Looks great!")}</div>`;
  } catch (err) {
    box.innerHTML = `<span class="badge badge-fail">Error</span> ${esc(err.message)}`;
  } finally {
    btn.disabled = false;
    btn.textContent = "Inspect Frame";
  }
}

/* ==================== LIVE SPEECH CHECKER ==================== */
function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function setGateRow(id, gate) {
  const el = $(id);
  const st = gate.status;
  el.className = `gate-row ${st === "idle" ? "" : st}`;
  const badge = el.querySelector(".badge");
  badge.className = `badge ${st === "pass" ? "badge-pass" : st === "warn" ? "badge-warn" : st === "fail" ? "badge-fail" : "badge-muted"}`;
  badge.textContent = st === "idle" ? "WAIT" : st.toUpperCase();
  el.querySelector(".gate-detail").textContent = gate.detail;
}

function refreshSpeechUI() {
  const text = $("liveTranscriptBox").value;
  const elapsed = state.speechActive && state.speechStartMs
    ? (Date.now() - state.speechStartMs) / 1000
    : Math.max(0, (text.split(/\s+/).filter(Boolean).length / 145) * 60);

  const ev = evaluateLiveSpeech(text, elapsed, state.mode, $("prospectName").value, $("prospectCompany").value);
  state.speechEval = ev;

  $("wordCountBadge").textContent = `${ev.wordCount} words`;
  $("kpiWpm").textContent = ev.wpm ? `${ev.wpm} WPM` : "-- WPM";
  $("kpiWpmBox").className = `mini-stat ${!ev.wpm ? "" : ev.wpm > 185 ? "fail" : ev.wpm < 110 ? "warn" : "pass"}`;
  $("kpiFillers").textContent = String(ev.fillerTotal);
  $("kpiFillerBox").className = `mini-stat ${ev.wordCount < 4 ? "" : ev.fillerTotal === 0 ? "pass" : ev.fillerTotal <= 2 ? "warn" : "fail"}`;
  $("kpiYou").textContent = ev.youPct !== null ? `${ev.youPct}%` : "--%";
  $("kpiYouBox").className = `mini-stat ${ev.youPct === null ? "" : ev.youPct >= 40 ? "pass" : "warn"}`;

  setGateRow("gateHook", ev.gates.hook);
  setGateRow("gateFillers", ev.gates.fillers);
  setGateRow("gateOutcome", ev.gates.outcome);
  setGateRow("gateCta", ev.gates.cta);

  const tags = [];
  ev.weakOpeners.forEach((w) => tags.push(`<span class="badge badge-fail">Weak Opener: "${esc(w.phrase)}"</span>`));
  ev.needyClosers.forEach((n) => tags.push(`<span class="badge badge-fail">Needy Close: "${esc(n.phrase)}"</span>`));
  ev.jargonHits.forEach((j) => tags.push(`<span class="badge badge-fail">Jargon: "${esc(j.phrase)}"</span>`));
  ev.fillers.forEach((f) => tags.push(`<span class="badge badge-warn">Filler: "${esc(f.phrase)}" ×${f.count}</span>`));
  $("liveFlagCloud").innerHTML = tags.join("");
}

function startLiveSpeech() {
  if (state.speechActive) return;
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    $("speechSupportNote").textContent = "Live voice transcription works best in Chrome/Edge.";
    return;
  }
  const rec = new SpeechRec();
  rec.continuous = true;
  rec.interimResults = true;
  rec.lang = "en-US";

  state.finalTranscript = $("liveTranscriptBox").value.trim() ? $("liveTranscriptBox").value.trim() + " " : "";
  state.speechActive = true;
  state.speechStartMs = Date.now();
  state.recognition = rec;

  $("toggleSpeechBtn").textContent = "⏹ Stop Speech";
  $("speechSupportNote").textContent = "Listening live...";

  rec.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const piece = event.results[i][0].transcript;
      if (event.results[i].isFinal) state.finalTranscript += piece + " ";
      else interim += piece;
    }
    $("liveTranscriptBox").value = (state.finalTranscript + interim).trim();
    refreshSpeechUI();
  };
  rec.onend = () => { if (state.speechActive) { try { rec.start(); } catch {} } };
  rec.start();

  state.speechTimer = setInterval(() => {
    const sec = (Date.now() - state.speechStartMs) / 1000;
    const m = MODES[state.mode];
    const tp = $("liveTimer");
    tp.textContent = formatTimer(sec);
    if (sec > m.hardMax) { tp.className = "timer-pill fail"; $("kpiTimeHint").textContent = "Over cap!"; }
    else if (sec >= m.idealMin && sec <= m.idealMax) { tp.className = "timer-pill pass"; $("kpiTimeHint").textContent = "Sweet spot ✓"; }
    else { tp.className = "timer-pill"; $("kpiTimeHint").textContent = `Goal ${m.targetLabel}`; }
    refreshSpeechUI();
  }, 500);
}

function stopLiveSpeech() {
  state.speechActive = false;
  if (state.speechTimer) clearInterval(state.speechTimer);
  if (state.recognition) { try { state.recognition.stop(); } catch {} }
  state.speechTimer = null;
  state.recognition = null;
  $("toggleSpeechBtn").textContent = "🎙️ Test Speech Only";
  $("speechSupportNote").textContent = "";
  refreshSpeechUI();
}

function resetSpeech() {
  if (state.speechActive) stopLiveSpeech();
  state.finalTranscript = "";
  $("liveTranscriptBox").value = "";
  $("liveTimer").textContent = "00:00";
  $("liveTimer").className = "timer-pill";
  $("kpiTimeHint").textContent = "Ready";
  refreshSpeechUI();
}

/* ==================== CHECKLIST, TRANSCRIPT DOWNLOAD & SLACK ==================== */
function initChecklist() {
  const boxes = document.querySelectorAll("#preflightChecklist input[type='checkbox']");
  state.checklistTotal = boxes.length;
  const sync = () => {
    state.checklistDone = Array.from(boxes).filter((b) => b.checked).length;
    $("chkBadge").textContent = `${state.checklistDone} / ${state.checklistTotal} Ready`;
    $("chkBadge").className = `badge ${state.checklistDone === state.checklistTotal ? "badge-pass" : "badge-muted"}`;
  };
  boxes.forEach((b) => b.addEventListener("change", sync));
}

function downloadTranscriptTxt() {
  const txt = $("liveTranscriptBox").value.trim() || "(No spoken transcript captured)";
  const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const repSlug = ($("repName").value.trim() || "TeamMember").replace(/[^a-zA-Z0-9_-]+/g, "_");
  a.href = url;
  a.download = `${repSlug}_transcript_${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function copySlackCheckIn() {
  const rep = $("repName").value.trim() || "Rep";
  const m = MODES[state.mode];
  const sym = (st) => (st === "pass" ? "✅" : st === "warn" ? "🟡" : st === "fail" ? "🔴" : "⚪");
  const lines = [
    `*AI Avatar / Loom Live Studio Check — ${rep}* (\`${m.label}\`)`,
    `*Status:* ${$("masterStatusText").textContent}`,
    `• Framing & Face Scan: ${sym(state.sensors.headroom)} Headroom | ${sym(state.sensors.gaze)} Gaze (${$("vGaze").textContent}) | ${sym(state.sensors.pose)} 3D Pose | Emotion: ${$("emotionBadge").textContent}`,
    `• Lighting & Audio: ${sym(state.sensors.light)} Light (${$("vLight").textContent}) | ${sym(state.sensors.backlight)} BG | ${sym(state.sensors.audio)} Mic (${$("vAudio").textContent})`,
    `• Checklist: ${state.checklistDone}/${state.checklistTotal} · Edge Light: ${$("edgeLightToggle").checked ? "ON" : "OFF"}`,
  ];
  navigator.clipboard?.writeText(lines.join("\n")).then(() => {
    $("copyReadyBtn").textContent = "Copied ✓";
    setTimeout(() => ($("copyReadyBtn").textContent = "Copy Slack Check-In"), 1800);
  }).catch(() => alert(lines.join("\n")));
}

/* ==================== BOOT ==================== */
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    initEdgeLight();
    initChecklist();

    document.querySelectorAll(".mode-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".mode-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderMode(btn.dataset.mode);
      });
    });
    renderMode("avatar_master");

    const savedKey = localStorage.getItem("loom_live_gemini_key") || "";
    if (savedKey) $("geminiKey").value = savedKey;
    updateAiButtonState();
    $("geminiKey").addEventListener("input", () => {
      localStorage.setItem("loom_live_gemini_key", $("geminiKey").value.trim());
      updateAiButtonState();
    });

    $("toggleGuides").addEventListener("change", () => {
      const show = $("toggleGuides").checked;
      document.querySelector(".headroom-ceiling").classList.toggle("hidden", !show);
      document.querySelector(".eye-zone-band").classList.toggle("hidden", !show);
      document.querySelector(".bust-guide").classList.toggle("hidden", !show);
    });

    $("toggleCamBtn").addEventListener("click", () => (state.stream ? stopStudioCamera() : startStudioCamera()));
    $("recordBtn").addEventListener("click", startRecordingWithOptionalCountdown);
    $("camSelect").addEventListener("change", () => { if (state.stream) startStudioCamera(); });
    $("micSelect").addEventListener("change", () => { checkMicLabel(); if (state.stream) startStudioCamera(); });
    $("toggleStudioAudio").addEventListener("change", () => { if (state.stream && !state.recording) startStudioCamera(); });

    $("noiseTestBtn").addEventListener("click", runNoiseFloorTest);
    $("aiSnapBtn").addEventListener("click", runAiLiveSnapshot);
    $("toggleSpeechBtn").addEventListener("click", () => (state.speechActive ? stopLiveSpeech() : startLiveSpeech()));
    $("resetSpeechBtn").addEventListener("click", resetSpeech);
    $("liveTranscriptBox").addEventListener("input", refreshSpeechUI);
    $("prospectName").addEventListener("input", refreshSpeechUI);
    $("prospectCompany").addEventListener("input", refreshSpeechUI);
    $("copyReadyBtn").addEventListener("click", copySlackCheckIn);
    $("downloadTranscriptBtn").addEventListener("click", downloadTranscriptTxt);
    $("newTakeBtn").addEventListener("click", () => {
      $("takeReviewCard").classList.add("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}
