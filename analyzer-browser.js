/*
 * Loom Recording Analyzer — 100% Browser-Native Multimodal Engine
 * Runs completely client-side on GitHub Pages (zero backend, zero local commands).
 * Synthesizes all 4 YouTube Loom Mastery frameworks + external research:
 *   - Hoani Taylor (2026 Cold Loom Strategy)
 *   - Jackson Bardsley (High-Status Sales Looms)
 *   - Ravi Abuvala (12 8-Figure Loom Tips)
 *   - ItsKeaton / Frankie (5-Min Async Closer)
 *   - Vidyard, Yale Audio Study, Kahneman Pattern Interrupt, Sweller Cognitive Load
 */

export const MODES = {
  cold_audit: {
    id: "cold_audit",
    label: "Mode 1: Cold / Email #2 Audit",
    ideal_min_sec: 45,
    ideal_max_sec: 95,
    hard_max_sec: 120,
    expected_layout: "screen_plus_bubble",
    expected_tone: "Calm, low-key peer curiosity (never sales-ad hype)",
    description:
      "Screen-share of prospect's website + bottom-left camera bubble. 60–90s. Build trust + convey 1 clear opportunity + soft reply CTA.",
  },
  warm_intro: {
    id: "warm_intro",
    label: "Mode 2: Warm Intro / Trust / 1-Yard-Line",
    ideal_min_sec: 45,
    ideal_max_sec: 95,
    hard_max_sec: 120,
    expected_layout: "camera_only",
    expected_tone: "Warm, upbeat, confident high-status presence",
    description:
      "Direct-to-camera (desktop or mobile selfie). 45–90s. Fast 5s hook -> high-level metric proof -> why THIS company -> high-status expectation CTA.",
  },
  async_closer: {
    id: "async_closer",
    label: "Mode 3: Requested Deep Dive / Async Closer",
    ideal_min_sec: 150,
    ideal_max_sec: 330,
    hard_max_sec: 390,
    expected_layout: "screen_plus_bubble",
    expected_tone: "Clear, transparent, no-pressure advisor",
    description:
      "3–5 min breakdown after prospect raised their hand. Demonstrate the AFTER outcome visually/audibly -> contextualize price -> literal buying steps.",
  },
};

export const TEN_POINT_RUBRIC = [
  { id: "audio_clarity", number: 1, name: "Audio Clarity & Credibility", category: "Audio & Voice", source: "Yale Audio Study + Ravi Tip #7", criteria: "Crisp external mic, low room echo/noise, no clipping, filler words cleaned." },
  { id: "lighting_framing", number: 2, name: "Lighting, Camera & Background", category: "Visual & Setup", source: "Jackson + Loom Official", criteria: "Front-lit face (no backlight silhouette), eye-level lens, sharp focus, tidy real background, industry-matched attire." },
  { id: "thumbnail_layout", number: 3, name: "Thumbnail & Layout Match", category: "Visual & Setup", source: "Hoani + Jackson + Vidyard", criteria: "Mode-appropriate layout (prospect site + bubble for Cold/Closer; clean camera-only for Warm Intro) and inviting opening frame." },
  { id: "first_5_seconds", number: 4, name: "First 5-Second Pattern Interrupt", category: "Hook & Script", source: "Hoani + Jackson + Kahneman", criteria: "Prospect name/company + specific observation right away; zero generic 'hope your week is great' or self-centered intro." },
  { id: "eye_contact_energy", number: 5, name: "Eye Contact, Posture & Vocal Tone", category: "Delivery & Presence", source: "Hoani + Jackson + Social Neuroscience", criteria: "Direct lens gaze on hook & close, steady posture (no bobblehead), natural peer tone matching mode (not robotic/sales-ad hype)." },
  { id: "screen_hygiene", number: 6, name: "Screen Hygiene & Visual Guidance", category: "Visual & Setup", source: "Ravi Tips #2, #6, #8 + Sweller CLT", criteria: "Clean browser (no extra tabs/popups/clutter), intentional scrolling/annotations/click highlights, low cognitive load." },
  { id: "outcome_over_jargon", number: 7, name: "Outcome Proof Over Jargon", category: "Hook & Script", source: "Frankie + Hoani + Jackson", criteria: "Demonstrates the tangible AFTER result & specific relevance to THIS company in plain English; prospect-focused ('you' > 'I/we')." },
  { id: "length_pacing", number: 8, name: "Length Discipline & Pacing", category: "Delivery & Presence", source: "Vidyard + Hoani + Jackson + Frankie", criteria: "Hits exact mode duration target (60–90s Cold/Warm; 3–5m Closer), conversational WPM (130–165), zero dead air at start/end." },
  { id: "high_status_cta", number: 9, name: "High-Status, Low-Friction CTA", category: "Hook & Script", source: "Jackson + Hoani + Frankie", criteria: "Clear next step + confident expectation (zero needy 'hopefully I hear back'); exact buy/book instruction." },
  { id: "polish_hygiene", number: 10, name: "Polish, Trim & Deliverability Hygiene", category: "Audio & Voice", source: "Ravi Tips #1, #9, #11, #12", criteria: "Trimmed start/end dead air (<1.5s), low filler rate, no long mid-video stumbles, ready for custom title/CTA button/Email #2." },
];

const FILLER_WORDS = ["um", "uh", "umm", "uhh", "erm", "like", "you know", "basically", "actually", "literally", "sort of", "kind of", "i mean", "right so"];
const WEAK_OPENERS = ["hope you're having a great", "hope you are having a great", "hope your week is going", "hope you're doing well today", "sorry to bother you", "sorry to interrupt", "just reaching out to see", "just wanted to touch base", "my name is", "i am the founder", "i'm the founder", "i'm the ceo", "i am the ceo", "i saw you were", "we are a full service"];
const NEEDY_CLOSERS = ["hopefully i hear back", "hope to hear back", "sorry to bother", "sorry for taking your time", "sorry to waste your time", "if you ever have a chance", "if you're not too busy", "no worries if not", "just let me know maybe", "would love to pick your brain", "hopefully we can"];
const HIGH_STATUS_CTA_SIGNALS = ["reply yes", "shoot me a quick reply", "click the button", "button below", "link below", "looking forward to", "can't wait to", "available", "grab 10 minutes", "grab a quick", "here's how to get started", "here is how to get started", "fill out the form", "let me know what you think", "open to me sending", "mind if i send", "drop a reply", "text me back"];
const AGENCY_JARGON = ["synergy", "deliverables", "retainer", "backlinks", "domain authority", "click-through rate", "ctr", "cpc", "roas", "cpm", "algorithm", "omnichannel", "top of funnel", "bottom of funnel", "kpi alignment", "conversion rate optimization", "cro", "tech stack", "pixel", "retargeting", "schema markup", "canonical"];
const OUTCOME_WORDS = ["calls", "booked", "clients", "customers", "jobs", "revenue", "sales", "appointments", "leads", "pipeline", "save", "hours", "profit", "results", "show up", "ranking", "phone ringing", "inquiries", "estimates", "quotes"];
const PRICE_CONTEXT_SIGNALS = ["$", "dollars", "a month", "per month", "/mo", "investment", "price", "cost", "grand", "budget"];
const BUY_STEP_SIGNALS = ["click the", "button below", "fill out", "calendar below", "schedule", "get started", "next step", "form below", "reply"];

