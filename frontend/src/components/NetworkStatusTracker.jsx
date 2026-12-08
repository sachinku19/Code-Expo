import React, { useState, useEffect, useRef } from "react";
import { Wifi, WifiOff, RefreshCw, X } from "lucide-react";
import { subscribeNetworkState } from "../utils/networkManager";

const NetworkStatusTracker = () => {
  const [netState, setNetState] = useState({
    status: navigator.onLine ? "online" : "offline",
    isSyncingQueue: false,
    pendingCount: 0,
  });
  const [showBanner, setShowBanner] = useState(false);
  const [bannerType, setBannerType] = useState("online"); // 'online' | 'offline' | 'reconnecting' | 'slow' | 'syncing'
  const prevStatusRef = useRef(netState.status);
  const hideTimerRef = useRef(null);

  useEffect(() => {
    const unsubscribe = subscribeNetworkState((next) => {
      setNetState(next);
      const prev = prevStatusRef.current;
      prevStatusRef.current = next.status;

      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }

      if (next.isSyncingQueue) {
        setBannerType("syncing");
        setShowBanner(true);
        return;
      }

      if (next.status === "offline") {
        setBannerType("offline");
        setShowBanner(true);
      } else if (next.status === "reconnecting") {
        setBannerType("reconnecting");
        setShowBanner(true);
      } else if (next.status === "slow") {
        setBannerType("slow");
        setShowBanner(true);
        hideTimerRef.current = setTimeout(() => setShowBanner(false), 3500);
      } else if (next.status === "online" && (prev === "offline" || prev === "reconnecting")) {
        setBannerType("online");
        setShowBanner(true);
        hideTimerRef.current = setTimeout(() => setShowBanner(false), 3000);
      } else if (next.status === "online") {
        setShowBanner(false);
      }
    });

    return () => {
      unsubscribe();
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  if (!showBanner) return null;

  const isOfflineMode = bannerType === "offline";
  const isWarning = bannerType === "reconnecting" || bannerType === "slow" || bannerType === "syncing";

  const label =
    bannerType === "offline"
      ? `Offline mode${netState.pendingCount > 0 ? ` • ${netState.pendingCount} queued` : " • Showing cached content"}`
      : bannerType === "reconnecting"
      ? "Reconnecting..."
      : bannerType === "syncing"
      ? `Syncing ${netState.pendingCount || ""} pending changes...`
      : bannerType === "slow"
      ? "Slow connection • Optimizing media"
      : "Back online";

  return (
    <div className={`ce-network-status-banner ${isOfflineMode ? "offline" : isWarning ? "warning" : "online"}`}>
      <style>{`
        .ce-network-status-banner {
          position: fixed;
          top: 14px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 999999;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 14px;
          border-radius: 999px;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          font-family: 'Outfit', 'Inter', sans-serif;
          font-size: 0.78rem;
          font-weight: 600;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.32);
          animation: ceBannerSlideIn 0.25s ease-out forwards;
          max-width: 92vw;
          white-space: nowrap;
        }
        .ce-network-status-banner.offline {
          background: rgba(23, 15, 18, 0.92);
          border: 1px solid rgba(239, 68, 68, 0.45);
          color: #fca5a5;
        }
        .ce-network-status-banner.warning {
          background: rgba(23, 20, 14, 0.92);
          border: 1px solid rgba(245, 158, 11, 0.45);
          color: #fcd34d;
        }
        .ce-network-status-banner.online {
          background: rgba(12, 24, 20, 0.92);
          border: 1px solid rgba(16, 185, 129, 0.45);
          color: #6ee7b7;
        }
        .ce-network-close-btn {
          background: transparent;
          border: none;
          color: inherit;
          cursor: pointer;
          padding: 2px;
          opacity: 0.75;
          display: inline-flex;
        }
        @keyframes ceBannerSlideIn {
          from { opacity: 0; transform: translate(-50%, -14px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
      `}</style>

      {isOfflineMode ? (
        <WifiOff size={15} />
      ) : isWarning ? (
        <RefreshCw size={14} className="animate-spin" />
      ) : (
        <Wifi size={15} />
      )}
      <span>{label}</span>
      <button
        type="button"
        className="ce-network-close-btn"
        onClick={() => setShowBanner(false)}
        aria-label="Dismiss banner"
      >
        <X size={13} />
      </button>
    </div>
  );
};

export default NetworkStatusTracker;
