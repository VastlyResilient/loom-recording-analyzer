/*
 * Live Loom Readiness Studio — 100% Real-Time Browser Check
 * Zero file uploads, zero backend, runs directly on GitHub Pages over HTTPS.
 *
 * Real-time checks from all 4 YouTube experts + external benchmarks:
 * - Camera & Visual CV: Eye-level guide, front lighting, backlight silhouette trap,
 *   background clutter (cognitive load), lens focus sharpness, posture/bobblehead stability
 * - Audio DSP: External mic detection, loudness/clipping, 3-sec quiet-room noise floor,
 *   Yale spectral warmth vs tinny laptop mic
 * - Live Speech & Script: Browser Web Speech API real-time WPM, filler words,
 *   5-second pattern interrupt, prospect name/company check, You-vs-I ratio,
 *   plain outcomes vs jargon, high-status CTA vs needy closer, and mode timer
 * - Optional 1-Click Live AI Snapshot Check (Gemini 2.5 Flash) for eye-level, messy room, dress code
 */

export const MODES = {
  cold_audit: {
    id: "cold_audit",
    label: "Mode 1: Cold / Email #2 Audit",
    idealMin: 45,
    idealMax: 95,
    hardMax: 120,
    targetLabel: "60–90s",
    hudTip: "Mode 1: Record Screen (Prospect Site) + Bottom-Left Bubble in Loom",
    blueprintTitle: "Mode 1 Glanceable Cue Card (60–90s · Calm Peer)",
    bullets: [
      ["0:00–0:08 · Pattern Interrupt Hook (Look at Lens)", "Say their first name + company + 1 visible gap on their site. Skip 'hope your week is great' & self-intros."],
      ["0:08–0:40 · Show the Opportunity Visually", "Scroll to the exact gap on their site. Show what it costs them in plain English (zero tech jargon)."],
      ["0:40–0:65 · Quick Proof + Why Them", "Mention 1 concrete client outcome (booked calls/jobs) + 1 genuine reason you picked them (reputation/reviews)."],
      ["0:65–0:85 · Soft Peer CTA (Back to Lens)", "'Reply yes and I'll send the 1-page breakdown, or grab 10 min using the button below.'"],
    ],
    donts: "No 'Hope your week is great' · No 'I'm the founder of...' · No loud sales-ad hype · No 'Hopefully I hear back' · Never drop a Loom link in Cold Email #1.",
  },
  warm_intro: {
    id: "warm_intro",
    label: "Mode 2: Warm Intro / 1-Yard-Line",
    idealMin: 45,
    idealMax: 95,
    hardMax: 120,
    targetLabel: "45–90s",
    hudTip: "Mode 2: Record Full Camera-Only (Desktop or Mobile Loom App)",
    blueprintTitle: "Mode 2 Glanceable Cue Card (45–90s · Upbeat High-Status)",
    bullets: [
      ["0:00–0:05 · Warm Smile + Lens Eye Contact", "'Hey [Name], [Your Name] here — quick face to the name on [their exact question/goal].'"],
      ["0:05–0:30 · High-Level Credibility Proof", "1 crisp proof metric (years, clients helped, concrete revenue/calls) — zero life story."],
      ["0:30–0:65 · Why THIS Company (3-Tier Fit)", "Connect via direct experience, client story, or specific research — never hollow ego flattery."],
      ["0:65–0:80 · High-Status Expectation CTA", "'Thanks for watching [Name]. I'm open [Days/Times] — looking forward to working together!'"],
    ],
    donts: "No screen share · Never recycle a Loom link with '57 views' · No needy 'sorry to take your time' · Match attire to their industry vibe.",
  },
  async_closer: {
    id: "async_closer",
    label: "Mode 3: Async Closer / Deep Dive",
    idealMin: 150,
    idealMax: 330,
    hardMax: 390,
    targetLabel: "3–5 min",
    hudTip: "Mode 3: Record Screen (Proof/Demo) + Bubble + Drawing Tool",
    blueprintTitle: "Mode 3 Glanceable Cue Card (3–5 min · Transparent Advisor)",
    bullets: [
      ["0:00–0:30 · Confirm Their Goal", "Recap what they raised their hand for in their exact words — zero pressure."],
      ["0:30–2:30 · Demonstrate the AFTER Outcome", "Show/play real proof (sample call, live dashboard, before/after). Neutralize 'tried something similar before'."],
      ["2:30–3:30 · Contextualize the Price", "State exact price right beside the tangible deliverable ($X/mo → Y booked calls) so value dwarfs price."],
      ["3:30–4:30 · Literal Buying Steps + Questions", "'Click the button below, fill out the form, we launch [Day]. Reply with any city/situation question.'"],
    ],
    donts: "Never hide the price · Never assume they know how to buy · Never pitch technical mechanics (PPC/SEO jargon) instead of the end result.",
  },
};

