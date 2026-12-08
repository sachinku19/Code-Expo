import React, { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import "./MobilePullToRefresh.css";

const BLOCKED_SELECTOR =
  'canvas, .monaco-editor, .ce-drawer-sidebar, .ce-modal-overlay, .ce-meet-lobby-overlay, .ce-direct-messages-layout, .chat-message-board, .conversations-list, .ce-editor-page, input, textarea, select, [contenteditable="true"]';
const PULL_DEADZONE = 26;
const TRIGGER_DISTANCE = 76;
const MAX_PULL = 104;

function hasScrolledAncestor(target) {
  if (typeof window !== "undefined") {
    if (window.scrollY > 0.5) return true;
    const se = document.scrollingElement;
    if (se && se.scrollTop > 0.5) return true;
  }
  let el = target instanceof Element ? target : target?.parentElement || null;
  while (el && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
      el.scrollHeight > el.clientHeight + 1 &&
      el.scrollTop > 0.5
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

function isHomeFeedActive() {
  if (typeof document === "undefined") return false;
  return (
    document.body.classList.contains("feed-layout-active-body") ||
    Boolean(document.querySelector(".feed-layout-active"))
  );
}

export default function MobilePullToRefresh() {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const isPullingRef = useRef(false);
  const isCancelledRef = useRef(false);
  const isRefreshingRef = useRef(false);
  const pullDistanceRef = useRef(0);

  useEffect(() => {
    const onTouchStart = (e) => {
      if (isRefreshingRef.current) return;
      if (window.innerWidth > 768 || !isHomeFeedActive()) {
        isCancelledRef.current = true;
        return;
      }
      if (!e.touches || e.touches.length !== 1) {
        isCancelledRef.current = true;
        return;
      }

      const target = e.target;
      const targetEl = target instanceof Element ? target : target?.parentElement;
      if (targetEl && targetEl.closest(BLOCKED_SELECTOR)) {
        isCancelledRef.current = true;
        return;
      }

      if (hasScrolledAncestor(target)) {
        isCancelledRef.current = true;
        return;
      }

      startXRef.current = e.touches[0].clientX;
      startYRef.current = e.touches[0].clientY;
      isPullingRef.current = false;
      isCancelledRef.current = false;
    };

    const onTouchMove = (e) => {
      if (isRefreshingRef.current || isCancelledRef.current) return;
      if (window.innerWidth > 768 || !e.touches || e.touches.length !== 1) return;

      const dx = e.touches[0].clientX - startXRef.current;
      const dy = e.touches[0].clientY - startYRef.current;

      if (!isPullingRef.current) {
        if (dy <= 0 || Math.abs(dx) > Math.abs(dy)) {
          isCancelledRef.current = true;
          return;
        }
        if (dy <= PULL_DEADZONE) return;
        if (dy < Math.abs(dx) * 1.5 || hasScrolledAncestor(e.target)) {
          isCancelledRef.current = true;
          return;
        }
        isPullingRef.current = true;
      }

      if (e.cancelable) {
        e.preventDefault();
      }

      const damped = Math.min(Math.max(0, (dy - PULL_DEADZONE) * 0.4), MAX_PULL);
      pullDistanceRef.current = damped;
      setPullDistance(damped);
    };

    const onTouchEnd = () => {
      if (!isPullingRef.current || isRefreshingRef.current) {
        isPullingRef.current = false;
        isCancelledRef.current = false;
        return;
      }

      const finalPull = pullDistanceRef.current;
      isPullingRef.current = false;
      isCancelledRef.current = false;

      if (finalPull >= TRIGGER_DISTANCE) {
        isRefreshingRef.current = true;
        setIsRefreshing(true);
        setPullDistance(TRIGGER_DISTANCE);
        try {
          if (navigator.vibrate) navigator.vibrate(12);
        } catch {
          // Ignore vibration errors
        }
        setTimeout(() => {
          window.location.reload();
        }, 260);
      } else {
        pullDistanceRef.current = 0;
        setPullDistance(0);
      }
    };

    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("touchcancel", onTouchEnd);
    };
  }, []);

  if (!isRefreshing && pullDistance <= 0) return null;

  const ready = pullDistance >= TRIGGER_DISTANCE;
  const progress = Math.min(pullDistance / TRIGGER_DISTANCE, 1);
  const translateY = isRefreshing ? 14 : pullDistance - 42;

  return (
    <div
      className={`ce-mobile-ptr-pill ${ready ? "ready" : ""} ${isRefreshing ? "refreshing" : ""}`}
      style={{
        transform: `translate3d(-50%, ${translateY}px, 0)`,
        opacity: isRefreshing ? 1 : Math.min(progress * 1.15, 1),
      }}
      aria-live="polite"
    >
      <span className="ce-mobile-ptr-icon-wrap">
        <RefreshCw
          size={15}
          className={isRefreshing ? "ce-ptr-spin" : ""}
          style={!isRefreshing ? { transform: `rotate(${Math.round(progress * 270)}deg)` } : undefined}
        />
      </span>
      <span className="ce-mobile-ptr-label">
        {isRefreshing ? "Refreshing..." : ready ? "Release to refresh" : "Pull to refresh"}
      </span>
    </div>
  );
}
