/**
 * User-scoped IndexedDB offline cache & persistent action queue.
 * - Scopes every cached entry to the authenticated userId so private data
 *   is never leaked across accounts.
 * - Provides stale-while-revalidate helpers and safe cleanup on logout.
 */

const DB_NAME = "codeexpo_offline_v1";
const DB_VERSION = 1;
const CACHE_STORE = "cache";
const QUEUE_STORE = "actionQueue";

let dbPromise = null;

function openDB() {
  if (typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(CACHE_STORE)) {
          const store = db.createObjectStore(CACHE_STORE, { keyPath: "fullKey" });
          store.createIndex("byUser", "userId", { unique: false });
          store.createIndex("byUpdatedAt", "updatedAt", { unique: false });
        }
        if (!db.objectStoreNames.contains(QUEUE_STORE)) {
          const qStore = db.createObjectStore(QUEUE_STORE, { keyPath: "opId" });
          qStore.createIndex("byUser", "userId", { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export function getActiveScopeUserId() {
  try {
    const raw = localStorage.getItem("user");
    if (!raw || raw === "null" || raw === "undefined") return null;
    const parsed = JSON.parse(raw);
    return parsed?.id || parsed?._id || null;
  } catch {
    return null;
  }
}

export async function setCachedData(namespace, key, value, { userId, ttlMs = 15 * 60 * 1000 } = {}) {
  const uid = userId || getActiveScopeUserId();
  if (!uid) return false;

  const db = await openDB();
  if (!db) return false;

  const fullKey = `${uid}::${namespace}::${key}`;
  const now = Date.now();
  const record = {
    fullKey,
    userId: String(uid),
    namespace,
    key,
    value,
    updatedAt: now,
    expiresAt: now + ttlMs,
  };

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(CACHE_STORE, "readwrite");
      tx.objectStore(CACHE_STORE).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function getCachedData(namespace, key, { userId, allowStale = true } = {}) {
  const uid = userId || getActiveScopeUserId();
  if (!uid) return null;

  const db = await openDB();
  if (!db) return null;

  const fullKey = `${uid}::${namespace}::${key}`;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(CACHE_STORE, "readonly");
      const req = tx.objectStore(CACHE_STORE).get(fullKey);
      req.onsuccess = () => {
        const rec = req.result;
        if (!rec) return resolve(null);
        const isExpired = Date.now() > rec.expiresAt;
        if (isExpired && !allowStale) return resolve(null);
        resolve({
          value: rec.value,
          isStale: isExpired,
          updatedAt: rec.updatedAt,
        });
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function clearUserCaches(userId) {
  const db = await openDB();
  if (!db) return;

  const uid = userId ? String(userId) : null;

  const clearStore = (storeName) =>
    new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, "readwrite");
        const store = tx.objectStore(storeName);
        if (!uid) {
          store.clear();
        } else {
          const index = store.index("byUser");
          const req = index.openCursor(IDBKeyRange.only(uid));
          req.onsuccess = (e) => {
            const cursor = e.target.result;
            if (cursor) {
              cursor.delete();
              cursor.continue();
            }
          };
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });

  await Promise.all([clearStore(CACHE_STORE), clearStore(QUEUE_STORE)]);
}

export async function enqueueActionItem(action) {
  const uid = action?.userId || getActiveScopeUserId();
  if (!uid || !action?.opId) return false;

  const db = await openDB();
  if (!db) return false;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(QUEUE_STORE, "readwrite");
      tx.objectStore(QUEUE_STORE).put({
        ...action,
        userId: String(uid),
        createdAt: action.createdAt || Date.now(),
        retries: action.retries || 0,
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function getQueuedActions(userId) {
  const uid = userId || getActiveScopeUserId();
  if (!uid) return [];

  const db = await openDB();
  if (!db) return [];

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(QUEUE_STORE, "readonly");
      const index = tx.objectStore(QUEUE_STORE).index("byUser");
      const req = index.getAll(IDBKeyRange.only(String(uid)));
      req.onsuccess = () => {
        const list = Array.isArray(req.result) ? req.result : [];
        list.sort((a, b) => a.createdAt - b.createdAt);
        resolve(list);
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function removeQueuedAction(opId) {
  if (!opId) return;
  const db = await openDB();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(QUEUE_STORE, "readwrite");
      tx.objectStore(QUEUE_STORE).delete(opId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