const FILLER_WORDS = ["um", "uh", "umm", "uhh", "erm", "like", "you know", "basically", "actually", "literally", "sort of", "kind of", "i mean"];
const WEAK_OPENERS = ["hope you're having a great", "hope you are having a great", "hope your week is going", "hope you're doing well today", "sorry to bother you", "sorry to interrupt", "just reaching out to see", "just wanted to touch base", "my name is", "i am the founder", "i'm the founder", "i'm the ceo", "i saw you were"];
const NEEDY_CLOSERS = ["hopefully i hear back", "hope to hear back", "sorry to bother", "sorry for taking your time", "sorry to waste your time", "if you ever have a chance", "if you're not too busy", "no worries if not", "just let me know maybe", "hopefully we can"];
const CTA_SIGNALS = ["reply yes", "shoot me a quick reply", "click the button", "button below", "link below", "looking forward to", "can't wait to", "available", "grab 10 minutes", "grab a quick", "get started", "fill out the form", "let me know what you think", "mind if i send", "drop a reply", "text me back"];
const AGENCY_JARGON = ["synergy", "deliverables", "retainer", "backlinks", "domain authority", "click-through rate", "ctr", "cpc", "roas", "cpm", "algorithm", "omnichannel", "top of funnel", "kpi alignment", "cro", "tech stack", "pixel", "retargeting", "schema markup"];
const OUTCOME_WORDS = ["calls", "booked", "clients", "customers", "jobs", "revenue", "sales", "appointments", "leads", "pipeline", "save", "hours", "profit", "results", "show up", "ranking", "phone ringing", "inquiries", "estimates", "quotes"];
const PRICE_SIGNALS = ["$", "dollars", "a month", "per month", "investment", "price", "cost", "grand", "budget"];

const $ = (id) => document.getElementById(id);

const state = {
  mode: "cold_audit",
  stream: null,
  audioCtx: null,
  analyser: null,
  camTimer: null,
  prevSmallGray: null,
  noiseFloorDb: null,
  noiseTestRunning: false,
  // Live sensor statuses: "idle" | "pass" | "warn" | "fail"
  sensors: {
    light: "idle",
    backlight: "idle",
    bg: "idle",
    sharp: "idle",
    posture: "idle",
    audio: "idle",
  },
  // Live speech check state
  recognition: null,
  speechActive: false,
  speechStartMs: 0,
  speechTimer: null,
  finalTranscript: "",
  interimTranscript: "",
  speechEval: null,
  checklistDone: 0,
  checklistTotal: 8,
};

