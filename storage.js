/**
 * StarWell Recording Studio — Local Storage & IndexedDB Persistence
 *
 * Zero-dependency ES module for auto-saving studio recordings in IndexedDB
 * organized by user profile, with profile list and active-profile state in
 * localStorage. Safe to import in SSR/Node environments where browser storage
 * APIs are unavailable.
 */

const DB_NAME = "starwell_studio_recordings_v1";
const DB_VERSION = 1;
const STORE_NAME = "recordings";
const PROFILE_INDEX = "profile";

const PROFILES_STORAGE_KEY = "starwell_studio_profiles_v1";
const ACTIVE_PROFILE_STORAGE_KEY = "starwell_studio_active_profile_v1";
const DEFAULT_PROFILES = ["Dan", "RJ"];
const DEFAULT_ACTIVE_PROFILE = "Dan";

let dbPromise = null;
let memoryProfiles = [...DEFAULT_PROFILES];
let memoryActiveProfile = DEFAULT_ACTIVE_PROFILE;

function hasIndexedDB() {
  try {
    return typeof globalThis !== "undefined" && "indexedDB" in globalThis && globalThis.indexedDB != null;
  } catch {
    return false;
  }
}

function getLocalStorage() {
  try {
    if (typeof globalThis === "undefined" || !("localStorage" in globalThis)) return null;
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function normalizeName(name) {
  if (typeof name !== "string") return "";
  return name.trim().replace(/\s+/g, " ");
}

function dedupeProfiles(list) {
  const seen = new Set();
  const result = [];

  for (const raw of [...DEFAULT_PROFILES, ...(Array.isArray(list) ? list : [])]) {
    const clean = normalizeName(raw);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }

  return result;
}

function toTimestampMs(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (value instanceof Date) {
    const ms = value.getTime();
    return Number.isFinite(ms) ? ms : 0;
  }
  if (typeof value === "string") {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : 0;
  }
  return 0;
}

function generateRecordingId() {
  try {
    if (typeof globalThis !== "undefined" && globalThis.crypto?.randomUUID) {
      return `rec_${globalThis.crypto.randomUUID()}`;
    }
  } catch {
    // Fall back to timestamp + random suffix below.
  }
  return `rec_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function openDatabase() {
  if (!hasIndexedDB()) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    let request;
    try {
      request = globalThis.indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      dbPromise = null;
      reject(err);
      return;
    }

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      const store = db.objectStoreNames.contains(STORE_NAME)
        ? event.target.transaction.objectStore(STORE_NAME)
        : db.createObjectStore(STORE_NAME, { keyPath: "id" });

      if (!store.indexNames.contains(PROFILE_INDEX)) {
        store.createIndex(PROFILE_INDEX, "profile", { unique: false });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      db.onclose = () => {
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error("Failed to open IndexedDB"));
    };

    request.onblocked = () => {
      dbPromise = null;
      reject(new Error("IndexedDB open blocked by another connection"));
    };
  });

  return dbPromise;
}

function runRequest(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

function waitForTransaction(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed"));
  });
}

/**
 * Save a full recording record into IndexedDB and return its id.
 *
 * @param {object} record
 * @returns {Promise<string|null>}
 */
export async function saveRecording(record) {
  if (!record || typeof record !== "object") {
    throw new TypeError("saveRecording(record) requires a recording object");
  }

  const db = await openDatabase();
  if (!db) return null;

  const id = record.id != null && String(record.id).trim() !== ""
    ? String(record.id).trim()
    : generateRecordingId();

  const profile = normalizeName(record.profile) || getActiveProfile();

  const entry = {
    ...record,
    id,
    profile,
    company: typeof record.company === "string" ? record.company : "",
    createdAt: record.createdAt ?? new Date().toISOString(),
    durationSec: Number.isFinite(Number(record.durationSec)) ? Number(record.durationSec) : 0,
    width: Number.isFinite(Number(record.width)) ? Number(record.width) : 0,
    height: Number.isFinite(Number(record.height)) ? Number(record.height) : 0,
    readyForAvatar: Boolean(record.readyForAvatar),
    thumbnailDataUrl: record.thumbnailDataUrl ?? null,
    videoBlob: record.videoBlob ?? null,
    videoExt: typeof record.videoExt === "string" && record.videoExt ? record.videoExt : "webm",
    wavBlob: record.wavBlob ?? null,
    agentPack: record.agentPack ?? null,
  };

  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  const done = waitForTransaction(tx);
  store.put(entry);
  await done;

  return id;
}

/**
 * List all recordings for a profile, sorted newest-first by createdAt.
 *
 * @param {string} profile
 * @returns {Promise<Array<object>>}
 */
export async function listRecordingsByProfile(profile) {
  const cleanProfile = normalizeName(profile);
  if (!cleanProfile) return [];

  const db = await openDatabase();
  if (!db) return [];

  const tx = db.transaction(STORE_NAME, "readonly");
  const index = tx.objectStore(STORE_NAME).index(PROFILE_INDEX);
  const records = await runRequest(index.getAll(IDBKeyRange.only(cleanProfile)));

  if (!Array.isArray(records)) return [];

  return records.sort((a, b) => toTimestampMs(b?.createdAt) - toTimestampMs(a?.createdAt));
}

/**
 * Count saved recordings for a profile.
 *
 * @param {string} profile
 * @returns {Promise<number>}
 */
export async function countRecordingsByProfile(profile) {
  const cleanProfile = normalizeName(profile);
  if (!cleanProfile) return 0;

  const db = await openDatabase();
  if (!db) return 0;

  const tx = db.transaction(STORE_NAME, "readonly");
  const index = tx.objectStore(STORE_NAME).index(PROFILE_INDEX);
  const count = await runRequest(index.count(IDBKeyRange.only(cleanProfile)));

  return Number.isFinite(count) ? count : 0;
}

/**
 * Delete a single recording by id.
 *
 * @param {string} id
 * @returns {Promise<boolean>}
 */
export async function deleteRecording(id) {
  if (id == null || String(id).trim() === "") return false;

  const db = await openDatabase();
  if (!db) return false;

  const tx = db.transaction(STORE_NAME, "readwrite");
  const done = waitForTransaction(tx);
  tx.objectStore(STORE_NAME).delete(String(id).trim());
  await done;

  return true;
}

/**
 * Return the saved user profile list from localStorage (defaulting to ["Dan", "RJ"]).
 *
 * @returns {string[]}
 */
export function getSavedProfiles() {
  const storage = getLocalStorage();
  if (!storage) return [...memoryProfiles];

  try {
    const raw = storage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return [...DEFAULT_PROFILES];
    const parsed = JSON.parse(raw);
    return dedupeProfiles(parsed);
  } catch {
    return [...DEFAULT_PROFILES];
  }
}

/**
 * Add a custom profile name to localStorage if not already present (case-insensitive).
 *
 * @param {string} name
 * @returns {string[]}
 */
export function addSavedProfile(name) {
  const clean = normalizeName(name);
  const current = getSavedProfiles();
  if (!clean) return current;

  const updated = dedupeProfiles([...current, clean]);
  memoryProfiles = updated;

  const storage = getLocalStorage();
  if (storage) {
    try {
      storage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota / privacy-mode errors safely.
    }
  }

  return [...updated];
}

/**
 * Get the active user profile from localStorage (default "Dan").
 *
 * @returns {string}
 */
export function getActiveProfile() {
  const storage = getLocalStorage();
  if (!storage) return memoryActiveProfile;

  try {
    const raw = storage.getItem(ACTIVE_PROFILE_STORAGE_KEY);
    const clean = normalizeName(raw);
    return clean || DEFAULT_ACTIVE_PROFILE;
  } catch {
    return DEFAULT_ACTIVE_PROFILE;
  }
}

/**
 * Persist the active user profile in localStorage and ensure it is in the saved list.
 *
 * @param {string} name
 * @returns {string}
 */
export function setActiveProfile(name) {
  const clean = normalizeName(name) || DEFAULT_ACTIVE_PROFILE;
  memoryActiveProfile = clean;
  addSavedProfile(clean);

  const storage = getLocalStorage();
  if (storage) {
    try {
      storage.setItem(ACTIVE_PROFILE_STORAGE_KEY, clean);
    } catch {
      // Ignore storage quota / privacy-mode errors safely.
    }
  }

  return clean;
}
