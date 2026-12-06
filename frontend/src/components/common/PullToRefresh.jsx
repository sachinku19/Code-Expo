import React, { useState, useEffect, useRef } from "react";

export default function PullToRefresh({ children }) {
  const [pullDist, setPullDist] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const touchStartY = useRef(0);
  const isDragging = useRef(false);

  useEffect(() => {
    const handleTouchStart = (e) => {
      if (window.scrollY <= 0 && !isRefreshing) {
        touchStartY.current = e.touches[0].clientY;
        isDragging.current = true;
      }
    };

    const handleTouchMove = (e) => {
      if (!isDragging.current || isRefreshing) return;
      const currentY = e.touches[0].clientY;
      const deltaY = currentY - touchStartY.current;

      if (deltaY > 0 && window.scrollY <= 0) {
        // Apply smooth resistance damping (Instagram style)
        const damped = Math.min(Math.pow(deltaY, 0.75) * 1.5, 120);
        setPullDist(damped);
      } else {
        setPullDist(0);
        isDragging.current = false;
      }
    };

    const handleTouchEnd = () => {
      if (!isDragging.current || isRefreshing) return;
      isDragging.current = false;

      if (pullDist > 70) {
        setIsRefreshing(true);
        setPullDist(70);
        // Trigger smooth refresh (Instagram style reload)
        setTimeout(() => {
          window.location.reload();
        }, 600);
      } else {
        setPullDist(0);
      }
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [pullDist, isRefreshing]);

  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      {/* Instagram-style pull-to-refresh indicator spinner */}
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
          transition: isDragging.current ? "none" : "height 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          zIndex: 99999,
          pointerEvents: "none",
          background: "transparent"
        }}
      >
        {pullDist > 15 && (
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              background: "rgba(20, 20, 30, 0.9)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${pullDist * 3.6}deg)`,
              transition: isRefreshing ? "transform 0.6s linear" : "none"
            }}
          >
            <div
              style={{
                width: "18px",
                height: "18px",
                border: "2px solid rgba(255,255,255,0.2)",
                borderTopColor: "#6366f1",
                borderRadius: "50%",
                animation: isRefreshing ? "ce-spin 0.6s linear infinite" : "none"
              }}
            />
          </div>
        )}
      </div>

      {/* Main content pushed down slightly when pulling */}
      <div
        style={{
          transform: `translateY(${pullDist > 0 ? pullDist * 0.4 : 0}px)`,
          transition: isDragging.current ? "none" : "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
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
