const DB_NAME = "baladice_db";
const DB_VERSION = 1;

const DEFAULT_SETTINGS = {
  language: "Português",
  crtEnabled: true,
  soundEnabled: true,
  animSpeed: 1,
};

export function createDefaultProfile(id = "P1", name = null) {
  return {
    id,
    name: name || `Jogador ${id.replace("P", "")}`,
    createdAt: Date.now(),
    stats: {
      runsPlayed: 0,
      runsWon: 0,
      bestAnte: 0,
      bestScore: 0,
      bestHandScore: 0,
      totalHandsPlayed: 0,
      totalRerolls: 0,
    },
    completedModes: [],
    unlockToken: null,
    unlockedPowerUps: [],
    discoveredHands: {},
    settings: { ...DEFAULT_SETTINGS },
  };
}

let dbPromise = null;

export function openDatabase() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains("profiles")) {
        db.createObjectStore("profiles", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("activeRuns")) {
        db.createObjectStore("activeRuns", { keyPath: "profileId" });
      }
      if (!db.objectStoreNames.contains("runHistory")) {
        const historyStore = db.createObjectStore("runHistory", {
          keyPath: "id",
          autoIncrement: true,
        });
        historyStore.createIndex("byProfile", "profileId", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Failed to open IndexedDB"));
  });

  return dbPromise;
}

async function runTx(storeName, mode, operation) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let resultValue;

    const req = operation(store);
    if (req && typeof req === "object" && "onsuccess" in req) {
      req.onsuccess = () => {
        resultValue = req.result;
      };
    }

    tx.oncomplete = () => resolve(resultValue);
    tx.onerror = () => reject(tx.error || new Error(`IndexedDB tx error in ${storeName}`));
    tx.onabort = () => reject(tx.error || new Error(`IndexedDB tx aborted in ${storeName}`));
  });
}

export async function ensureDefaultProfiles() {
  const existing = await getAllProfiles();
  if (existing.length > 0) return existing;

  const p1 = createDefaultProfile("P1", "Jogador 1");
  await saveProfile(p1);
  return [p1];
}

export async function getAllProfiles() {
  try {
    const list = await runTx("profiles", "readonly", (store) => store.getAll());
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export async function getProfile(profileId) {
  try {
    const profile = await runTx("profiles", "readonly", (store) => store.get(profileId));
    if (!profile) return null;
    const completed = Array.isArray(profile.completedModes) ? [...profile.completedModes] : [];
    // Backwards compatibility if a legacy save won a run before progressive modes existed
    if (completed.length === 0 && (profile.stats?.runsWon || 0) > 0) {
      completed.push("easy");
    }
    return {
      ...createDefaultProfile(profile.id, profile.name),
      ...profile,
      stats: { ...createDefaultProfile().stats, ...(profile.stats || {}) },
      settings: { ...DEFAULT_SETTINGS, ...(profile.settings || {}) },
      completedModes: completed,
      unlockToken: profile.unlockToken || null,
      unlockedPowerUps: Array.isArray(profile.unlockedPowerUps) ? profile.unlockedPowerUps : [],
      discoveredHands: profile.discoveredHands || {},
    };
  } catch {
    return null;
  }
}

export async function saveProfile(profile) {
  try {
    await runTx("profiles", "readwrite", (store) => store.put(profile));
    return true;
  } catch {
    return false;
  }
}

export async function getActiveRun(profileId) {
  try {
    const record = await runTx("activeRuns", "readonly", (store) => store.get(profileId));
    return record ? record.runState : null;
  } catch {
    return null;
  }
}

export async function saveActiveRun(profileId, runState) {
  try {
    await runTx("activeRuns", "readwrite", (store) =>
      store.put({
        profileId,
        runState,
        updatedAt: Date.now(),
      })
    );
    return true;
  } catch {
    return false;
  }
}

export async function clearActiveRun(profileId) {
  try {
    await runTx("activeRuns", "readwrite", (store) => store.delete(profileId));
    return true;
  } catch {
    return false;
  }
}

export async function recordRunHistory(entry) {
  try {
    await runTx("runHistory", "readwrite", (store) =>
      store.add({
        ...entry,
        timestamp: entry.timestamp || Date.now(),
      })
    );
    return true;
  } catch {
    return false;
  }
}

export async function getRunHistory(profileId, limit = 20) {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("runHistory", "readonly");
      const store = tx.objectStore("runHistory");
      const idx = store.index("byProfile");
      const req = idx.getAll(profileId);
      req.onsuccess = () => {
        const items = Array.isArray(req.result) ? req.result : [];
        items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        resolve(items.slice(0, limit));
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function resetProfileProgress(profileId) {
  try {
    const existing = await getProfile(profileId);
    const fresh = createDefaultProfile(profileId, existing?.name);
    if (existing?.settings) {
      fresh.settings = { ...existing.settings };
    }
    await saveProfile(fresh);
    await clearActiveRun(profileId);

    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("runHistory", "readwrite");
      const store = tx.objectStore("runHistory");
      const idx = store.index("byProfile");
      const req = idx.openCursor(profileId);
      req.onsuccess = (ev) => {
        const cursor = ev.target.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return fresh;
  } catch {
    return createDefaultProfile(profileId);
  }
}
