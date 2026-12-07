import React, { useState, useEffect, useRef } from "react";

export default function PullToRefresh({ children }) {
  const [pullDist, setPullDist] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const touchStartY = useRef(0);
  const isDragging = useRef(false);

  useEffect(() => {
    const handleTouchStart = (e) => {
      // Only track touch start if we are at the very top of the page
      if (window.scrollY <= 0 && !isRefreshing) {
        touchStartY.current = e.touches[0].clientY;
        isDragging.current = true;
      } else {
        isDragging.current = false;
      }
    };

    const handleTouchMove = (e) => {
      if (!isDragging.current || isRefreshing) return;
      const currentY = e.touches[0].clientY;
      const deltaY = currentY - touchStartY.current;

      // If user scrolls down or moves up, cancel pull-to-refresh immediately to allow normal page scrolling
      if (deltaY <= 0 || window.scrollY > 0) {
        setPullDist(0);
        isDragging.current = false;
        return;
      }

      // Smooth resistance damping (Instagram style)
      const damped = Math.min(Math.pow(deltaY, 0.75) * 1.5, 100);
      setPullDist(damped);
    };

    const handleTouchEnd = () => {
      if (!isDragging.current || isRefreshing) return;
      isDragging.current = false;

      if (pullDist > 65) {
        setIsRefreshing(true);
        setPullDist(60);
        // Single unified refresh reload
        setTimeout(() => {
          window.location.reload();
        }, 500);
      } else {
        setPullDist(0);
      }
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [pullDist, isRefreshing]);

  return (
    <div style={{ position: "relative", minHeight: "100vh", overflowY: "visible", WebkitOverflowScrolling: "touch" }}>
      {/* Single Unified Instagram-Style Refresh Indicator */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: `${pullDist}px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          transition: isDragging.current ? "none" : "height 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 99999,
          pointerEvents: "none",
          background: "transparent"
        }}
      >
        {pullDist > 15 && (
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              background: "rgba(15, 15, 25, 0.95)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              boxShadow: "0 4px 14px rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${pullDist * 3.6}deg)`,
              transition: isRefreshing ? "transform 0.4s linear" : "none"
            }}
          >
            <div
              style={{
                width: "16px",
                height: "16px",
                border: "2px solid rgba(255,255,255,0.25)",
                borderTopColor: "#6366f1",
                borderRadius: "50%",
                animation: isRefreshing ? "ce-spin 0.5s linear infinite" : "none"
              }}
            />
          </div>
        )}
      </div>

      {/* Main App Content - fully scrollable */}
      <div
        style={{
          transform: `translateY(${pullDist > 0 ? pullDist * 0.4 : 0}px)`,
          transition: isDragging.current ? "none" : "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          overflowY: "visible"
        }}
      >
        {children}
      </div>

      <style>{`
        @keyframes ce-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
