/* Loom Recording Analyzer — Browser-Native UI Controller (GitHub Pages Ready) */
import { TEN_POINT_RUBRIC, runBrowserAudit } from "./analyzer-browser.js";

const HISTORY_KEY = "loom_qa_studio_history_v1";

const state = {
  mode: "cold_audit",
  selectedFile: null,
  currentReport: null,
  history: [],
  camStream: null,
  camTimer: null,
  audioCtx: null,
};

const $ = (id) => document.getElementById(id);

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function statusClass(val) {
  if (val === "pass" || val >= 80) return "pass";
  if (val === "warn" || val >= 65) return "warn";
  return "fail";
}

function readHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveToHistory(report) {
  const list = readHistory();
  // Strip large inline base64 images when saving into localStorage so quota never overflows
  const compact = {
    ...report,
    video: {
      ...report.video,
      keyframes: (report.video?.keyframes || []).map((kf) => ({ ...kf, url: "" })),
    },
  };
  list.unshift(compact);
  const trimmed = list.slice(0, 35);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed.slice(0, 10)));
  }
  state.history = trimmed;
}

function initTabs() {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      $("tab-" + btn.dataset.tab).classList.add("active");
      if (btn.dataset.tab === "history") renderHistory();
    });
  });
}

function initModes() {
  document.querySelectorAll(".mode-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".mode-card").forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      state.mode = card.dataset.mode;
    });
  });
}

