import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronRight,
  Layers
} from "lucide-react";
import "./MobileHero.css";

export default function MobileHero({ user, totalUser }) {
  const navigate = useNavigate();

  const handlePrimaryClick = () => {
    if (user) {
      navigate(user?.role === "admin" ? "/admin" : "/dashboard");
    } else {
      navigate("/register");
    }
  };

  const handleSecondaryClick = () => {
    const el = document.getElementById("editor-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="mobile-hero-section" id="hero" aria-labelledby="mobile-hero-title">
      {/* Subtle atmospheric grid & radial glow */}
      <div className="mobile-hero-backdrop" aria-hidden="true">
        <div className="mobile-hero-glow amber" />
        <div className="mobile-hero-glow indigo" />
        <div className="mobile-hero-dot-grid" />
      </div>

      <div className="mobile-hero-container">
        {/* Live Presence Pill */}
        <motion.button
          type="button"
          className="mobile-hero-badge"
          onClick={handlePrimaryClick}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <span className="badge-pulse-dot" />
          <span className="badge-text">
            {totalUser > 0
              ? `${totalUser} ${totalUser === 1 ? "developer" : "developers"} coding live`
              : "Multiplayer dev hub online"}
          </span>
          <ChevronRight size={13} className="badge-arrow" />
        </motion.button>

        {/* Expressive Display Headline */}
        <motion.h1
          id="mobile-hero-title"
          className="mobile-hero-title"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
        >
          Where <span className="mobile-hero-highlight">developers</span> code &amp; ship live.
        </motion.h1>

        {/* Crisp Editorial Subtitle */}
        <motion.p
          className="mobile-hero-subtitle"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16 }}
        >
          Real-time multiplayer IDE with cloud runtimes, HD voice rooms, and Expo AI.
        </motion.p>

        {/* Native-App Action Dock */}
        <motion.div
          className="mobile-hero-actions"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.24 }}
        >
          <div className="mobile-hero-btn-row">
            <button
              type="button"
              className="mobile-hero-btn primary"
              onClick={handlePrimaryClick}
            >
              <span>{user ? "Dashboard" : "Get Started"}</span>
              <ArrowRight size={15} strokeWidth={2.4} />
            </button>

            <button
              type="button"
              className="mobile-hero-btn secondary"
              onClick={handleSecondaryClick}
            >
              <Layers size={14} className="secondary-btn-icon" />
              <span>Live Sandbox</span>
            </button>
          </div>

          {!user && (
            <div className="mobile-hero-signin-row">
              <span>Already have an account?</span>
              <button
                type="button"
                className="mobile-hero-signin-link"
                onClick={() => navigate("/login")}
              >
                Sign In
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