/* ==================== 1. PURE JS RADIX-2 FFT ==================== */
function fftMagnitude(realInput) {
  const n = realInput.length; // power of 2
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  // Hann window
  for (let i = 0; i < n; i++) {
    const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)));
    re[i] = realInput[i] * w;
  }
  // Bit reversal
  let j = 0;
  for (let i = 1; i < n; i++) {
    let bit = n >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) {
      const tr = re[i]; re[i] = re[j]; re[j] = tr;
      const ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1, wIm = 0;
      for (let k = 0; k < len / 2; k++) {
        const uRe = re[i + k], uIm = im[i + k];
        const vRe = re[i + k + len / 2] * wRe - im[i + k + len / 2] * wIm;
        const vIm = re[i + k + len / 2] * wIm + im[i + k + len / 2] * wRe;
        re[i + k] = uRe + vRe;
        im[i + k] = uIm + vIm;
        re[i + k + len / 2] = uRe - vRe;
        im[i + k + len / 2] = uIm - vIm;
        const nextWRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextWRe;
      }
    }
  }
  const half = n >> 1;
  const psd = new Float64Array(half);
  for (let i = 0; i < half; i++) {
    psd[i] = re[i] * re[i] + im[i] * im[i];
  }
  return psd;
}

function percentile(arr, p) {
  if (!arr.length) return 0;
  const sorted = Array.from(arr).sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * sorted.length)));
  return sorted[idx];
}

function mean(arr) {
  return arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : 0;
}

function stdDev(arr) {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return Math.sqrt(mean(arr.map((v) => (v - m) ** 2)));
}

/* ==================== 2. BROWSER AUDIO DSP ANALYZER ==================== */
function encodeDownsampledWavBase64(mono, origSr, maxSec = 240) {
  const targetSr = 8000;
  const maxOrigSamples = Math.min(mono.length, Math.floor(origSr * maxSec));
  const ratio = origSr / targetSr;
  const outLen = Math.floor(maxOrigSamples / ratio);
  const pcm = new Int16Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const s = Math.max(-1, Math.min(1, mono[Math.floor(i * ratio)] || 0));
    pcm[i] = s < 0 ? s * 32768 : s * 32767;
  }
  const buf = new ArrayBuffer(44 + pcm.byteLength);
  const view = new DataView(buf);
  const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + pcm.byteLength, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, targetSr, true);
  view.setUint32(28, targetSr * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, pcm.byteLength, true);
  new Uint8Array(buf, 44).set(new Uint8Array(pcm.buffer));

  // Convert ArrayBuffer to Base64 in chunks
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function analyzeAudioInBrowser(file, needWavForGemini = false) {
  try {
    const arrayBuf = await file.arrayBuffer();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    let audioBuf;
    try {
      audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
    } finally {
      ctx.close().catch(() => {});
    }

    const sr = audioBuf.sampleRate;
    const len = audioBuf.length;
    const duration = len / sr;
    if (duration < 0.5) {
      return { has_audio: false, score: 0, issues: ["Recording audio is shorter than 0.5 seconds."], wins: [], timeline: [] };
    }

    // Mixdown to mono
    const mono = new Float32Array(len);
    const chCount = audioBuf.numberOfChannels;
    for (let c = 0; c < chCount; c++) {
      const ch = audioBuf.getChannelData(c);
      for (let i = 0; i < len; i++) mono[i] += ch[i] / chCount;
    }

    // 50ms frames
    const frameLen = Math.max(1, Math.floor(sr * 0.05));
    const nFrames = Math.floor(len / frameLen);
    const frameDb = new Float32Array(nFrames);
    let sumSqAll = 0;
    let maxAbs = 0;
    let clipCount = 0;

    for (let i = 0; i < len; i++) {
      const v = mono[i];
      const av = Math.abs(v);
      sumSqAll += v * v;
      if (av > maxAbs) maxAbs = av;
      if (av >= 0.98) clipCount++;
    }

    for (let f = 0; f < nFrames; f++) {
      let sq = 0;
      const off = f * frameLen;
      for (let k = 0; k < frameLen; k++) {
        const v = mono[off + k];
        sq += v * v;
      }
      const rms = Math.sqrt(sq / frameLen + 1e-12);
      frameDb[f] = 20 * Math.log10(rms + 1e-12);
    }

    const rmsDb = 20 * Math.log10(Math.sqrt(sumSqAll / len + 1e-12) + 1e-12);
    const peakDb = 20 * Math.log10(maxAbs + 1e-12);
    const clippingRatio = clipCount / len;

    const noiseFloorDb = percentile(frameDb, 10);
    const speechLevelDb = percentile(frameDb, 85);
    const snrDb = Math.max(0, speechLevelDb - noiseFloorDb);

    const vadThreshDb = Math.max(noiseFloorDb + 8.0, speechLevelDb - 18.0, -48.0);
    const isSpeech = new Uint8Array(nFrames);
    const speechIndices = [];
    const speechDbVals = [];
    for (let f = 0; f < nFrames; f++) {
      if (frameDb[f] >= vadThreshDb) {
        isSpeech[f] = 1;
        speechIndices.push(f);
        speechDbVals.push(frameDb[f]);
      }
    }

    let startDeadAir = duration;
    let endDeadAir = duration;
    const midPauses = [];
    if (speechIndices.length > 0) {
      const firstS = speechIndices[0];
      const lastS = speechIndices[speechIndices.length - 1];
      startDeadAir = firstS * 0.05;
      endDeadAir = (nFrames - 1 - lastS) * 0.05;
      let inGap = false;
      let gapStart = 0;
      for (let f = firstS; f <= lastS; f++) {
        if (!isSpeech[f]) {
          if (!inGap) { inGap = true; gapStart = f; }
        } else if (inGap) {
          const gd = (f - gapStart) * 0.05;
          if (gd >= 2.2) {
            midPauses.push({ start: +(gapStart * 0.05).toFixed(1), end: +(f * 0.05).toFixed(1), duration: +gd.toFixed(1) });
          }
          inGap = false;
        }
      }
    }

    // Spectral check (Yale tinny-mic vs warm broadcast tone) via 1024-pt FFT on active speech frames
    const fftN = 1024;
    const avgPsd = new Float64Array(fftN >> 1);
    const step = Math.max(1, Math.floor(speechIndices.length / 28));
    let fftCount = 0;
    for (let s = 0; s < speechIndices.length && fftCount < 28; s += step) {
      const sampleStart = speechIndices[s] * frameLen;
      if (sampleStart + fftN <= len) {
        const psd = fftMagnitude(mono.subarray(sampleStart, sampleStart + fftN));
        for (let b = 0; b < avgPsd.length; b++) avgPsd[b] += psd[b];
        fftCount++;
      }
    }

    let totalPow = 1e-12;
    for (let b = 0; b < avgPsd.length; b++) totalPow += avgPsd[b];
    const binHz = sr / fftN;
    const bandRatio = (lo, hi) => {
      let sum = 0;
      const b0 = Math.max(1, Math.floor(lo / binHz));
      const b1 = Math.min(avgPsd.length - 1, Math.ceil(hi / binHz));
      for (let b = b0; b < b1; b++) sum += avgPsd[b];
      return sum / totalPow;
    };

    const subRumble = bandRatio(20, 85);
    const warmBody = bandRatio(85, 350);
    const midClarity = bandRatio(350, 2200);
    const presence = bandRatio(2200, 5500);
    const highHiss = bandRatio(5500, 8000);

    const vocalDynamicsStd = stdDev(speechDbVals.length ? speechDbVals : Array.from(frameDb));

    // Downsample waveform timeline to ~75 bars
    const bins = Math.min(80, Math.max(20, nFrames));
    const timeline = [];
    for (let b = 0; b < bins; b++) {
      const f0 = Math.floor((b * nFrames) / bins);
      const f1 = Math.max(f0 + 1, Math.floor(((b + 1) * nFrames) / bins));
      let dbSum = 0, spSum = 0;
      for (let f = f0; f < f1; f++) { dbSum += frameDb[f]; spSum += isSpeech[f]; }
      const mDb = dbSum / (f1 - f0);
      const lvl = Math.min(1, Math.max(0.04, (mDb + 55) / 50));
      timeline.push({ t: +(f0 * 0.05).toFixed(1), level: +lvl.toFixed(2), speech: spSum / (f1 - f0) >= 0.4 });
    }

    // Score & diagnostics
    let score = 100;
    const issues = [];
    const wins = [];

    if (speechLevelDb < -26) {
      score -= 18;
      issues.push(`Audio is too quiet (speech level ${speechLevelDb.toFixed(1)} dBFS). Move mic closer or raise input gain.`);
    } else if (speechLevelDb > -4 || clippingRatio > 0.005) {
      score -= 15;
      issues.push(`Audio is clipping/distorting (peak ${peakDb.toFixed(1)} dBFS). Lower mic gain slightly.`);
    } else {
      wins.push(`Healthy vocal loudness (${speechLevelDb.toFixed(1)} dBFS speech level, zero distortion).`);
    }

    if (snrDb < 14) {
      score -= 22;
      issues.push(`High background noise/hum (SNR ${snrDb.toFixed(1)} dB). Enable Loom 'Noise filter' and use an external mic or AirPods.`);
    } else if (snrDb < 20) {
      score -= 10;
      issues.push(`Moderate room noise detected (SNR ${snrDb.toFixed(1)} dB). Toggle Loom 'Noise filter' ON.`);
    } else {
      wins.push(`Clean noise floor (SNR ${snrDb.toFixed(1)} dB — low background distraction).`);
    }

    const tinnyFlag = (warmBody < 0.14 && midClarity + presence > 0.78) || highHiss > 0.12;
    const rumbleFlag = subRumble > 0.16;
    if (tinnyFlag) {
      score -= 14;
      issues.push("Voice sounds slightly thin/tinny (low vocal warmth). Move closer to an external mic — Yale research shows tinny audio reduces perceived credibility.");
    } else if (rumbleFlag) {
      score -= 8;
      issues.push("Low-frequency desk/AC rumble detected. Use a mic stand or Loom Noise Filter.");
    } else {
      wins.push("Balanced vocal tone (warm body + crisp speech clarity).");
    }

    if (startDeadAir > 1.8) {
      score -= 10;
      issues.push(`${startDeadAir.toFixed(1)}s of dead air at the start — trim the opening in Loom Split & Trim so frame 1 starts immediately.`);
    } else if (startDeadAir <= 1.2) {
      wins.push(`Crisp start (${startDeadAir.toFixed(1)}s lead-in — no awkward dead air).`);
    }

    if (endDeadAir > 2.0) {
      score -= 8;
      issues.push(`${endDeadAir.toFixed(1)}s of dead air at the end (reaching to stop Loom) — trim the tail cleanly.`);
    }

    if (midPauses.length > 0) {
      score -= Math.min(15, 5 * midPauses.length);
      const gapStr = midPauses.slice(0, 3).map((p) => `${p.start}s–${p.end}s (${p.duration}s)`).join(", ");
      issues.push(`${midPauses.length} awkward mid-video pause(s) >2.2s: ${gapStr}. Use Pause/Resume or Split & Trim.`);
    }

    if (vocalDynamicsStd < 3.2) {
      score -= 8;
      issues.push("Vocal volume is very flat/monotone — add natural emphasis on the key outcome.");
    } else if (vocalDynamicsStd > 11.5) {
      score -= 5;
      issues.push("Large volume swings (moving toward/away from mic). Stay at a steady distance.");
    } else {
      wins.push("Natural, engaging vocal dynamics.");
    }

    const wavBase64 = needWavForGemini ? encodeDownsampledWavBase64(mono, sr) : null;

    return {
      has_audio: true,
      duration_sec: +duration.toFixed(2),
      rms_db: +rmsDb.toFixed(1),
      speech_level_db: +speechLevelDb.toFixed(1),
      peak_db: +peakDb.toFixed(1),
      noise_floor_db: +noiseFloorDb.toFixed(1),
      snr_db: +snrDb.toFixed(1),
      clipping_ratio: +clippingRatio.toFixed(4),
      start_dead_air_sec: +startDeadAir.toFixed(2),
      end_dead_air_sec: +endDeadAir.toFixed(2),
      mid_pauses: midPauses,
      vocal_dynamics_std: +vocalDynamicsStd.toFixed(2),
      tinny_flag: tinnyFlag,
      timeline,
      score: Math.max(0, Math.min(100, Math.round(score))),
      issues,
      wins,
      _wavBase64: wavBase64,
    };
  } catch (err) {
    return {
      has_audio: false,
      score: 0,
      issues: [`Could not decode audio track in browser (${err.message}). Try MP4/WebM with standard AAC/Opus audio.`],
      wins: [],
      timeline: [],
    };
  }
}