function initUpload() {
  const dz = $("dropZone");
  const input = $("fileInput");

  dz.addEventListener("click", () => input.click());
  dz.addEventListener("dragover", (e) => {
    e.preventDefault();
    dz.classList.add("dragover");
  });
  dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
  dz.addEventListener("drop", (e) => {
    e.preventDefault();
    dz.classList.remove("dragover");
    if (e.dataTransfer.files && e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
  });
  input.addEventListener("change", () => {
    if (input.files && input.files[0]) setFile(input.files[0]);
  });

  $("resetBtn").addEventListener("click", () => {
    state.selectedFile = null;
    input.value = "";
    $("prospectName").value = "";
    $("prospectCompany").value = "";
    $("transcriptInput").value = "";
    dz.classList.remove("has-file");
    $("dropTitle").innerHTML = 'Drag &amp; drop your Loom video here, or <span class="link-like">browse file</span>';
    $("dropSub").textContent = "Supports .mp4, .mov, .webm (click Download in Loom → drop right here)";
    $("errorBox").classList.add("hidden");
  });
}

function setFile(file) {
  state.selectedFile = file;
  const mb = (file.size / (1024 * 1024)).toFixed(1);
  $("dropZone").classList.add("has-file");
  $("dropTitle").textContent = `Selected: ${file.name}`;
  $("dropSub").textContent = `${mb} MB — Ready to audit locally in browser`;
  $("errorBox").classList.add("hidden");
}

function initGeminiKey() {
  const saved = localStorage.getItem("loom_analyzer_gemini_key") || "";
  if (saved) $("geminiKey").value = saved;

  const updateBadge = () => {
    const val = $("geminiKey").value.trim();
    const badge = $("aiStatusBadge");
    if (val) {
      badge.textContent = "AI Vision + Auto-Transcript ON";
      badge.className = "badge badge-pass";
    } else {
      badge.textContent = "Local Browser Mode";
      badge.className = "badge badge-muted";
    }
  };
  updateBadge();

  $("geminiKey").addEventListener("input", () => {
    localStorage.setItem("loom_analyzer_gemini_key", $("geminiKey").value.trim());
    updateBadge();
  });
}

function renderRubricPreview() {
  $("rubricPreviewList").innerHTML = TEN_POINT_RUBRIC.map(
    (r) => `<li><strong>${esc(r.name)}</strong><span>${esc(r.criteria)} <em>(${esc(r.source)})</em></span></li>`
  ).join("");
}

async function runAnalysis() {
  const errorBox = $("errorBox");
  errorBox.classList.add("hidden");

  if (!state.selectedFile) {
    errorBox.textContent = "Please drag & drop or browse a Loom video file (.mp4, .mov, .webm) first.";
    errorBox.classList.remove("hidden");
    return;
  }

  const btn = $("analyzeBtn");
  const prog = $("progressBox");
  btn.disabled = true;
  prog.classList.remove("hidden");

  try {
    const report = await runBrowserAudit({
      file: state.selectedFile,
      modeId: state.mode,
      repName: $("repName").value.trim(),
      prospectName: $("prospectName").value.trim(),
      prospectCompany: $("prospectCompany").value.trim(),
      transcriptText: $("transcriptInput").value.trim(),
      geminiApiKey: $("geminiKey").value.trim(),
      onProgress: (title, sub) => {
        $("progressTitle").textContent = title;
        $("progressSub").textContent = sub;
      },
    });

    if (report.ai_audit?.error) {
      errorBox.textContent = report.ai_audit.error + " (Local browser audit still completed below.)";
      errorBox.classList.remove("hidden");
    }

    saveToHistory(report);
    renderReport(report);
    renderHistory();
  } catch (err) {
    errorBox.textContent = err.message || String(err);
    errorBox.classList.remove("hidden");
  } finally {
    btn.disabled = false;
    prog.classList.add("hidden");
  }
}

function setBar(valId, barId, score) {
  $(valId).textContent = `${score}/100`;
  const bar = $(barId);
  bar.style.width = `${score}%`;
  bar.className = `bar-fill ${statusClass(score)}`;
}

function renderReport(r) {
  state.currentReport = r;
  $("resultsDashboard").classList.remove("hidden");

  const ring = $("scoreRing");
  const cls = r.verdict === "READY TO SEND" ? "" : r.verdict === "NEEDS QUICK TWEAK" ? "warn" : "fail";
  ring.className = `score-ring ${cls}`;
  $("overallScoreNum").textContent = r.overall_score;

  const vb = $("verdictBadge");
  vb.textContent = r.verdict;
  vb.className = `verdict-pill ${cls}`;

  $("metaModeChip").textContent = r.mode_label;
  $("metaDurationChip").textContent = `${r.duration_sec}s`;
  $("metaAiChip").classList.toggle("hidden", !r.ai_audit?.enabled);

  const prospectLabel = [r.prospect_name, r.prospect_company].filter(Boolean).join(" @ ") || "Prospect";
  $("reportHeadline").textContent = `${r.rep_name} → ${prospectLabel} (${r.passed_count}/10 Gates Passed)`;

  const summary =
    r.ai_audit?.coach_verdict ||
    (r.verdict === "READY TO SEND"
      ? "Strong recording! Lighting, audio, and structure clear our combined 4-expert bar. Rename cleanly, attach your Loom CTA button, and ship it."
      : "Review the prioritized fixes below before sending to maximize play rate, watch time, and replies.");
  $("coachSummary").textContent = summary;

  setBar("catAudio", "barAudio", r.categories.audio_voice);
  setBar("catVisual", "barVisual", r.categories.visual_setup);
  setBar("catScript", "barScript", r.categories.hook_script);
  setBar("catDelivery", "barDelivery", r.categories.delivery_presence);

  $("topFixesList").innerHTML = (r.top_fixes || []).map((f) => `<li>${esc(f)}</li>`).join("");

  const rw = $("rewritesBody");
  if (r.ai_audit?.enabled && (r.ai_audit.rewritten_hook || r.ai_audit.rewritten_cta)) {
    $("rewritesHint").textContent = `Generated by ${r.ai_audit.model || "Gemini"}`;
    rw.innerHTML = `
      <div class="rewrite-block">
        <label>Sharper 5-Second Opening Hook</label>
        <p>"${esc(r.ai_audit.rewritten_hook || "")}"</p>
      </div>
      <div class="rewrite-block">
        <label>High-Status Closing CTA</label>
        <p>"${esc(r.ai_audit.rewritten_cta || "")}"</p>
      </div>
    `;
  } else {
    $("rewritesHint").textContent = "Playbook Blueprint";
    const pName = r.prospect_name || "[First Name]";
    const pComp = r.prospect_company || "[Company]";
    rw.innerHTML = `
      <div class="rewrite-block">
        <label>Recommended 5-Second Hook (${esc(r.mode_label)})</label>
        <p>"Hey ${esc(pName)}, I know getting a quick video is unusual — I'm right here on ${esc(pComp)}'s site and spotted one quick thing costing you calls."</p>
      </div>
      <div class="rewrite-block">
        <label>Recommended High-Status CTA</label>
        <p>"Appreciate you watching, ${esc(pName)}. Reply 'yes' and I'll send the 1-page breakdown, or grab 10 minutes with the button below — looking forward to connecting."</p>
      </div>
      <p class="small-copy">Tip: Add a Gemini API key above to auto-transcribe &amp; generate custom rewrites from what the rep actually said.</p>
    `;
  }

  $("cntPass").textContent = `${r.passed_count} Pass`;
  $("cntWarn").textContent = `${r.warn_count} Warn`;
  $("cntFail").textContent = `${r.fail_count} Fail`;

  $("scorecardBody").innerHTML = (r.scorecard || [])
    .map((c) => {
      const bCls = c.status === "pass" ? "badge-pass" : c.status === "warn" ? "badge-warn" : "badge-fail";
      return `
        <tr>
          <td><strong>${c.number}</strong></td>
          <td>
            <div class="gate-title">${esc(c.name)}</div>
            <div class="gate-src">${esc(c.source)}</div>
          </td>
          <td><span class="badge ${bCls}">${c.status.toUpperCase()}</span></td>
          <td>
            <div>${esc(c.evidence)}</div>
            ${c.fix ? `<div class="gate-fix"><strong>Fix:</strong> ${esc(c.fix)}</div>` : ""}
          </td>
        </tr>
      `;
    })
    .join("");

  const v = r.video || {};
  $("visualSummaryChip").textContent = `${v.meta?.width || 0}×${v.meta?.height || 0} · Layout: ${(v.dominant_layout || "").replace(/_/g, " ")} · Exposure: ${v.avg_subject_brightness || 0}/255`;
  const hasImgs = (v.keyframes || []).some((kf) => kf.url);
  $("filmstripGrid").innerHTML = hasImgs
    ? (v.keyframes || [])
        .map(
          (kf) => `
      <div class="frame-card">
        <img src="${kf.url}" alt="${esc(kf.label)}" loading="lazy" />
        <div class="frame-meta">
          <strong>${esc(kf.label)} (${kf.timestamp}s)</strong>
          <div class="frame-stats">Light: ${kf.metrics.subject_brightness}/255 · Sharp: ${kf.metrics.sharpness} · ${esc(kf.layout.replace(/_/g, " "))}</div>
        </div>
      </div>`
        )
        .join("")
    : `<p class="small-copy">Keyframe images are shown live during each audit session (omitted from saved browser history to save storage).</p>`;

  const vNotes = [];
  (v.wins || []).forEach((w) => vNotes.push(`<span class="badge badge-pass">✓ ${esc(w)}</span>`));
  (v.issues || []).forEach((i) => vNotes.push(`<span class="badge badge-fail">! ${esc(i)}</span>`));
  $("visualDiagnostics").innerHTML = vNotes.join("");

  const a = r.audio || {};
  $("audioMetaChip").textContent = a.has_audio ? `Audio Score: ${a.score}/100 · SNR ${a.snr_db} dB` : "No Audio";
  $("waveformBars").innerHTML = (a.timeline || [])
    .map(
      (pt) =>
        `<div class="wave-bar ${pt.speech ? "speech" : "silence"}" style="height:${Math.max(8, Math.round(pt.level * 100))}%" title="${pt.t}s (${pt.speech ? "Speech" : "Silence"})"></div>`
    )
    .join("");

  $("audioMetricsGrid").innerHTML = a.has_audio
    ? `
      <div class="mini-stat"><span>Speech Level</span><strong>${a.speech_level_db} dBFS</strong></div>
      <div class="mini-stat"><span>Signal-to-Noise</span><strong>${a.snr_db} dB</strong></div>
      <div class="mini-stat"><span>Start / End Dead Air</span><strong>${a.start_dead_air_sec}s / ${a.end_dead_air_sec}s</strong></div>
      <div class="mini-stat"><span>Mid Pauses (&gt;2.2s)</span><strong>${(a.mid_pauses || []).length}</strong></div>
      <div class="mini-stat"><span>Yale Tone Check</span><strong>${a.tinny_flag ? "Tinny/Thin" : "Warm/Clear"}</strong></div>
      <div class="mini-stat"><span>Vocal Dynamics</span><strong>${a.vocal_dynamics_std} dB</strong></div>
    `
    : `<div class="note-item issue">No audio stream decoded in this recording.</div>`;

  $("audioNotes").innerHTML = [
    ...(a.wins || []).map((w) => `<div class="note-item win">✓ ${esc(w)}</div>`),
    ...(a.issues || []).map((i) => `<div class="note-item issue">! ${esc(i)}</div>`),
  ].join("");

  const t = r.transcript || {};
  $("transcriptSourceChip").textContent =
    t.source === "gemini_auto" ? "Auto-Transcribed by Gemini" : t.source === "manual" ? "Manual Loom Transcript" : "No Transcript";

  if (t.has_transcript) {
    $("scriptMetricsGrid").innerHTML = `
      <div class="mini-stat"><span>Pace (WPM)</span><strong>${t.wpm} WPM</strong></div>
      <div class="mini-stat"><span>Filler Words</span><strong>${t.filler_total} (${t.filler_rate_per_min}/m)</strong></div>
      <div class="mini-stat"><span>You vs. I/We</span><strong>${Math.round(t.you_ratio * 100)}% You</strong></div>
    `;
    const tags = [];
    (t.outcome_hits || []).forEach((o) => tags.push(`<span class="badge badge-pass">Outcome: ${esc(o.phrase)} (${o.count})</span>`));
    (t.jargon_hits || []).forEach((j) => tags.push(`<span class="badge badge-fail">Jargon: ${esc(j.phrase)} (${j.count})</span>`));
    (t.fillers || []).forEach((f) => tags.push(`<span class="badge badge-warn">Filler: "${esc(f.phrase)}" ×${f.count}</span>`));
    (t.weak_openers || []).forEach((w) => tags.push(`<span class="badge badge-fail">Weak Opener: "${esc(w.phrase)}"</span>`));
    (t.needy_closers || []).forEach((n) => tags.push(`<span class="badge badge-fail">Needy Close: "${esc(n.phrase)}"</span>`));
    $("scriptTags").innerHTML = tags.join("") || '<span class="badge badge-pass">Zero filler/jargon red flags</span>';

    $("scriptExcerpts").innerHTML = `
      <div class="excerpt-box"><strong>Opening (~First 5–7s)</strong>"${esc(t.opening_preview)}..."</div>
      <div class="excerpt-box"><strong>Closing (~Final 10–15s)</strong>"...${esc(t.closing_preview)}"</div>
    `;
    $("fullTranscriptBox").textContent = t.clean_text;
  } else {
    $("scriptMetricsGrid").innerHTML = "";
    $("scriptTags").innerHTML = `<div class="note-item issue">${esc(t.issues?.[0] || "Paste Loom transcript or add a Gemini API key.")}</div>`;
    $("scriptExcerpts").innerHTML = "";
    $("fullTranscriptBox").textContent = "(No transcript available for this run.)";
  }

  $("resultsDashboard").scrollIntoView({ behavior: "smooth", block: "start" });
}

function initCopySlack() {
  $("copySlackBtn").addEventListener("click", async () => {
    if (!state.currentReport?.slack_summary) return;
    try {
      await navigator.clipboard.writeText(state.currentReport.slack_summary);
      $("copyConfirm").classList.remove("hidden");
      setTimeout(() => $("copyConfirm").classList.add("hidden"), 2000);
    } catch {
      alert(state.currentReport.slack_summary);
    }
  });
}

/* ==================== TAB 2: LIVE PRE-FLIGHT CAMERA & MIC ==================== */
function initPreflight() {
  const boxes = document.querySelectorAll("#preflightChecklist input[type='checkbox']");
  const updateCount = () => {
    const done = Array.from(boxes).filter((b) => b.checked).length;
    const el = $("checkProgress");
    el.textContent = `${done} / ${boxes.length} Ready`;
    el.className = `badge ${done === boxes.length ? "badge-pass" : "badge-muted"}`;
  };
  boxes.forEach((b) => b.addEventListener("change", updateCount));

  $("toggleCamBtn").addEventListener("click", async () => {
    if (state.camStream) {
      stopCamera();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 }, audio: true });
      state.camStream = stream;
      const vid = $("liveVideo");
      vid.srcObject = stream;
      $("camPlaceholder").classList.add("hidden");
      $("toggleCamBtn").textContent = "Stop Camera Test";

      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      state.audioCtx = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      const audioBuf = new Uint8Array(analyser.fftSize);

      const canvas = $("liveCanvas");
      const c2d = canvas.getContext("2d", { willReadFrequently: true });
      canvas.width = 160;
      canvas.height = 90;

      state.camTimer = setInterval(() => {
        if (vid.readyState >= 2) {
          c2d.drawImage(vid, 0, 0, 160, 90);
          const img = c2d.getImageData(0, 0, 160, 90).data;
          let faceSum = 0, faceN = 0, bgSum = 0, bgN = 0;
          for (let y = 0; y < 90; y++) {
            for (let x = 0; x < 160; x++) {
              const idx = (y * 160 + x) * 4;
              const lum = 0.299 * img[idx] + 0.587 * img[idx + 1] + 0.114 * img[idx + 2];
              if (x >= 45 && x <= 115 && y >= 15 && y <= 68) { faceSum += lum; faceN++; }
              else { bgSum += lum; bgN++; }
            }
          }
          const faceBright = faceSum / Math.max(1, faceN);
          const bgBright = bgSum / Math.max(1, bgN);
          const backlight = bgBright - faceBright;

          const lightPct = Math.min(100, Math.round((faceBright / 220) * 100));
          $("liveLightVal").textContent = `${Math.round(faceBright)}/255`;
          $("liveLightBar").style.width = `${lightPct}%`;
          if (faceBright < 75) {
            $("liveLightBar").className = "bar-fill fail";
            $("liveLightHint").textContent = "Too dark! Face a window or turn on a desk lamp.";
          } else if (faceBright > 215) {
            $("liveLightBar").className = "bar-fill warn";
            $("liveLightHint").textContent = "Slightly washed out — soften direct light.";
          } else {
            $("liveLightBar").className = "bar-fill";
            $("liveLightHint").textContent = "Great front exposure!";
          }

          const blScore = Math.max(0, Math.min(100, Math.round((backlight / 70) * 100)));
          $("liveBacklightVal").textContent = backlight > 35 ? "WARNING" : "Clean";
          $("liveBacklightBar").style.width = `${Math.max(10, blScore)}%`;
          if (backlight > 38) {
            $("liveBacklightBar").className = "bar-fill fail";
            $("liveBacklightHint").textContent = "Window/light behind you is darkening your face!";
          } else {
            $("liveBacklightBar").className = "bar-fill";
            $("liveBacklightHint").textContent = "No backlighting silhouette.";
          }
        }

        analyser.getByteTimeDomainData(audioBuf);
        let sq = 0;
        for (let i = 0; i < audioBuf.length; i++) {
          const v = (audioBuf[i] - 128) / 128;
          sq += v * v;
        }
        const rms = Math.sqrt(sq / audioBuf.length);
        const pct = Math.min(100, Math.round(rms * 340));
        $("liveMicVal").textContent = pct > 88 ? "Clipping!" : pct > 12 ? "Active" : "Quiet";
        $("liveMicBar").style.width = `${Math.max(4, pct)}%`;
        $("liveMicBar").className = pct > 88 ? "bar-fill fail" : pct > 12 ? "bar-fill" : "bar-fill warn";
      }, 200);
    } catch (err) {
      alert("Could not access webcam/mic. Please allow camera & mic permission.\n" + err.message);
    }
  });
}