function esc(str) {
  return String(str ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function findPhrases(textLower, phrases) {
  const found = [];
  for (const p of phrases) {
    if (p === "$") {
      const m = textLower.match(/\$\d/g);
      if (m) found.push({ phrase: "$ (price)", count: m.length });
      continue;
    }
    const escaped = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const m = textLower.match(new RegExp(`\\b${escaped}\\b`, "gi"));
    if (m) found.push({ phrase: p, count: m.length });
  }
  return found;
}

/* ==================== PURE EVALUATION FUNCTION (EXPORTED FOR TESTS) ==================== */
export function evaluateLiveSpeech(rawText, elapsedSec, modeId = "cold_audit", prospectName = "", prospectCompany = "") {
  const mode = MODES[modeId] || MODES.cold_audit;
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
  const priceHits = findPhrases(lower, PRICE_SIGNALS);

  const pName = (prospectName || "").trim().toLowerCase();
  const pComp = (prospectCompany || "").trim().toLowerCase();
  const nameHit = Boolean(pName && lower.includes(pName));
  const nameInOpen = Boolean(pName && opening.includes(pName));
  const compHit = Boolean(pComp && lower.includes(pComp));

  const youCount = (lower.match(/\b(you|your|you're|yours|guys)\b/g) || []).length;
  const selfCount = (lower.match(/\b(i|i'm|i've|my|me|we|we're|we've|our)\b/g) || []).length;
  const youPct = youCount + selfCount > 0 ? Math.round((youCount / (youCount + selfCount)) * 100) : null;

  // Compute 6 live gate statuses
  const gates = {
    hook: { status: "idle", detail: "Start speaking — say prospect's name & skip generic pleasantries." },
    personal: { status: "idle", detail: "Mention prospect name & company early so it never feels generic." },
    fillers: { status: "idle", detail: "Tracking 'um', 'uh', 'like', 'you know', 'basically'..." },
    outcome: { status: "idle", detail: "State tangible AFTER results (calls, booked jobs, revenue) in plain English." },
    you: { status: "idle", detail: "Talk about their opportunity, not your resume." },
    cta: { status: "idle", detail: "End confident ('Reply yes' / 'Click button below' / 'Looking forward to...')." },
  };

  if (wordCount >= 4) {
    // 1. Hook
    if (weakOpeners.length) {
      gates.hook = { status: "fail", detail: `Cut weak opener (${weakOpeners.map((w) => `"${w.phrase}"`).join(", ")}) — jump straight to their name & site!` };
    } else {
      gates.hook = { status: "pass", detail: "Zero generic pleasantries or self-intro fluff in your opening!" };
    }

    // 2. Personalization
    if (pName || pComp) {
      if ((!pName || nameInOpen) && (!pComp || compHit)) {
        gates.personal = { status: "pass", detail: `Personalization locked! Mentioned ${[pName ? prospectName : "", pComp ? prospectCompany : ""].filter(Boolean).join(" & ")}.` };
      } else if (nameHit || compHit) {
        gates.personal = { status: "warn", detail: `Say ${[pName && !nameInOpen ? `'${prospectName}' in the first 5s` : "", pComp && !compHit ? `'${prospectCompany}'` : ""].filter(Boolean).join(" and ")}.` };
      } else {
        gates.personal = { status: "fail", detail: `Haven't heard ${[pName ? `'${prospectName}'` : "", pComp ? `'${prospectCompany}'` : ""].filter(Boolean).join(" or ")} yet.` };
      }
    } else {
      gates.personal = { status: "warn", detail: "Tip: Enter Prospect Name & Company above to auto-verify your personalization." };
    }

    // 3. Fillers
    if (fillerTotal === 0) {
      gates.fillers = { status: "pass", detail: "0 filler words so far — super clean delivery!" };
    } else if (fillerTotal <= 2) {
      gates.fillers = { status: "warn", detail: `${fillerTotal} filler(s): ${fillers.map((f) => `"${f.phrase}" ×${f.count}`).join(", ")}. Pause silently instead.` };
    } else {
      gates.fillers = { status: "fail", detail: `${fillerTotal} fillers (${fillers.slice(0, 4).map((f) => `"${f.phrase}" ×${f.count}`).join(", ")}). Slow down & enable Loom auto-remove.` };
    }

    // 4. Outcome vs Jargon
    const jTotal = jargonHits.reduce((s, x) => s + x.count, 0);
    const oTotal = outcomeHits.reduce((s, x) => s + x.count, 0);
    if (jTotal >= 2) {
      gates.outcome = { status: "fail", detail: `Drop agency jargon (${jargonHits.map((j) => `"${j.phrase}"`).join(", ")}) — speak plain Grade-5 results.` };
    } else if (oTotal >= 1 && (modeId !== "async_closer" || priceHits.length > 0)) {
      gates.outcome = { status: "pass", detail: `Strong outcome language (${outcomeHits.slice(0, 3).map((o) => o.phrase).join(", ")})${modeId === "async_closer" ? " + price context ✓" : ""}.` };
    } else if (modeId === "async_closer" && oTotal >= 1 && !priceHits.length) {
      gates.outcome = { status: "warn", detail: "Outcomes look good — remember Mode 3: state exact price right next to the outcome." };
    } else {
      gates.outcome = { status: "warn", detail: "Name a concrete AFTER outcome (booked calls, jobs, clients, revenue, time saved)." };
    }

    // 5. You vs I
    if (youPct === null) {
      gates.you = { status: "warn", detail: "Keep speaking to measure You-vs-I prospect focus." };
    } else if (youPct >= 40) {
      gates.you = { status: "pass", detail: `${youPct}% prospect-focused ('You/Your'=${youCount} vs 'I/We'=${selfCount}).` };
    } else {
      gates.you = { status: "fail", detail: `Too self-focused (${youPct}% 'You' — I/We=${selfCount}). Flip sentences onto THEM.` };
    }

    // 6. High-status CTA
    if (needyClosers.length) {
      gates.cta = { status: "fail", detail: `Needy close detected (${needyClosers.map((n) => `"${n.phrase}"`).join(", ")})! Close with calm expectation.` };
    } else if (ctaHits.length) {
      gates.cta = { status: "pass", detail: `High-status CTA locked (${ctaHits.slice(0, 2).map((c) => `"${c.phrase}"`).join(", ")}).` };
    } else if (wordCount >= 25) {
      gates.cta = { status: "warn", detail: "Ready for your CTA — finish with 'Reply yes...' or 'Click the button below, looking forward to connecting.'" };
    }
  }

  return {
    wordCount,
    wpm,
    fillerTotal,
    fillers,
    weakOpeners,
    needyClosers,
    jargonHits,
    outcomeHits,
    youPct,
    gates,
    mode,
  };
}

/* ==================== UI HELPERS ==================== */
function setSensor(cardId, valId, barId, hintId, status, valueText, pct, hintText, sensorKey) {
  state.sensors[sensorKey] = status;
  const card = $(cardId);
  card.className = `sensor-card ${status === "idle" ? "" : status}`;
  $(valId).textContent = valueText;
  const bar = $(barId);
  bar.style.width = `${Math.max(4, Math.min(100, pct))}%`;
  bar.className = `bar-fill ${status === "pass" ? "" : status}`;
  $(hintId).textContent = hintText;
}

function updateMasterStatus() {
  const pill = $("masterStatusPill");
  const txt = $("masterStatusText");
  const activeSensors = Object.values(state.sensors).filter((s) => s !== "idle");

  if (!activeSensors.length) {
    pill.className = "master-pill idle";
    txt.textContent = "Start Live Camera & Mic Check";
    return;
  }

  const speechGates = state.speechEval ? Object.values(state.speechEval.gates).map((g) => g.status).filter((s) => s !== "idle") : [];
  const all = [...activeSensors, ...speechGates];
  const fails = all.filter((s) => s === "fail").length;
  const warns = all.filter((s) => s === "warn").length;
  const chkReady = state.checklistDone === state.checklistTotal;

  if (fails > 0) {
    pill.className = "master-pill fail";
    txt.textContent = `FIX ${fails} RED ISSUE${fails > 1 ? "S" : ""} BEFORE RECORDING`;
  } else if (warns > 0 || !chkReady) {
    pill.className = "master-pill warn";
    const missingChk = state.checklistTotal - state.checklistDone;
    txt.textContent = warns > 0
      ? `ALMOST READY · ${warns} Warning${warns > 1 ? "s" : ""} · ${state.checklistDone}/${state.checklistTotal} Loom Boxes`
      : `ALMOST READY · Check remaining ${missingChk} Loom Box${missingChk > 1 ? "es" : ""}`;
  } else {
    pill.className = "master-pill pass";
    txt.textContent = "ALL SYSTEMS GO — HIT RECORD IN LOOM!";
  }
}

/* ==================== MODE SELECTOR ==================== */
function renderMode(modeId) {
  state.mode = modeId;
  const m = MODES[modeId] || MODES.cold_audit;
  $("hudModeTip").textContent = m.hudTip;
  $("kpiTarget").textContent = m.targetLabel;
  $("blueprintTitle").textContent = m.blueprintTitle;
  $("blueprintDonts").textContent = m.donts;
  $("blueprintList").innerHTML = m.bullets
    .map(([title, desc]) => `<li><strong>${esc(title)}</strong><span>${esc(desc)}</span></li>`)
    .join("");
  refreshSpeechUI();
}

function initModes() {
  document.querySelectorAll(".mode-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderMode(btn.dataset.mode);
    });
  });
  renderMode("cold_audit");
}

/* ==================== LIVE CAMERA, LIGHTING, BG, POSTURE & AUDIO DSP ==================== */
async function populateDevices() {
  try {
    const devs = await navigator.mediaDevices.enumerateDevices();
    const cams = devs.filter((d) => d.kind === "videoinput");
    const mics = devs.filter((d) => d.kind === "audioinput");

    const curCam = $("camSelect").value;
    const curMic = $("micSelect").value;

    $("camSelect").innerHTML = cams
      .map((c, i) => `<option value="${esc(c.deviceId)}">${esc(c.label || `Camera ${i + 1}`)}</option>`)
      .join("") || '<option value="">Default Camera</option>';
    $("micSelect").innerHTML = mics
      .map((m, i) => `<option value="${esc(m.deviceId)}">${esc(m.label || `Microphone ${i + 1}`)}</option>`)
      .join("") || '<option value="">Default Microphone</option>';

    if (curCam) $("camSelect").value = curCam;
    if (curMic) $("micSelect").value = curMic;
    checkMicLabel();
  } catch {}
}

function checkMicLabel() {
  const opt = $("micSelect").selectedOptions?.[0];
  const label = (opt?.textContent || "").toLowerCase();
  const badge = $("micTypeBadge");
  if (!label || label === "default microphone") {
    badge.textContent = "Check Input";
    badge.className = "badge badge-muted";
  } else if (label.includes("macbook") || label.includes("built-in") || label.includes("internal")) {
    badge.textContent = "Built-In Mic (Use External/AirPods!)";
    badge.className = "badge badge-warn";
  } else {
    badge.textContent = "External / Headset ✓";
    badge.className = "badge badge-pass";
  }
}

async function startLiveCamera() {
  stopLiveCamera();
  try {
    const camId = $("camSelect").value;
    const micId = $("micSelect").value;
    const constraints = {
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        ...(camId ? { deviceId: { exact: camId } } : {}),
      },
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        ...(micId ? { deviceId: { exact: micId } } : {}),
      },
    };
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    state.stream = stream;
    const vid = $("liveVideo");
    vid.srcObject = stream;
    $("camPlaceholder").classList.add("hidden");
    $("toggleCamBtn").textContent = "Stop Camera & Mic";
    $("toggleCamBtn").classList.add("recording");
    $("noiseTestBtn").disabled = false;
    updateAiButtonState();

    await populateDevices();
    // Reflect active tracks in selectors
    const vTrack = stream.getVideoTracks()[0];
    const aTrack = stream.getAudioTracks()[0];
    if (vTrack?.getSettings?.().deviceId) $("camSelect").value = vTrack.getSettings().deviceId;
    if (aTrack?.getSettings?.().deviceId) $("micSelect").value = aTrack.getSettings().deviceId;
    checkMicLabel();

    // Setup Web Audio Analyser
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
    const sr = ctx.sampleRate;
    const binHz = sr / analyser.fftSize;

    const canvas = $("liveCanvas");
    const c2d = canvas.getContext("2d", { willReadFrequently: true });
    canvas.width = 160;
    canvas.height = 90;

    const waveCanvas = $("waveCanvas");
    const wCtx = waveCanvas.getContext("2d");

    state.prevSmallGray = null;

    state.camTimer = setInterval(() => {
      // --- VIDEO SENSORS ---
      if (vid.readyState >= 2) {
        const vw = vid.videoWidth || 0;
        const vh = vid.videoHeight || 0;
        $("hudRes").textContent = `${vw}×${vh} ${vh >= 720 ? "HD ✓" : "Low Res"}`;

        c2d.drawImage(vid, 0, 0, 160, 90);
        const rgba = c2d.getImageData(0, 0, 160, 90).data;
        const gray = new Float32Array(160 * 90);

        let faceSum = 0, faceN = 0, bgSum = 0, bgN = 0;
        for (let y = 0; y < 90; y++) {
          for (let x = 0; x < 160; x++) {
            const idx = (y * 160 + x) * 4;
            const lum = 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
            gray[y * 160 + x] = lum;
            if (x >= 48 && x <= 112 && y >= 14 && y <= 66) { faceSum += lum; faceN++; }
            else { bgSum += lum; bgN++; }
          }
        }

        // Sharpness (Laplacian in face box) + Background Clutter (edges in outer border)
        let lapSum = 0, lapSq = 0, lapN = 0;
        let bgEdges = 0, bgEdgeN = 0;
        for (let y = 1; y < 89; y++) {
          for (let x = 1; x < 159; x++) {
            const c = gray[y * 160 + x];
            const l = gray[y * 160 + (x - 1)];
            const r = gray[y * 160 + (x + 1)];
            const u = gray[(y - 1) * 160 + x];
            const d = gray[(y + 1) * 160 + x];
            if (x >= 44 && x <= 116 && y >= 12 && y <= 70) {
              const lap = l + r + u + d - 4 * c;
              lapSum += lap; lapSq += lap * lap; lapN++;
            } else {
              bgEdgeN++;
              if (Math.abs(r - l) + Math.abs(d - u) > 36) bgEdges++;
            }
          }
        }

        const faceBright = faceSum / Math.max(1, faceN);
        const bgBright = bgSum / Math.max(1, bgN);
        const backlight = bgBright - faceBright;
        const lapMean = lapSum / Math.max(1, lapN);
        const sharpness = Math.max(0, lapSq / Math.max(1, lapN) - lapMean * lapMean);
        const bgClutter = bgEdges / Math.max(1, bgEdgeN);

        // Motion / Bobblehead in face box
        let motion = 0;
        if (state.prevSmallGray) {
          let mSum = 0, mN = 0;
          for (let y = 14; y <= 70; y++) {
            for (let x = 44; x <= 116; x++) {
              mSum += Math.abs(gray[y * 160 + x] - state.prevSmallGray[y * 160 + x]);
              mN++;
            }
          }
          motion = mSum / Math.max(1, mN);
        }
        state.prevSmallGray = gray;

        // 1. Lighting
        if (faceBright < 72) {
          setSensor("sLight", "vLight", "bLight", "hLight", "fail", `${Math.round(faceBright)} Too Dark`, (faceBright / 220) * 100, "Face a window or put a lamp behind your screen!", "light");
        } else if (faceBright > 215) {
          setSensor("sLight", "vLight", "bLight", "hLight", "warn", `${Math.round(faceBright)} Bright`, 95, "Slightly washed out — soften direct glare.", "light");
        } else {
          setSensor("sLight", "vLight", "bLight", "hLight", "pass", `${Math.round(faceBright)} Great ✓`, (faceBright / 220) * 100, "Even, clear front lighting on your face.", "light");
        }

        // 2. Backlight
        if (backlight > 42) {
          setSensor("sBacklight", "vBacklight", "bBacklight", "hBacklight", "fail", "Backlit!", 95, "Bright window/light behind you is darkening your face!", "backlight");
        } else if (backlight > 28) {
          setSensor("sBacklight", "vBacklight", "bBacklight", "hBacklight", "warn", "Slightly Backlit", 65, "Close blinds behind you or brighten front lamp.", "backlight");
        } else {
          setSensor("sBacklight", "vBacklight", "bBacklight", "hBacklight", "pass", "Clean ✓", 20, "No silhouette backlighting detected.", "backlight");
        }

        // 3. Background Clutter
        if (bgClutter > 0.24) {
          setSensor("sBg", "vBg", "bBg", "hBg", "fail", "Cluttered", Math.min(100, bgClutter * 300), "Busy background behind you — tidy shelves/room!", "bg");
        } else if (bgClutter > 0.16) {
          setSensor("sBg", "vBg", "bBg", "hBg", "warn", "Moderate", bgClutter * 300, "Slightly busy background — simplify behind you.", "bg");
        } else {
          setSensor("sBg", "vBg", "bBg", "hBg", "pass", "Tidy ✓", Math.max(18, bgClutter * 300), "Clean low-distraction background.", "bg");
        }

        // 4. Sharpness
        if (sharpness < 22 || vh < 720) {
          setSensor("sSharp", "vSharp", "bSharp", "hSharp", "warn", `${Math.round(sharpness)} Soft`, Math.min(100, sharpness * 2), "Wipe webcam lens or switch to 1080p/external cam.", "sharp");
        } else {
          setSensor("sSharp", "vSharp", "bSharp", "hSharp", "pass", `${Math.round(sharpness)} Crisp ✓`, Math.min(100, 45 + sharpness * 0.5), "Sharp lens focus.", "sharp");
        }

        // 5. Posture / Bobblehead
        if (motion > 13.5) {
          setSensor("sPosture", "vPosture", "bPosture", "hPosture", "warn", "High Motion", Math.min(100, motion * 5), "Avoid swaying / excess head-bobbing.", "posture");
        } else {
          setSensor("sPosture", "vPosture", "bPosture", "hPosture", "pass", "Steady ✓", Math.max(20, 100 - motion * 4), "Calm, authoritative posture.", "posture");
        }
      }

      // --- AUDIO SENSORS & LIVE WAVEFORM ---
      analyser.getFloatTimeDomainData(timeBuf);
      analyser.getByteFrequencyData(freqBuf);

      let sumSq = 0, peak = 0;
      for (let i = 0; i < timeBuf.length; i++) {
        const v = timeBuf[i];
        sumSq += v * v;
        if (Math.abs(v) > peak) peak = Math.abs(v);
      }
      const rms = Math.sqrt(sumSq / timeBuf.length + 1e-12);
      const db = 20 * Math.log10(rms + 1e-12);

      // Draw live waveform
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

      // Yale spectral warmth when speaking (db > -36)
      const pct = Math.max(5, Math.min(100, Math.round(((db + 58) / 52) * 100)));
      if (peak > 0.94) {
        setSensor("sAudio", "vAudio", "bAudio", "hAudio", "fail", "Clipping!", 100, "Mic is distorting — lower input gain slightly.", "audio");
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
          setSensor("sAudio", "vAudio", "bAudio", "hAudio", "warn", "Slightly Tinny", pct, "Move closer to external mic/AirPods for warmer tone.", "audio");
        } else {
          setSensor("sAudio", "vAudio", "bAudio", "hAudio", "pass", `${Math.round(db)} dB Warm ✓`, pct, "Clear, warm broadcast vocal presence!", "audio");
        }
      } else if (state.sensors.audio === "idle") {
        setSensor("sAudio", "vAudio", "bAudio", "hAudio", "warn", "Speak to Test", pct, "Say a sentence out loud to check mic warmth & level.", "audio");
      }

      updateMasterStatus();
    }, 180);
  } catch (err) {
    alert("Could not start webcam/mic. Please allow Camera & Microphone permission in your browser.\n" + err.message);
  }
}