/* ==================== 3. BROWSER CANVAS VIDEO ANALYZER ==================== */
function analyzePixelBuffer(rgba, w, h) {
  const gray = new Float32Array(w * h);
  let pureWhite = 0;

  // Skin-tone YCbCr check for bottom-left & bottom-right webcam bubble
  let blSkin = 0, blN = 0, brSkin = 0, brN = 0;
  const y65 = Math.floor(h * 0.65);
  const x28 = Math.floor(w * 0.28);
  const x72 = Math.floor(w * 0.72);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = rgba[idx], g = rgba[idx + 1], b = rgba[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      gray[y * w + x] = lum;
      if (lum >= 242) pureWhite++;

      if (y >= y65 && (x < x28 || x >= x72)) {
        const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
        const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const isSkin = cr >= 133 && cr <= 173 && cb >= 77 && cb <= 127;
        if (x < x28) { blN++; if (isSkin) blSkin++; }
        else { brN++; if (isSkin) brSkin++; }
      }
    }
  }

  // Flat pixel uniformity + Sobel edge density + Laplacian sharpness
  let flatCount = 0, flatTotal = 0;
  let edgeCount = 0, lapSum = 0, lapSqSum = 0, lapN = 0;

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const c = gray[y * w + x];
      const l = gray[y * w + (x - 1)];
      const r = gray[y * w + (x + 1)];
      const u = gray[(y - 1) * w + x];
      const d = gray[(y + 1) * w + x];

      if (Math.abs(c - r) <= 1.5) flatCount++;
      if (Math.abs(c - d) <= 1.5) flatCount++;
      flatTotal += 2;

      // Laplacian
      const lap = l + r + u + d - 4 * c;
      lapSum += lap;
      lapSqSum += lap * lap;
      lapN++;

      // Fast gradient for clutter
      const gx = r - l;
      const gy = d - u;
      if (Math.abs(gx) + Math.abs(gy) > 42) edgeCount++;
    }
  }

  const flatRatio = flatCount / Math.max(1, flatTotal);
  const pureWhiteRatio = pureWhite / (w * h);
  const blSkinRatio = blSkin / Math.max(1, blN);
  const brSkinRatio = brSkin / Math.max(1, brN);

  const isScreenShare = flatRatio > 0.56 || (pureWhiteRatio > 0.28 && flatRatio > 0.44);
  const hasCornerBubble = isScreenShare && Math.max(blSkinRatio, brSkinRatio) > 0.04;
  const layout = isScreenShare ? (hasCornerBubble ? "screen_plus_bubble" : "screen_only") : "camera_only";

  // Subject vs background brightness
  let subjSum = 0, subjN = 0, bgSum = 0, bgN = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const lum = gray[y * w + x];
      let isSubj = false;
      if (layout === "screen_plus_bubble") {
        isSubj = blSkinRatio >= brSkinRatio ? (y >= y65 && x < x28) : (y >= y65 && x >= x72);
      } else {
        isSubj = y >= h * 0.15 && y <= h * 0.72 && x >= w * 0.28 && x <= w * 0.72;
      }
      if (isSubj) { subjSum += lum; subjN++; }
      else { bgSum += lum; bgN++; }
    }
  }

  const subjectBrightness = subjSum / Math.max(1, subjN);
  const bgBrightness = bgSum / Math.max(1, bgN);
  const backlightDelta = bgBrightness - subjectBrightness;
  const lapMean = lapSum / Math.max(1, lapN);
  const sharpness = Math.max(0, lapSqSum / Math.max(1, lapN) - lapMean * lapMean);
  const edgeDensity = edgeCount / Math.max(1, lapN);

  return {
    layout,
    metrics: {
      subject_brightness: +subjectBrightness.toFixed(1),
      bg_brightness: +bgBrightness.toFixed(1),
      backlight_delta: +backlightDelta.toFixed(1),
      sharpness: +sharpness.toFixed(1),
      edge_density: +edgeDensity.toFixed(3),
    },
  };
}

