import axios from "axios";
import {
  enqueueActionItem,
  getQueuedActions,
  removeQueuedAction,
  getActiveScopeUserId,
} from "./offlineCache";

const API_BASE = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
const MAX_CONCURRENT_REQUESTS = 6;
const MAX_RETRY_ATTEMPTS = 3;

// Network State Store: 'online' | 'slow' | 'reconnecting' | 'offline'
let networkState = {
  status: typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "online",
  avgLatencyMs: 0,
  isSyncingQueue: false,
  pendingCount: 0,
  lastUpdated: Date.now(),
};

const listeners = new Set();
const inFlightGets = new Map();
let activeRequestCount = 0;
const requestWaitQueue = [];
let healthProbeTimer = null;
let installedOnAxios = false;

function notifyListeners() {
  const snapshot = { ...networkState };
  listeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // Ignore subscriber errors
    }
  });
}

export function getNetworkState() {
  return { ...networkState };
}

export function subscribeNetworkState(cb) {
  listeners.add(cb);
  cb({ ...networkState });
  return () => listeners.delete(cb);
}

function updateNetworkStatus(patch) {
  const next = { ...networkState, ...patch, lastUpdated: Date.now() };
  if (
    next.status === networkState.status &&
    next.isSyncingQueue === networkState.isSyncingQueue &&
    next.pendingCount === networkState.pendingCount &&
    Math.abs(next.avgLatencyMs - networkState.avgLatencyMs) < 200
  ) {
    return;
  }
  networkState = next;
  notifyListeners();
}

export function recordObservedLatency(durationMs) {
  if (!Number.isFinite(durationMs) || durationMs <= 0) return;
  const smoothed =
    networkState.avgLatencyMs === 0
      ? durationMs
      : Math.round(networkState.avgLatencyMs * 0.7 + durationMs * 0.3);

  const nextStatus =
    typeof navigator !== "undefined" && !navigator.onLine
      ? "offline"
      : smoothed > 2500
      ? "slow"
      : "online";

  updateNetworkStatus({ avgLatencyMs: smoothed, status: nextStatus });
}

function acquireSlot() {
  if (activeRequestCount < MAX_CONCURRENT_REQUESTS) {
    activeRequestCount += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    requestWaitQueue.push(() => {
      activeRequestCount += 1;
      resolve();
    });
  });
}

function releaseSlot() {
  activeRequestCount = Math.max(0, activeRequestCount - 1);
  if (requestWaitQueue.length > 0 && activeRequestCount < MAX_CONCURRENT_REQUESTS) {
    const next = requestWaitQueue.shift();
    if (next) next();
  }
}

export function isRetryableError(error) {
  if (!error) return false;
  if (error.code === "ERR_CANCELED" || error.name === "CanceledError" || error.name === "AbortError") {
    return false;
  }

  const status = error.response?.status;
  // Never retry client validation / auth / not-found errors
  if (status && status >= 400 && status < 500 && status !== 408 && status !== 429) {
    return false;
  }

  // Retry network errors, timeouts, 408, 429, and 5xx transient server errors
  if (!error.response || error.code === "ECONNABORTED" || error.code === "ERR_NETWORK") {
    return true;
  }
  return status === 408 || status === 429 || (status >= 500 && status <= 599);
}

export function computeBackoffDelay(attempt) {
  const base = 500 * Math.pow(2, attempt); // 500ms, 1000ms, 2000ms
  const jitter = Math.floor(Math.random() * 350);
  return base + jitter;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runHealthProbe() {
  try {
    const start = Date.now();
    await axios.get(`${API_BASE}/`, {
      timeout: 4500,
      __skipResilience: true,
    });
    recordObservedLatency(Date.now() - start);
    if (healthProbeTimer) {
      clearInterval(healthProbeTimer);
      healthProbeTimer = null;
    }
    flushOfflineQueue();
    window.dispatchEvent(new CustomEvent("ce-network-resync"));
  } catch {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      updateNetworkStatus({ status: "offline" });
    }
  }
}

function scheduleHealthProbe() {
  if (healthProbeTimer) return;
  healthProbeTimer = setInterval(runHealthProbe, 8000);
}