function stopLiveCamera() {
  if (state.camTimer) clearInterval(state.camTimer);
  if (state.stream) state.stream.getTracks().forEach((t) => t.stop());
  if (state.audioCtx) state.audioCtx.close().catch(() => {});
  state.camTimer = null;
  state.stream = null;
  state.audioCtx = null;
  state.analyser = null;
  $("liveVideo").srcObject = null;
  $("camPlaceholder").classList.remove("hidden");
  $("toggleCamBtn").textContent = "Start Live Camera & Mic";
  $("toggleCamBtn").classList.remove("recording");
  $("noiseTestBtn").disabled = true;
  updateAiButtonState();
}

/* ==================== 3-SEC QUIET ROOM NOISE FLOOR TEST ==================== */
function runNoiseFloorTest() {
  if (!state.analyser || state.noiseTestRunning) return;
  state.noiseTestRunning = true;
  const btn = $("noiseTestBtn");
  const out = $("noiseTestResult");
  btn.disabled = true;
  out.textContent = "Measuring room silence... stay quiet (3s)...";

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
    if (avgDb <= -44) {
      out.innerHTML = `<span class="badge badge-pass">Quiet Room ✓ (${avgDb.toFixed(1)} dB)</span> Ready for studio-grade audio.`;
    } else if (avgDb <= -35) {
      out.innerHTML = `<span class="badge badge-warn">Moderate Room Hum (${avgDb.toFixed(1)} dB)</span> Turn ON Loom 'Noise filter'.`;
    } else {
      out.innerHTML = `<span class="badge badge-fail">Noisy Room (${avgDb.toFixed(1)} dB)</span> Close doors/AC & use AirPods/external mic + Loom Noise filter.`;
    }
  }, 3000);
}