function seekVideo(video, timeSec) {
  return new Promise((resolve) => {
    const onSeeked = () => {
      video.removeEventListener("seeked", onSeeked);
      resolve();
    };
    video.addEventListener("seeked", onSeeked);
    video.currentTime = Math.max(0, Math.min(timeSec, Math.max(0, video.duration - 0.1)));
    setTimeout(() => {
      video.removeEventListener("seeked", onSeeked);
      resolve();
    }, 1800);
  });
}

export async function analyzeVideoInBrowser(file, expectedLayout = "screen_plus_bubble") {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;

  try {
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("Browser could not decode this video format. Please use MP4 or WebM."));
      setTimeout(() => reject(new Error("Timed out loading video metadata.")), 15000);
    });

    const duration = video.duration || 1;
    const width = video.videoWidth || 0;
    const height = video.videoHeight || 0;
    const meta = {
      duration_sec: +duration.toFixed(2),
      width,
      height,
      fps: 30,
      has_video: width > 0 && height > 0,
      size_mb: +(file.size / (1024 * 1024)).toFixed(2),
    };

    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 640 / Math.max(1, width));
    const cw = Math.max(160, Math.round(width * scale));
    const ch = Math.max(90, Math.round(height * scale));
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    const timestamps = [
      ["Thumbnail (0.5s)", Math.min(0.5, duration * 0.05)],
      ["Opening Hook (5s)", Math.min(5.0, duration * 0.15)],
      ["Early Body (25%)", duration * 0.25],
      ["Midpoint (50%)", duration * 0.50],
      ["Late Body (75%)", duration * 0.75],
      ["Closing CTA", Math.max(0.5, duration - 2.0)],
    ];

    const keyframes = [];
    const frameMetrics = [];
    const layouts = [];

    for (const [label, ts] of timestamps) {
      await seekVideo(video, ts);
      ctx.drawImage(video, 0, 0, cw, ch);
      const imgData = ctx.getImageData(0, 0, cw, ch);
      const parsed = analyzePixelBuffer(imgData.data, cw, ch);
      layouts.push(parsed.layout);
      frameMetrics.push(parsed.metrics);

      const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
      keyframes.push({
        label,
        timestamp: +ts.toFixed(1),
        url: dataUrl,
        layout: parsed.layout,
        metrics: parsed.metrics,
      });
    }

    // Motion / bobblehead check across 8 quick samples
    const mCanvas = document.createElement("canvas");
    mCanvas.width = 120;
    mCanvas.height = 68;
    const mCtx = mCanvas.getContext("2d", { willReadFrequently: true });
    let prevGray = null;
    const motionDiffs = [];
    const maxSampleT = Math.min(duration - 0.4, 24);
    for (let i = 0; i < 8; i++) {
      const ts = 0.8 + (i / 7) * Math.max(1, maxSampleT - 0.8);
      await seekVideo(video, ts);
      mCtx.drawImage(video, 0, 0, 120, 68);
      const d = mCtx.getImageData(0, 0, 120, 68).data;
      const g = new Float32Array(120 * 68);
      for (let p = 0; p < g.length; p++) g[p] = 0.299 * d[p * 4] + 0.587 * d[p * 4 + 1] + 0.114 * d[p * 4 + 2];
      if (prevGray) {
        let diffSum = 0;
        for (let p = 0; p < g.length; p++) diffSum += Math.abs(g[p] - prevGray[p]);
        motionDiffs.push(diffSum / g.length);
      }
      prevGray = g;
    }

    const avgSubj = mean(frameMetrics.map((f) => f.subject_brightness));
    const avgBg = mean(frameMetrics.map((f) => f.bg_brightness));
    const avgBacklight = mean(frameMetrics.map((f) => f.backlight_delta));
    const avgSharpness = mean(frameMetrics.map((f) => f.sharpness));
    const avgClutter = mean(frameMetrics.map((f) => f.edge_density));
    const avgMotion = mean(motionDiffs);

    const layoutCounts = {};
    layouts.forEach((l) => { layoutCounts[l] = (layoutCounts[l] || 0) + 1; });
    const dominantLayout = Object.entries(layoutCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "unknown";

    let score = 100;
    const issues = [];
    const wins = [];

    if (height < 720) {
      score -= 15;
      issues.push(`Low video resolution (${width}×${height}). Set Loom Desktop quality to 1080p HD.`);
    } else {
      wins.push(`Crisp HD resolution (${width}×${height}).`);
    }

    if (avgSubj < 70) {
      score -= 22;
      issues.push(`Face/subject is too dark (brightness ${avgSubj.toFixed(0)}/255). Sit facing a window or desk lamp + enable Loom 'Adjust for low lighting'.`);
    } else if (avgSubj > 215) {
      score -= 12;
      issues.push(`Overexposed/washed-out image (brightness ${avgSubj.toFixed(0)}/255). Soften direct glare.`);
    } else {
      wins.push(`Well-lit face/subject exposure (${avgSubj.toFixed(0)}/255).`);
    }

    if (dominantLayout === "camera_only" && avgBacklight > 38) {
      score -= 18;
      issues.push(`Backlighting detected (background is ${avgBacklight.toFixed(0)}pts brighter than your face). Turn to face the window.`);
    } else if (dominantLayout === "camera_only") {
      wins.push("Balanced front-to-back lighting (no dark silhouette backlighting).");
    }

    if (avgSharpness < 35) {
      score -= 14;
      issues.push(`Soft/blurry video focus (sharpness ${avgSharpness.toFixed(0)}). Wipe lens or use an external camera/Cam Link (Ravi Tip #4).`);
    } else {
      wins.push(`Sharp visual focus (sharpness ${avgSharpness.toFixed(0)}).`);
    }

    if (expectedLayout === "screen_plus_bubble") {
      if (dominantLayout === "screen_only") {
        score -= 18;
        issues.push("Screen-only detected with no visible face bubble! Turn on 'Screen + Camera' so prospects see a real face in the thumbnail.");
      } else if (dominantLayout === "camera_only") {
        score -= 10;
        issues.push("Camera-only detected for Cold Audit / Closer mode. Hoani's rule: show the prospect's live website behind your bubble.");
      } else {
        wins.push("Screen + Camera Bubble layout detected (matches hybrid thumbnail best practice).");
      }
    } else if (expectedLayout === "camera_only") {
      if (dominantLayout !== "camera_only") {
        score -= 12;
        issues.push("Screen-share detected for Warm Intro mode. Jackson's rule: use full Camera-Only so it feels like a live 1-on-1 call.");
      } else {
        wins.push("Full Camera-Only layout detected (ideal for direct personal connection).");
      }
    }

    if (dominantLayout === "camera_only" && avgClutter > 0.16) {
      score -= 12;
      issues.push(`Busy/cluttered background detected (complexity ${avgClutter.toFixed(2)}). Tidy room behind you to lower cognitive load.`);
    } else if (dominantLayout !== "camera_only" && avgClutter > 0.24) {
      score -= 8;
      issues.push("Screen looks visually dense. Hide extra tabs/bookmarks and zoom the prospect's site cleanly.");
    } else {
      wins.push("Clean visual composition with low cognitive load.");
    }

    if (dominantLayout === "camera_only" && avgMotion > 14) {
      score -= 10;
      issues.push("High camera/body movement detected. Keep steady posture and avoid bobblehead swaying.");
    }

    return {
      meta,
      dominant_layout: dominantLayout,
      avg_subject_brightness: +avgSubj.toFixed(1),
      avg_bg_brightness: +avgBg.toFixed(1),
      avg_backlight_delta: +avgBacklight.toFixed(1),
      avg_sharpness: +avgSharpness.toFixed(1),
      avg_clutter: +avgClutter.toFixed(3),
      avg_motion: +avgMotion.toFixed(2),
      keyframes,
      score: Math.max(0, Math.min(100, Math.round(score))),
      issues,
      wins,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ==================== 4. TRANSCRIPT PSYCHOLOGY AUDITOR ==================== */
export function cleanTranscript(raw) {
  if (!raw) return "";
  const lines = [];
  for (const line of raw.split(/\r?\n/)) {
    let s = line.trim();
    if (!s || s.toUpperCase().startsWith("WEBVTT") || /^\d+$/.test(s)) continue;
    if (/^\d{1,2}:\d{2}(:\d{2})?([.,]\d+)?\s*-->/.test(s)) continue;
    s = s.replace(/\[\d{1,2}:\d{2}(?::\d{2})?\]\s*/g, "").replace(/<[^>]+>/g, "").trim();
    if (s) lines.push(s);
  }
  return lines.join(" ").replace(/\s+/g, " ").trim();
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
    const re = new RegExp(`\\b${escaped}\\b`, "gi");
    const m = textLower.match(re);
    if (m) found.push({ phrase: p, count: m.length });
  }
  return found;
}

export function auditTranscript(rawTranscript, durationSec, modeId = "cold_audit", prospectName = "", prospectCompany = "") {
  const text = cleanTranscript(rawTranscript);
  const words = text.match(/[A-Za-z0-9'$%-]+/g) || [];
  if (words.length < 5) {
    return {
      has_transcript: false,
      clean_text: "",
      word_count: 0,
      wpm: 0,
      score: null,
      issues: ["No transcript provided yet. Paste Loom's 1-click transcript or add a Gemini API key for automatic speech-to-text + AI script coaching."],
      wins: [],
    };
  }

  const wordCount = words.length;
  const wpm = durationSec > 0 ? +((wordCount / Math.max(1, durationSec)) * 60).toFixed(1) : 0;
  const textLower = text.toLowerCase();
  const openingWords = words.slice(0, 20).join(" ").toLowerCase();
  const firstChunk = words.slice(0, 30).join(" ").toLowerCase();
  const closingWords = words.slice(-40).join(" ").toLowerCase();

  const fillers = findPhrases(textLower, FILLER_WORDS);
  const fillerTotal = fillers.reduce((s, f) => s + f.count, 0);
  const fillerRatePerMin = +((fillerTotal / Math.max(1, durationSec)) * 60).toFixed(1);

  const weakOpenersHit = findPhrases(firstChunk, WEAK_OPENERS);
  const nameClean = (prospectName || "").trim().toLowerCase();
  const compClean = (prospectCompany || "").trim().toLowerCase();
  const nameInOpening = Boolean(nameClean && openingWords.includes(nameClean));
  const nameAnywhere = Boolean(nameClean && textLower.includes(nameClean));
  const compInOpening = Boolean(compClean && firstChunk.includes(compClean));
  const compAnywhere = Boolean(compClean && textLower.includes(compClean));

  const youCount = (textLower.match(/\b(you|your|you're|yours|guys)\b/g) || []).length;
  const selfCount = (textLower.match(/\b(i|i'm|i've|my|me|we|we're|we've|our)\b/g) || []).length;
  const youRatio = +(youCount / Math.max(1, youCount + selfCount)).toFixed(2);

  const jargonHits = findPhrases(textLower, AGENCY_JARGON);
  const outcomeHits = findPhrases(textLower, OUTCOME_WORDS);
  const jargonTotal = jargonHits.reduce((s, x) => s + x.count, 0);
  const outcomeTotal = outcomeHits.reduce((s, x) => s + x.count, 0);

  const needyHits = findPhrases(closingWords, NEEDY_CLOSERS);
  const ctaHits = findPhrases(closingWords, HIGH_STATUS_CTA_SIGNALS);
  const priceHits = findPhrases(textLower, PRICE_CONTEXT_SIGNALS);
  const buyStepHits = findPhrases(closingWords, BUY_STEP_SIGNALS);

  let score = 100;
  const issues = [];
  const wins = [];

  if (weakOpenersHit.length) {
    score -= 16;
    issues.push(`Weak/generic opener in first 5s (${weakOpenersHit.slice(0, 3).map((w) => `"${w.phrase}"`).join(", ")}). Cut pleasantries & self-intros.`);
  } else {
    wins.push("Clean opening with zero generic pleasantries or self-intro fluff.");
  }

  if (nameClean) {
    if (nameInOpening) wins.push(`Said prospect's name ('${prospectName}') in the opening 5 seconds.`);
    else if (nameAnywhere) { score -= 6; issues.push(`Mentioned '${prospectName}' later, not in the first 5 seconds.`); }
    else { score -= 12; issues.push(`Prospect's name ('${prospectName}') was not detected in the transcript.`); }
  }
  if (compClean && !compAnywhere) {
    score -= 8;
    issues.push(`Company name ('${prospectCompany}') not detected — tailor explicitly to their business.`);
  } else if (compInOpening) {
    wins.push(`Referenced '${prospectCompany}' right up front.`);
  }

  if (wpm > 188) {
    score -= 12;
    issues.push(`Speaking too fast (${wpm} WPM). Slow down to 130–165 WPM and pause 1–2s after key insights.`);
  } else if (wpm < 105 && durationSec > 20) {
    score -= 8;
    issues.push(`Speaking pace is slow (${wpm} WPM). Keep energy crisp around 130–165 WPM.`);
  } else {
    wins.push(`Conversational speaking pace (${wpm} WPM — right in the 130–165 WPM sweet spot).`);
  }

  if (fillerRatePerMin > 5) {
    score -= 14;
    issues.push(`High filler count (${fillerTotal} total, ${fillerRatePerMin}/min). Enable Loom auto 'Remove filler words' (Ravi Tip #7).`);
  } else if (fillerRatePerMin > 2.5) {
    score -= 6;
    issues.push(`Moderate filler words (${fillerTotal} total). Run Loom's 1-click filler word cleanup.`);
  } else {
    wins.push(`Crisp verbal delivery (${fillerTotal} filler words detected).`);
  }

  if (youRatio < 0.36) {
    score -= 14;
    issues.push(`Too self-focused ('You/Your'=${youCount} vs 'I/We'=${selfCount}). Center on the prospect's world.`);
  } else {
    wins.push(`Prospect-centered framing ('You/Your'=${youCount} vs 'I/We'=${selfCount}).`);
  }

  if (jargonTotal >= 3) {
    score -= 12;
    issues.push(`Heavy agency/tech jargon (${jargonHits.slice(0, 4).map((j) => `"${j.phrase}"`).join(", ")}). Translate to plain Grade-5 outcomes.`);
  }
  if (outcomeTotal >= 2) wins.push(`Outcome-driven language (${outcomeTotal} tangible result mentions).`);
  else { score -= 10; issues.push("Low tangible outcome language — show/state the concrete AFTER result (calls, jobs, revenue)."); }

  if (needyHits.length) {
    score -= 16;
    issues.push(`Low-status/needy closing phrase (${needyHits.slice(0, 3).map((n) => `"${n.phrase}"`).join(", ")}). Close with calm expectation.`);
  }
  if (ctaHits.length) wins.push("Clear Call-to-Action detected in closing segment.");
  else { score -= 14; issues.push("No clear Call-to-Action detected in final 15 seconds."); }

  if (modeId === "async_closer") {
    if (!priceHits.length) { score -= 10; issues.push("Mode 3: No price context detected — show price right next to the tangible outcome (Frankie Video 4)."); }
    else wins.push("Mode 3: Transparent price/investment context detected.");
    if (!buyStepHits.length) { score -= 8; issues.push("Mode 3: Explicitly walk through literal next buying steps ('Click the button below...')."); }
  }

  return {
    has_transcript: true,
    clean_text: text,
    opening_preview: words.slice(0, 25).join(" "),
    closing_preview: words.slice(-35).join(" "),
    word_count: wordCount,
    wpm,
    filler_total: fillerTotal,
    filler_rate_per_min: fillerRatePerMin,
    fillers,
    weak_openers: weakOpenersHit,
    needy_closers: needyHits,
    cta_signals: ctaHits,
    jargon_hits: jargonHits,
    outcome_hits: outcomeHits,
    you_count: youCount,
    self_count: selfCount,
    you_ratio: youRatio,
    name_in_opening: nameInOpening,
    comp_anywhere: compAnywhere,
    score: Math.max(0, Math.min(100, Math.round(score))),
    issues,
    wins,
  };
}

/* ==================== 5. OPTIONAL GEMINI 2.5 FLASH BROWSER AUDIT ==================== */
export async function auditWithGeminiBrowser(keyframes, wavBase64, modeId, prospectName, prospectCompany, apiKey) {
  const key = (apiKey || "").trim();
  if (!key) return { enabled: false };

  const mode = MODES[modeId] || MODES.cold_audit;
  const prompt = `You are an elite B2B Loom Sales Video Coach evaluating a sales rep's Loom recording against our combined 4-expert checklist (Hoani Taylor 2026 Cold Loom Strategy, Jackson Bardsley High-Status Sales Looms, Ravi Abuvala 8-Figure Loom Mastery, Frankie's 5-Min Async Closer + Vidyard/Yale/Kahneman benchmarks).

CONTEXT:
- Selected Mode: ${mode.label} (${mode.description})
- Expected Tone: ${mode.expected_tone}
- Expected Layout: ${mode.expected_layout}
- Target Prospect Name: ${prospectName || "(Not specified)"}
- Target Prospect Company: ${prospectCompany || "(Not specified)"}

Carefully inspect BOTH the spoken audio AND the 6 storyboard keyframes. Return ONLY valid JSON matching this schema:
{
  "transcript": "Full accurate verbatim transcript of everything spoken.",
  "visual_checks": {
    "camera_angle": {"status": "pass|warn|fail", "note": "Eye-level vs looking down/up nose?"},
    "eye_contact": {"status": "pass|warn|fail", "note": "Looking at camera lens on hook/close vs reading off screen?"},
    "lighting_quality": {"status": "pass|warn|fail", "note": "Front-lit face vs backlight silhouette or harsh shadows?"},
    "background_tidiness": {"status": "pass|warn|fail", "note": "Tidy/clean vs messy bed/laundry/distractions?"},
    "wardrobe_presentation": {"status": "pass|warn|fail", "note": "Clean/professional & matched to prospect industry?"},
    "screen_hygiene": {"status": "pass|warn|fail", "note": "Prospect site clear? Any extra tabs/bookmarks/popups/clutter?"},
    "facial_warmth_posture": {"status": "pass|warn|fail", "note": "Warm smile at open/close? Steady posture vs bobblehead?"}
  },
  "vocal_checks": {
    "tone_authenticity": {"status": "pass|warn|fail", "note": "Natural peer vs robotic script-reading vs sales-ad hype?"},
    "cadence_authority": {"status": "pass|warn|fail", "note": "Confident downward inflection & pauses vs rushed/hesitant?"}
  },
  "content_checks": {
    "hook_strength": {"status": "pass|warn|fail", "note": "Did first 5s break autopilot with prospect name/site/trigger?"},
    "outcome_vs_jargon": {"status": "pass|warn|fail", "note": "Showed clear AFTER outcome in plain English vs jargon?"},
    "company_relevance": {"status": "pass|warn|fail", "note": "Proved specific relevance to THIS company vs generic pitch?"},
    "cta_status": {"status": "pass|warn|fail", "note": "High-status confident expectation & clear low-friction CTA?"}
  },
  "rewritten_hook": "Punchy natural 1-2 sentence opening hook (first 5s) for next take.",
  "rewritten_cta": "Stronger calm high-status closing CTA (last 10s).",
  "top_3_fixes": ["Fix #1", "Fix #2", "Fix #3"],
  "overall_ai_score": 82,
  "coach_verdict": "2-sentence direct, encouraging coach summary."
}`;

  const parts = [{ text: prompt }];
  if (wavBase64 && wavBase64.length < 18 * 1024 * 1024) {
    parts.push({ inline_data: { mime_type: "audio/wav", data: wavBase64 } });
  }
  for (const kf of keyframes.slice(0, 6)) {
    const b64 = (kf.url || "").split(",")[1];
    if (b64) {
      parts.push({ text: `Keyframe: ${kf.label} at ${kf.timestamp}s` });
      parts.push({ inline_data: { mime_type: "image/jpeg", data: b64 } });
    }
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    let raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    raw = raw.trim();
    if (raw.startsWith("```")) raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(raw);
    parsed.enabled = true;
    parsed.model = "gemini-2.5-flash";
    return parsed;
  } catch (err) {
    return { enabled: false, error: `Gemini AI check skipped: ${err.message}` };
  }
}

/* ==================== 6. UNIFIED 10-POINT SCORECARD ORCHESTRATOR ==================== */
function statusToPoints(st) {
  return st === "pass" ? 10 : st === "warn" ? 6 : 2;
}

export async function runBrowserAudit({ file, modeId, repName, prospectName, prospectCompany, transcriptText, geminiApiKey, onProgress }) {
  const mode = MODES[modeId] || MODES.cold_audit;
  onProgress?.("Extracting 6 keyframes & analyzing lighting, framing & background...", "Running browser Canvas Computer Vision");
  const video = await analyzeVideoInBrowser(file, mode.expected_layout);

  onProgress?.("Analyzing audio loudness, SNR, Yale vocal tone & dead air...", "Running Web Audio DSP + 1024-pt FFT");
  const audio = await analyzeAudioInBrowser(file, Boolean((geminiApiKey || "").trim()));
  const wavB64 = audio._wavBase64;
  delete audio._wavBase64;

  const durationSec = +(video.meta?.duration_sec || audio.duration_sec || 0).toFixed(1);

  let ai = { enabled: false };
  if ((geminiApiKey || "").trim()) {
    onProgress?.("Running Gemini 2.5 Flash Vision + Audio Coaching...", "Auto-transcribing & inspecting eye contact, background & tone");
    ai = await auditWithGeminiBrowser(video.keyframes, wavB64, modeId, prospectName, prospectCompany, geminiApiKey);
  }

  let finalTranscript = (transcriptText || "").trim();
  let tSource = "manual";
  if (!finalTranscript && ai.enabled && ai.transcript) {
    finalTranscript = ai.transcript;
    tSource = "gemini_auto";
  }

  const transcript = auditTranscript(finalTranscript, durationSec, modeId, prospectName, prospectCompany);
  transcript.source = transcript.has_transcript ? tSource : "none";

  // Build 10-Point Scorecard
  const aiOn = Boolean(ai.enabled);
  const visAi = ai.visual_checks || {};
  const vocAi = ai.vocal_checks || {};
  const cntAi = ai.content_checks || {};
  const hasT = transcript.has_transcript;
  const scorecard = [];
  const addCard = (idx, status, evidence, fix = "") => {
    const r = TEN_POINT_RUBRIC[idx];
    scorecard.push({ ...r, status, points: statusToPoints(status), evidence, fix });
  };

  // 1. Audio Clarity
  if (!audio.has_audio) addCard(0, "fail", "No audio decoded.", "Verify external mic/AirPods inside Loom.");
  else if (audio.score >= 82 && !audio.tinny_flag) addCard(0, "pass", `SNR ${audio.snr_db} dB, speech ${audio.speech_level_db} dBFS, balanced warm vocal tone.`);
  else if (audio.score >= 64) addCard(0, "warn", `SNR ${audio.snr_db} dB, speech ${audio.speech_level_db} dBFS.`, audio.issues[0] || "Turn on Loom Noise Filter and move closer to mic.");
  else addCard(0, "fail", `Audio score ${audio.score}/100 (SNR ${audio.snr_db} dB).`, audio.issues[0] || "Switch to external USB mic or AirPods.");

  // 2. Lighting, Camera & Background
  const lightOk = video.avg_subject_brightness >= 70 && video.avg_subject_brightness <= 215;
  const blBad = video.dominant_layout === "camera_only" && video.avg_backlight_delta > 38;
  if (aiOn) {
    const sts = ["camera_angle", "lighting_quality", "background_tidiness", "wardrobe_presentation"].map((k) => visAi[k]?.status || "pass");
    const st = sts.includes("fail") ? "fail" : sts.includes("warn") || !lightOk || blBad ? "warn" : "pass";
    const notes = ["lighting_quality", "camera_angle", "background_tidiness", "wardrobe_presentation"].map((k) => visAi[k]?.note ? `${k.replace(/_/g, " ")}: ${visAi[k].note}` : "").filter(Boolean).join(" | ");
    addCard(1, st, notes || `Exposure ${video.avg_subject_brightness}/255.`, st === "pass" ? "" : "Face a window/lamp, raise camera to eye level, and tidy background.");
  } else if (lightOk && !blBad && video.avg_sharpness >= 35) {
    addCard(1, "pass", `Exposure ${video.avg_subject_brightness}/255, sharpness ${video.avg_sharpness}, ${video.meta.width}×${video.meta.height}.`);
  } else if (blBad || video.avg_subject_brightness < 60) {
    addCard(1, "fail", `Brightness ${video.avg_subject_brightness}/255, backlight delta ${video.avg_backlight_delta}.`, "Face a light source (no window behind you) and raise lens to eye level.");
  } else {
    addCard(1, "warn", `Brightness ${video.avg_subject_brightness}/255, sharpness ${video.avg_sharpness}.`, "Improve front lighting and verify clean real background + tidy dress.");
  }

  // 3. Thumbnail & Layout
  const dom = video.dominant_layout;
  if (dom === mode.expected_layout) addCard(2, "pass", `Detected '${dom.replace(/_/g, " ")}' — matches ${mode.label}.`);
  else if (mode.expected_layout === "screen_plus_bubble" && dom === "screen_only") addCard(2, "fail", "Screen-only detected (no visible face bubble).", "Switch Loom to 'Screen + Camera' so your face appears on their website thumbnail.");
  else addCard(2, "warn", `Detected '${dom.replace(/_/g, " ")}' vs recommended '${mode.expected_layout.replace(/_/g, " ")}'.`, `For ${mode.label}, use ${mode.expected_layout.replace(/_/g, " ")}.`);

  // 4. First 5s Pattern Interrupt
  if (aiOn && cntAi.hook_strength) {
    let st = cntAi.hook_strength.status;
    if (hasT && transcript.weak_openers.length && st === "pass") st = "warn";
    addCard(3, st, cntAi.hook_strength.note, st === "pass" ? "" : ai.rewritten_hook || "");
  } else if (hasT) {
    if (transcript.weak_openers.length) addCard(3, "fail", `Weak opener detected: "${transcript.opening_preview}..."`, "Cut generic pleasantries — lead immediately with their name + 1 specific observation.");
    else if (transcript.name_in_opening) addCard(3, "pass", `Strong opening with prospect's name up front: "${transcript.opening_preview}..."`);
    else addCard(3, "warn", `Clean start: "${transcript.opening_preview}..."`, "Say the prospect's first name and specific observation inside the first 5 seconds.");
  } else {
    addCard(3, "warn", "Transcript needed to verify first-5-second hook words.", "Paste Loom's 1-click transcript or add a Gemini API key.");
  }

  // 5. Eye Contact, Posture & Vocal Tone
  if (aiOn) {
    const sts = [visAi.eye_contact?.status, visAi.facial_warmth_posture?.status, vocAi.tone_authenticity?.status, vocAi.cadence_authority?.status].filter(Boolean);
    const st = sts.includes("fail") ? "fail" : sts.includes("warn") ? "warn" : "pass";
    const note = [visAi.eye_contact?.note, vocAi.tone_authenticity?.note, vocAi.cadence_authority?.note].filter(Boolean).join(" | ");
    addCard(4, st, note, st === "pass" ? "" : "Look into the lens on open & close, keep steady posture, and use calm downward inflection.");
  } else if (audio.vocal_dynamics_std >= 3.2 && audio.vocal_dynamics_std <= 11.5 && video.avg_motion <= 14) {
    addCard(4, "pass", `Steady visual motion (${video.avg_motion}) & natural vocal dynamics (${audio.vocal_dynamics_std} dB). Add Gemini key for lens eye-contact check.`);
  } else {
    addCard(4, "warn", `Vocal dynamics ${audio.vocal_dynamics_std} dB, motion ${video.avg_motion}.`, "Keep shoulders steady, look directly at the lens, and vary vocal tone naturally.");
  }

  // 6. Screen Hygiene
  if (aiOn && visAi.screen_hygiene) {
    addCard(5, visAi.screen_hygiene.status, visAi.screen_hygiene.note, visAi.screen_hygiene.status === "pass" ? "" : "Hide extra tabs/bookmarks, turn on Do Not Disturb, toggle Highlight Mouse Clicks ON.");
  } else {
    const th = dom === "camera_only" ? 0.16 : 0.24;
    if (video.avg_clutter <= th) addCard(5, "pass", `Low visual clutter / cognitive load (complexity ${video.avg_clutter}).`);
    else addCard(5, "warn", `Visually busy frame (complexity ${video.avg_clutter}).`, "Close extra browser tabs/bookmarks or tidy background behind you.");
  }

  // 7. Outcome Over Jargon
  if (aiOn && cntAi.outcome_vs_jargon) {
    const st = [cntAi.outcome_vs_jargon.status, cntAi.company_relevance?.status].includes("fail") ? "fail" : [cntAi.outcome_vs_jargon.status, cntAi.company_relevance?.status].includes("warn") ? "warn" : "pass";
    addCard(6, st, `${cntAi.outcome_vs_jargon.note} | ${cntAi.company_relevance?.note || ""}`, st === "pass" ? "" : "Show the concrete AFTER outcome (calls/booked jobs) and why it fits THIS exact business.");
  } else if (hasT) {
    const jCnt = transcript.jargon_hits.reduce((s, x) => s + x.count, 0);
    const oCnt = transcript.outcome_hits.reduce((s, x) => s + x.count, 0);
    if (oCnt >= 2 && jCnt < 3 && transcript.you_ratio >= 0.36) addCard(6, "pass", `${oCnt} outcome terms, ${jCnt} jargon terms, ${Math.round(transcript.you_ratio * 100)}% 'You/Your' focus.`);
    else if (jCnt >= 3 || transcript.you_ratio < 0.3) addCard(6, "fail", `Jargon ${jCnt}, outcomes ${oCnt}, prospect focus ${Math.round(transcript.you_ratio * 100)}%.`, "Cut agency jargon and talk 2x more about THEIR outcome ('you/your') than 'I/we'.");
    else addCard(6, "warn", `Outcomes ${oCnt}, prospect focus ${Math.round(transcript.you_ratio * 100)}%.`, "State a concrete business outcome (calls, booked clients, revenue) clearly in plain English.");
  } else {
    addCard(6, "warn", "Transcript needed to audit outcomes vs jargon.", "Paste Loom transcript or add a Gemini API key.");
  }

  // 8. Length & Pacing
  const wpmBad = hasT && (transcript.wpm > 188 || (transcript.wpm < 105 && durationSec > 20));
  if (durationSec > mode.hard_max_sec) addCard(7, "fail", `Video is ${Math.round(durationSec)}s — exceeds ${mode.label} hard cap (${mode.hard_max_sec}s).`, `Trim down to ${mode.ideal_min_sec}–${mode.ideal_max_sec}s.`);
  else if (durationSec >= mode.ideal_min_sec && durationSec <= mode.ideal_max_sec && !wpmBad) addCard(7, "pass", `Duration ${Math.round(durationSec)}s hits the ${mode.ideal_min_sec}–${mode.ideal_max_sec}s sweet spot${hasT ? `, ${transcript.wpm} WPM` : ""}.`);
  else addCard(7, "warn", `Duration ${Math.round(durationSec)}s (ideal ${mode.ideal_min_sec}–${mode.ideal_max_sec}s)${hasT ? ` | ${transcript.wpm} WPM` : ""}.`, `Target ${mode.ideal_min_sec}–${mode.ideal_max_sec}s at 130–165 WPM.`);

  // 9. High-Status CTA
  if (aiOn && cntAi.cta_status) {
    let st = cntAi.cta_status.status;
    if (hasT && transcript.needy_closers.length) st = "fail";
    addCard(8, st, cntAi.cta_status.note, st === "pass" ? "" : ai.rewritten_cta || "");
  } else if (hasT) {
    if (transcript.needy_closers.length) addCard(8, "fail", "Needy closing phrase detected in final 15s.", "Drop 'hopefully I hear back / sorry to bother' — close with calm confidence.");
    else if (transcript.cta_signals.length) addCard(8, "pass", `Direct CTA detected: "${transcript.closing_preview}"`);
    else addCard(8, "warn", "No clear CTA phrase detected at the end.", "End with: 'Reply yes and I'll send the breakdown' or 'Click the button below.'");
  } else {
    addCard(8, "warn", "Transcript needed to check closing CTA.", "Paste Loom transcript or add a Gemini API key.");
  }

  // 10. Polish, Trim & Hygiene
  const sDead = audio.start_dead_air_sec || 0;
  const eDead = audio.end_dead_air_sec || 0;
  const mids = (audio.mid_pauses || []).length;
  const fRate = hasT ? transcript.filler_rate_per_min : 0;
  if (sDead <= 1.5 && eDead <= 2.0 && mids === 0 && fRate <= 3.0) addCard(9, "pass", `Clean start (${sDead}s) & tail (${eDead}s), 0 awkward gaps${hasT ? `, ${fRate} fillers/min.` : "."}`);
  else if (sDead > 2.5 || mids >= 2 || fRate > 6.0) addCard(9, "fail", `Start dead air ${sDead}s, tail ${eDead}s, ${mids} long pauses${hasT ? `, ${fRate} fillers/min.` : "."}`, "Trim start/end silence in Loom Split & Trim and enable auto Filler Word Removal.");
  else addCard(9, "warn", `Start dead air ${sDead}s, tail ${eDead}s, ${mids} long pauses.`, "Quick trim in Loom Split & Trim + verify custom title & CTA button.");

  const passedCount = scorecard.filter((c) => c.status === "pass").length;
  const warnCount = scorecard.filter((c) => c.status === "warn").length;
  const failCount = scorecard.filter((c) => c.status === "fail").length;

  const catAvg = (cat) => {
    const items = scorecard.filter((c) => c.category === cat).map((c) => c.points);
    return Math.round((items.reduce((s, v) => s + v, 0) / Math.max(1, items.length * 10)) * 100);
  };

  const categories = {
    audio_voice: catAvg("Audio & Voice"),
    visual_setup: catAvg("Visual & Setup"),
    hook_script: catAvg("Hook & Script"),
    delivery_presence: catAvg("Delivery & Presence"),
  };

  const cardPct = scorecard.reduce((s, c) => s + c.points, 0);
  const objParts = [audio.score || 0, video.score || 0];
  if (transcript.score !== null) objParts.push(transcript.score);
  if (aiOn && typeof ai.overall_ai_score === "number") objParts.push(ai.overall_ai_score);
  const overallScore = Math.max(0, Math.min(100, Math.round(cardPct * 0.7 + mean(objParts) * 0.3)));

  const verdict = overallScore >= 80 && failCount === 0 ? "READY TO SEND" : overallScore >= 65 && failCount <= 1 ? "NEEDS QUICK TWEAK" : "RE-RECORD";

  const topFixes = [];
  if (aiOn && Array.isArray(ai.top_3_fixes)) topFixes.push(...ai.top_3_fixes);
  for (const c of [...scorecard].sort((a, b) => a.points - b.points)) {
    if (c.status !== "pass" && c.fix && topFixes.length < 4 && !topFixes.includes(c.fix)) {
      topFixes.push(`[${c.name}] ${c.fix}`);
    }
  }
  if (!topFixes.length) topFixes.push("All 10 checklist gates passed — add your Loom CTA button, rename cleanly, and send!");

  const now = new Date();
  const createdAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const rep = (repName || "").trim() || "Team Member";
  const prospectLabel = (prospectCompany || "").trim() || (prospectName || "").trim() || "Prospect";
  const emoji = verdict === "READY TO SEND" ? "✅" : verdict === "NEEDS QUICK TWEAK" ? "🟡" : "🔴";
  const slackLines = [
    `${emoji} *Loom QA Audit — ${rep} → ${prospectLabel}* (\`${mode.label}\`)`,
    `*Score:* ${overallScore}/100 (${verdict}) | *Passed:* ${passedCount}/10 checks | *Length:* ${durationSec}s`,
    "",
    "*Top Fixes Before Sending:*",
    ...topFixes.slice(0, 3).map((f, i) => `${i + 1}. ${f}`),
  ];
  if (ai.rewritten_hook) slackLines.push("", `*Suggested Opening Hook:* _${ai.rewritten_hook}_`);
  if (ai.rewritten_cta) slackLines.push(`*Suggested Closing CTA:* _${ai.rewritten_cta}_`);

  return {
    run_id: Math.random().toString(36).slice(2, 10),
    created_at: createdAt,
    mode_id: modeId,
    mode_label: mode.label,
    rep_name: rep,
    prospect_name: (prospectName || "").trim(),
    prospect_company: (prospectCompany || "").trim(),
    duration_sec: durationSec,
    overall_score: overallScore,
    verdict,
    passed_count: passedCount,
    warn_count: warnCount,
    fail_count: failCount,
    categories,
    scorecard,
    top_fixes: topFixes.slice(0, 4),
    audio,
    video,
    transcript,
    ai_audit: ai,
    slack_summary: slackLines.join("\n"),
  };
}