function stopCamera() {
  if (state.camTimer) clearInterval(state.camTimer);
  if (state.camStream) state.camStream.getTracks().forEach((t) => t.stop());
  if (state.audioCtx) state.audioCtx.close().catch(() => {});
  state.camStream = null;
  state.camTimer = null;
  $("liveVideo").srcObject = null;
  $("camPlaceholder").classList.remove("hidden");
  $("toggleCamBtn").textContent = "Start Camera & Mic Test";
}

/* ==================== TAB 3: TEAM CALIBRATION LOG ==================== */
function renderHistory() {
  const items = readHistory();
  state.history = items;
  $("histCount").textContent = items.length;
  $("kpiTotal").textContent = items.length;

  if (!items.length) {
    $("kpiReady").textContent = "0%";
    $("kpiAvg").textContent = "--";
    $("kpiWeak").textContent = "--";
    $("historyBody").innerHTML =
      '<tr><td colspan="8" class="empty-cell">No recordings audited yet. Run your first audit in the "Analyze Recording" tab.</td></tr>';
    return;
  }

  const ready = items.filter((i) => i.verdict === "READY TO SEND").length;
  const avg = Math.round(items.reduce((s, i) => s + (i.overall_score || 0), 0) / items.length);
  $("kpiReady").textContent = `${Math.round((ready / items.length) * 100)}%`;
  $("kpiAvg").textContent = `${avg}/100`;

  const failCounts = {};
  items.forEach((i) => {
    (i.scorecard || []).forEach((c) => {
      if (c.status !== "pass") failCounts[c.name] = (failCounts[c.name] || 0) + 1;
    });
  });
  const topWeak = Object.entries(failCounts).sort((a, b) => b[1] - a[1])[0];
  $("kpiWeak").textContent = topWeak ? `${topWeak[0]} (${topWeak[1]}×)` : "None — Team Crushing It";

  $("historyBody").innerHTML = items
    .map((item, idx) => {
      const bCls = item.verdict === "READY TO SEND" ? "badge-pass" : item.verdict === "NEEDS QUICK TWEAK" ? "badge-warn" : "badge-fail";
      const prospect = [item.prospect_name, item.prospect_company].filter(Boolean).join(" @ ") || "—";
      return `
        <tr>
          <td>${esc(item.created_at)}</td>
          <td><strong>${esc(item.rep_name)}</strong></td>
          <td>${esc(prospect)}</td>
          <td>${esc(item.mode_label.replace(/^Mode \d: /, ""))}</td>
          <td>${item.duration_sec}s</td>
          <td><strong>${item.overall_score}/100</strong></td>
          <td><span class="badge ${bCls}">${esc(item.verdict)}</span></td>
          <td><button type="button" class="btn-ghost btn-sm view-hist-btn" data-idx="${idx}">View</button></td>
        </tr>`;
    })
    .join("");

  document.querySelectorAll(".view-hist-btn").forEach((b) => {
    b.addEventListener("click", () => {
      const item = state.history[Number(b.dataset.idx)];
      if (!item) return;
      document.querySelector('.tab-btn[data-tab="analyze"]').click();
      renderReport(item);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  initModes();
  initUpload();
  initGeminiKey();
  initCopySlack();
  initPreflight();
  renderRubricPreview();
  renderHistory();
  $("analyzeBtn").addEventListener("click", runAnalysis);
  $("clearHistBtn").addEventListener("click", () => {
    if (!confirm("Clear saved audit history in this browser?")) return;
    localStorage.removeItem(HISTORY_KEY);
    renderHistory();
  });
});