/* ==================== OPTIONAL 1-CLICK LIVE AI FRAME SNAPSHOT ==================== */
function updateAiButtonState() {
  const key = $("geminiKey").value.trim();
  const badge = $("aiBadge");
  badge.textContent = key ? "Ready" : "Optional";
  badge.className = `badge ${key ? "badge-pass" : "badge-muted"}`;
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
  box.innerHTML = "<span class='hint'>Checking eye-level camera angle, background tidiness, lighting shadows &amp; dress code...</span>";

  try {
    const snap = document.createElement("canvas");
    snap.width = 640;
    snap.height = Math.round((640 * (vid.videoHeight || 720)) / Math.max(1, vid.videoWidth || 1280));
    snap.getContext("2d").drawImage(vid, 0, 0, snap.width, snap.height);
    const b64 = snap.toDataURL("image/jpeg", 0.85).split(",")[1];

    const prompt = `You are a live Loom Pre-Flight Video Coach checking a sales rep's webcam right before they hit Record (${MODES[state.mode].label}).
Inspect this single live webcam frame and return ONLY valid JSON:
{
  "camera_angle": {"status": "pass|warn|fail", "note": "Eye-level vs shooting up nose / looking down?"},
  "eye_contact": {"status": "pass|warn|fail", "note": "Eyes positioned in upper third and facing lens?"},
  "lighting": {"status": "pass|warn|fail", "note": "Even front lighting vs shadows or backlighting?"},
  "background": {"status": "pass|warn|fail", "note": "Tidy professional background vs unmade bed/laundry/clutter?"},
  "wardrobe": {"status": "pass|warn|fail", "note": "Clean & professional for B2B prospects?"},
  "quick_fix": "Single most helpful 1-sentence tweak before hitting record in Loom."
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

    const rows = ["camera_angle", "eye_contact", "lighting", "background", "wardrobe"]
      .map((k) => {
        const item = parsed[k] || { status: "warn", note: "" };
        const cls = item.status === "pass" ? "badge-pass" : item.status === "warn" ? "badge-warn" : "badge-fail";
        return `<div><span class="badge ${cls}">${esc(item.status.toUpperCase())}</span> <strong>${esc(k.replace("_", " "))}:</strong> ${esc(item.note)}</div>`;
      })
      .join("");
    box.innerHTML = `${rows}<div class="mt-10"><strong>Top Tweak:</strong> ${esc(parsed.quick_fix || "Looks solid!")}</div>`;
  } catch (err) {
    box.innerHTML = `<span class="badge badge-fail">Error</span> ${esc(err.message)}`;
  } finally {
    btn.disabled = false;
    btn.textContent = "Check My Live Frame";
  }
}

/* ==================== LIVE SPEECH & SCRIPT CHECKER (WEB SPEECH API) ==================== */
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
  const fullText = $("liveTranscriptBox").value;
  const elapsedSec = state.speechActive && state.speechStartMs ? (Date.now() - state.speechStartMs) / 1000 : Math.max(0, (fullText.split(/\s+/).filter(Boolean).length / 145) * 60);

  const ev = evaluateLiveSpeech(
    fullText,
    state.speechActive ? (Date.now() - state.speechStartMs) / 1000 : elapsedSec,
    state.mode,
    $("prospectName").value,
    $("prospectCompany").value
  );
  state.speechEval = ev;

  $("wordCountBadge").textContent = `${ev.wordCount} words`;
  $("kpiWpm").textContent = ev.wpm ? `${ev.wpm} WPM` : "-- WPM";
  $("kpiWpmBox").className = `mini-stat ${!ev.wpm ? "" : ev.wpm > 185 ? "fail" : ev.wpm < 110 ? "warn" : "pass"}`;

  $("kpiFillers").textContent = String(ev.fillerTotal);
  $("kpiFillerBox").className = `mini-stat ${ev.wordCount < 4 ? "" : ev.fillerTotal === 0 ? "pass" : ev.fillerTotal <= 2 ? "warn" : "fail"}`;

  $("kpiYou").textContent = ev.youPct !== null ? `${ev.youPct}%` : "--%";
  $("kpiYouBox").className = `mini-stat ${ev.youPct === null ? "" : ev.youPct >= 40 ? "pass" : "fail"}`;

  setGateRow("gateHook", ev.gates.hook);
  setGateRow("gatePersonal", ev.gates.personal);
  setGateRow("gateFillers", ev.gates.fillers);
  setGateRow("gateOutcome", ev.gates.outcome);
  setGateRow("gateYou", ev.gates.you);
  setGateRow("gateCta", ev.gates.cta);

  // Live flag chips
  const tags = [];
  ev.weakOpeners.forEach((w) => tags.push(`<span class="badge badge-fail">Weak Opener: "${esc(w.phrase)}"</span>`));
  ev.needyClosers.forEach((n) => tags.push(`<span class="badge badge-fail">Needy Close: "${esc(n.phrase)}"</span>`));
  ev.jargonHits.forEach((j) => tags.push(`<span class="badge badge-fail">Jargon: "${esc(j.phrase)}"</span>`));
  ev.fillers.forEach((f) => tags.push(`<span class="badge badge-warn">Filler: "${esc(f.phrase)}" ×${f.count}</span>`));
  ev.outcomeHits.forEach((o) => tags.push(`<span class="badge badge-pass">Outcome ✓ ${esc(o.phrase)}</span>`));
  $("liveFlagCloud").innerHTML = tags.join("");

  updateMasterStatus();
}

function toggleLiveSpeech() {
  if (state.speechActive) {
    stopLiveSpeech();
    return;
  }

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    $("speechSupportNote").textContent = "Live voice transcription requires Chrome or Edge (you can still type/paste below to check live).";
    return;
  }

  const rec = new SpeechRec();
  rec.continuous = true;
  rec.interimResults = true;
  rec.lang = "en-US";

  state.finalTranscript = $("liveTranscriptBox").value.trim() ? $("liveTranscriptBox").value.trim() + " " : "";
  state.interimTranscript = "";
  state.speechActive = true;
  state.speechStartMs = Date.now();
  state.recognition = rec;

  $("toggleSpeechBtn").textContent = "⏹ Stop Live Speech Check";
  $("toggleSpeechBtn").classList.add("recording");
  $("speechSupportNote").textContent = "Listening live... speak your pitch naturally!";

  rec.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const piece = event.results[i][0].transcript;
      if (event.results[i].isFinal) state.finalTranscript += piece + " ";
      else interim += piece;
    }
    state.interimTranscript = interim;
    $("liveTranscriptBox").value = (state.finalTranscript + state.interimTranscript).trim();
    refreshSpeechUI();
  };

  rec.onerror = (e) => {
    if (e.error !== "no-speech") {
      $("speechSupportNote").textContent = `Speech note: ${e.error}`;
    }
  };

  rec.onend = () => {
    if (state.speechActive) {
      try { rec.start(); } catch {}
    }
  };

  rec.start();

  state.speechTimer = setInterval(() => {
    const sec = (Date.now() - state.speechStartMs) / 1000;
    const m = MODES[state.mode];
    const tp = $("liveTimer");
    tp.textContent = formatTimer(sec);
    if (sec > m.hardMax) {
      tp.className = "timer-pill fail";
      $("kpiTimeHint").textContent = `Over ${m.hardMax}s cap! Wrap up!`;
    } else if (sec >= m.idealMin && sec <= m.idealMax) {
      tp.className = "timer-pill pass";
      $("kpiTimeHint").textContent = "In target sweet spot ✓";
    } else if (sec > m.idealMax) {
      tp.className = "timer-pill warn";
      $("kpiTimeHint").textContent = "Getting long — land CTA!";
    } else {
      tp.className = "timer-pill";
      $("kpiTimeHint").textContent = `Aim for ${m.targetLabel}`;
    }
    refreshSpeechUI();
  }, 500);
}

function stopLiveSpeech() {
  state.speechActive = false;
  if (state.speechTimer) clearInterval(state.speechTimer);
  if (state.recognition) {
    try { state.recognition.stop(); } catch {}
  }
  state.speechTimer = null;
  state.recognition = null;
  $("toggleSpeechBtn").textContent = "🎙️ Start Live Speech Check";
  $("toggleSpeechBtn").classList.remove("recording");
  $("speechSupportNote").textContent = "Stopped — review your green/red gates below.";
  refreshSpeechUI();
}

function resetSpeech() {
  if (state.speechActive) stopLiveSpeech();
  state.finalTranscript = "";
  state.interimTranscript = "";
  $("liveTranscriptBox").value = "";
  $("liveTimer").textContent = "00:00";
  $("liveTimer").className = "timer-pill";
  $("kpiTimeHint").textContent = "Ready";
  $("speechSupportNote").textContent = "";
  refreshSpeechUI();
}

/* ==================== CHECKLIST & SLACK CHECK-IN ==================== */
function initChecklist() {
  const boxes = document.querySelectorAll("#preflightChecklist input[type='checkbox']");
  state.checklistTotal = boxes.length;
  const sync = () => {
    state.checklistDone = Array.from(boxes).filter((b) => b.checked).length;
    const el = $("chkBadge");
    el.textContent = `${state.checklistDone} / ${state.checklistTotal} Checked`;
    el.className = `badge ${state.checklistDone === state.checklistTotal ? "badge-pass" : "badge-muted"}`;
    updateMasterStatus();
  };
  boxes.forEach((b) => b.addEventListener("change", sync));
}

function copySlackCheckIn() {
  const rep = $("repName").value.trim() || "Rep";
  const m = MODES[state.mode];
  const sym = (st) => (st === "pass" ? "✅" : st === "warn" ? "🟡" : st === "fail" ? "🔴" : "⚪");
  const lines = [
    `*Live Loom Pre-Flight Check — ${rep}* (\`${m.label}\`)`,
    `*Overall:* ${$("masterStatusText").textContent}`,
    `• Camera & Lighting: ${sym(state.sensors.light)} Light (${$("vLight").textContent}) | ${sym(state.sensors.backlight)} Backlight | ${sym(state.sensors.bg)} Background | ${sym(state.sensors.sharp)} Focus`,
    `• Audio & Posture: ${sym(state.sensors.audio)} Mic (${$("vAudio").textContent}) | ${sym(state.sensors.posture)} Posture`,
    `• Loom Settings Checked: ${state.checklistDone}/${state.checklistTotal}`,
  ];
  if (state.speechEval?.wordCount >= 4) {
    const e = state.speechEval;
    lines.push(`• Live Pitch Check: ${e.wpm || "--"} WPM | ${e.fillerTotal} Fillers | ${e.youPct ?? "--"}% "You" | Hook ${sym(e.gates.hook.status)} | Outcomes ${sym(e.gates.outcome.status)} | CTA ${sym(e.gates.cta.status)}`);
  }
  const text = lines.join("\n");
  navigator.clipboard?.writeText(text).then(() => {
    const btn = $("copyReadyBtn");
    btn.textContent = "Copied to Clipboard ✓";
    setTimeout(() => (btn.textContent = "Copy Slack Check-In"), 1800);
  }).catch(() => alert(text));
}

/* ==================== BOOT ==================== */
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    initModes();
    initChecklist();

    const savedKey = localStorage.getItem("loom_live_gemini_key") || "";
    if (savedKey) $("geminiKey").value = savedKey;
    updateAiButtonState();
    $("geminiKey").addEventListener("input", () => {
      localStorage.setItem("loom_live_gemini_key", $("geminiKey").value.trim());
      updateAiButtonState();
    });

    $("toggleCamBtn").addEventListener("click", () => (state.stream ? stopLiveCamera() : startLiveCamera()));
    $("camSelect").addEventListener("change", () => { if (state.stream) startLiveCamera(); });
    $("micSelect").addEventListener("change", () => { checkMicLabel(); if (state.stream) startLiveCamera(); });
    $("noiseTestBtn").addEventListener("click", runNoiseFloorTest);
    $("aiSnapBtn").addEventListener("click", runAiLiveSnapshot);

    $("toggleSpeechBtn").addEventListener("click", toggleLiveSpeech);
    $("resetSpeechBtn").addEventListener("click", resetSpeech);
    $("liveTranscriptBox").addEventListener("input", refreshSpeechUI);
    $("prospectName").addEventListener("input", refreshSpeechUI);
    $("prospectCompany").addEventListener("input", refreshSpeechUI);
    $("copyReadyBtn").addEventListener("click", copySlackCheckIn);

    if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
      $("speechSupportNote").textContent = "Use Chrome or Edge for live mic transcription (manual typing still works).";
    }
  });
}