export async function queueOfflineMutation({ type, method = "post", url, data = {}, headers = {} }) {
  const userId = getActiveScopeUserId();
  if (!userId) return null;

  const opId = `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await enqueueActionItem({
    opId,
    userId,
    type,
    method,
    url,
    data,
    headers,
  });
  const all = await getQueuedActions(userId);
  updateNetworkStatus({ pendingCount: all.length });
  scheduleHealthProbe();
  return opId;
}

export async function flushOfflineQueue() {
  const userId = getActiveScopeUserId();
  if (!userId || (typeof navigator !== "undefined" && !navigator.onLine)) return;

  const queued = await getQueuedActions(userId);
  if (queued.length === 0) {
    updateNetworkStatus({ isSyncingQueue: false, pendingCount: 0 });
    return;
  }

  updateNetworkStatus({ isSyncingQueue: true, pendingCount: queued.length });
  const token = localStorage.getItem("token");

  for (const item of queued) {
    try {
      await axios({
        method: item.method,
        url: item.url.startsWith("http") ? item.url : `${API_BASE}${item.url}`,
        data: item.data,
        headers: {
          ...(item.headers || {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          "X-Idempotency-Key": item.opId,
        },
        timeout: 15000,
        __skipResilience: true,
      });
      await removeQueuedAction(item.opId);
    } catch (err) {
      const status = err?.response?.status;
      if (status && status >= 400 && status < 500 && status !== 429) {
        // Permanent client error: drop item rather than retrying forever
        await removeQueuedAction(item.opId);
      } else {
        break; // Stop flushing until connectivity stabilizes
      }
    }
  }

  const remaining = await getQueuedActions(userId);
  updateNetworkStatus({ isSyncingQueue: false, pendingCount: remaining.length });
  if (remaining.length === 0) {
    window.dispatchEvent(new CustomEvent("ce-offline-queue-synced"));
  }
}

export function attachResilientInterceptors(instance) {
  if (!instance || instance.__ceResilientAttached) return instance;
  instance.__ceResilientAttached = true;

  // Wrap instance.request with concurrency limiting, GET deduplication & exponential backoff retry
  const rawRequest = instance.request.bind(instance);

  instance.request = async function resilientRequest(configOrUrl, maybeConfig) {
    const config =
      typeof configOrUrl === "string"
        ? { ...(maybeConfig || {}), url: configOrUrl }
        : { ...(configOrUrl || {}) };

    if (config.__skipResilience) {
      return rawRequest(config);
    }

    if (!config.timeout) {
      config.timeout = 20000;
    }

    const method = (config.method || "get").toLowerCase();
    const isIdempotent = method === "get" || method === "head";
    const fullUrl = config.baseURL
      ? `${config.baseURL.replace(/\/$/, "")}/${String(config.url || "").replace(/^\//, "")}`
      : String(config.url || "");
    const paramStr = config.params ? JSON.stringify(config.params) : "";
    const dedupeKey = isIdempotent && !config.signal ? `${method}:${fullUrl}:${paramStr}` : null;

    if (dedupeKey && inFlightGets.has(dedupeKey)) {
      return inFlightGets.get(dedupeKey);
    }

    const executeWithRetry = async () => {
      await acquireSlot();
      try {
        const maxRetries = isIdempotent ? MAX_RETRY_ATTEMPTS : 1;
        let lastErr;

        for (let attempt = 0; attempt <= maxRetries; attempt++) {
          const startedAt = Date.now();
          try {
            const response = await rawRequest(config);
            recordObservedLatency(Date.now() - startedAt);
            return response;
          } catch (err) {
            lastErr = err;
            const canRetry =
              attempt < maxRetries &&
              isRetryableError(err) &&
              (typeof navigator === "undefined" || navigator.onLine);

            if (!canRetry) {
              if (!err?.response && typeof navigator !== "undefined" && !navigator.onLine) {
                updateNetworkStatus({ status: "offline" });
                scheduleHealthProbe();
              } else if (isRetryableError(err)) {
                updateNetworkStatus({ status: "reconnecting" });
                scheduleHealthProbe();
              }
              throw err;
            }

            updateNetworkStatus({ status: "reconnecting" });
            await sleep(computeBackoffDelay(attempt));
          }
        }
        throw lastErr;
      } finally {
        releaseSlot();
      }
    };

    const promise = executeWithRetry().finally(() => {
      if (dedupeKey) inFlightGets.delete(dedupeKey);
    });

    if (dedupeKey) {
      inFlightGets.set(dedupeKey, promise);
    }
    return promise;
  };

  return instance;
}

export function installResilientAxios() {
  if (installedOnAxios) return;
  installedOnAxios = true;

  attachResilientInterceptors(axios);

  const originalCreate = axios.create.bind(axios);
  axios.create = function resilientCreate(...args) {
    const config = args[0] || {};
    if (!config.timeout) {
      config.timeout = 20000;
    }
    args[0] = config;
    const instance = originalCreate(...args);
    return attachResilientInterceptors(instance);
  };

  if (typeof window !== "undefined") {
    window.addEventListener("online", () => {
      updateNetworkStatus({ status: "reconnecting" });
      runHealthProbe();
    });
    window.addEventListener("offline", () => {
      updateNetworkStatus({ status: "offline" });
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        flushOfflineQueue();
        window.dispatchEvent(new CustomEvent("ce-network-resync"));
      }
    });
  }
}
