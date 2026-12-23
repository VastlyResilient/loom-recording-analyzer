/*
 * StarWell Google Drive Direct Sync Helper
 * Supports:
 *  1. Direct link to Bobby's verified StarWell_Avatars Drive folder (zero setup)
 *  2. Optional 1-click silent background upload via a Google Apps Script Web App URL
 *     (stored in localStorage or passed via ?driveHook=... query parameter so Dan & RJ
 *      don't even need to paste anything — Bobby can send them 1 pre-configured link!)
 */

export const BOBBY_DRIVE_FOLDER_URL =
  "https://drive.google.com/drive/folders/1j17RALKyoKp9IH5IqIMJOIJtkZ2j4Ycs";

const WEBHOOK_KEY = "starwell_drive_webhook_url_v1";

export function getDriveWebhookUrl() {
  if (typeof window === "undefined") return "";
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = (params.get("driveHook") || "").trim();
    if (fromQuery) {
      localStorage.setItem(WEBHOOK_KEY, fromQuery);
      return fromQuery;
    }
    return (localStorage.getItem(WEBHOOK_KEY) || "").trim();
  } catch {
    return "";
  }
}

export function setDriveWebhookUrl(url) {
  if (typeof localStorage === "undefined") return;
  const clean = (url || "").trim();
  if (clean) localStorage.setItem(WEBHOOK_KEY, clean);
  else localStorage.removeItem(WEBHOOK_KEY);
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || "").split(",")[1] || "");
    reader.onerror = () => reject(new Error("Could not read file for Drive upload."));
    reader.readAsDataURL(blob);
  });
}

/**
 * Uploads recording bundle directly to Bobby's Google Drive via configured Apps Script Web App.
 */
export async function uploadBundleToDriveWebhook(rec, officePortraitBlob = null, onProgress = null) {
  const hook = getDriveWebhookUrl();
  if (!hook) return { uploaded: false, reason: "no_webhook" };

  const slug = `${rec.profile.replace(/[^a-zA-Z0-9]+/g, "_")}_${(rec.company || "Take").replace(/[^a-zA-Z0-9]+/g, "_")}_${new Date(rec.createdAt).toISOString().slice(0, 10)}`;
  const files = [];

  if (rec.agentPack) {
    files.push({
      name: `${slug}_agent_map.json`,
      mimeType: "application/json",
      dataBase64: btoa(unescape(encodeURIComponent(JSON.stringify(rec.agentPack, null, 2)))),
    });
  }
  if (rec.anchorBlob) {
    onProgress?.("Preparing 1080p anchor portrait...");
    files.push({ name: `${slug}_best_anchor.png`, mimeType: "image/png", dataBase64: await blobToBase64(rec.anchorBlob) });
  }
  if (officePortraitBlob) {
    files.push({ name: `${slug}_executive_office.png`, mimeType: "image/png", dataBase64: await blobToBase64(officePortraitBlob) });
  }
  if (rec.wavBlob && rec.wavBlob.size < 25 * 1024 * 1024) {
    onProgress?.("Uploading 44.1kHz voice WAV...");
    files.push({ name: `${slug}_voice_44k.wav`, mimeType: "audio/wav", dataBase64: await blobToBase64(rec.wavBlob) });
  }
  if (rec.videoBlob && rec.videoBlob.size < 35 * 1024 * 1024) {
    onProgress?.("Uploading raw 1080p video to Bobby's Drive...");
    files.push({
      name: `${slug}.${rec.videoExt || "mp4"}`,
      mimeType: rec.videoBlob.type || "video/mp4",
      dataBase64: await blobToBase64(rec.videoBlob),
    });
  }

  onProgress?.("Syncing to MyDrive/StarWell_Avatars/raw_takes...");
  const res = await fetch(hook, {
    method: "POST",
    mode: "no-cors", // Google Apps Script Web Apps accept no-cors POST cleanly from GitHub Pages
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      rootFolderId: "1j17RALKyoKp9IH5IqIMJOIJtkZ2j4Ycs",
      profile: rec.profile,
      takeSlug: slug,
      files,
    }),
  });
  return { uploaded: true, status: res.type };
}

export const APPS_SCRIPT_TEMPLATE = `// Paste into script.google.com -> Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone)
function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var root = DriveApp.getFolderById(data.rootFolderId || "1j17RALKyoKp9IH5IqIMJOIJtkZ2j4Ycs");
  var raw = getOrCreate_(root, "raw_takes");
  var rep = getOrCreate_(raw, data.profile || "Team");
  var take = getOrCreate_(rep, data.takeSlug || ("take_" + Date.now()));
  (data.files || []).forEach(function(f) {
    var blob = Utilities.newBlob(Utilities.base64Decode(f.dataBase64), f.mimeType, f.name);
    take.createFile(blob);
  });
  return ContentService.createTextOutput(JSON.stringify({ ok: true, folderUrl: take.getUrl() }))
    .setMimeType(ContentService.MimeType.JSON);
}
function getOrCreate_(parent, name) {
  var it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}`;
