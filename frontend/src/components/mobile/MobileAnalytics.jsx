import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Users, BarChart2, Award, Terminal, Flame } from "lucide-react";
import "./MobileAnalytics.css";

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "standings", label: "Standings" },
  { id: "skills", label: "Skills" }
];

export default function MobileAnalytics() {
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef(null);
  const cardRefs = useRef([]);
  const rafRef = useRef(null);

  const updateCenteredCard = useCallback(() => {
    const container = carouselRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const center = rect.left + rect.width / 2;

    let closest = 0;
    let minDist = Infinity;
    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cRect = card.getBoundingClientRect();
      const cCenter = cRect.left + cRect.width / 2;
      const d = Math.abs(center - cCenter);
      if (d < minDist) {
        minDist = d;
        closest = idx;
      }
    });

    setActiveIndex(closest);
  }, []);

  const handleScroll = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(updateCenteredCard);
  };

  useEffect(() => {
    updateCenteredCard();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [updateCenteredCard]);

  const scrollToCard = (index) => {
    const container = carouselRef.current;
    const card = cardRefs.current[index];
    if (!container || !card) return;

    const targetLeft =
      card.offsetLeft - container.clientWidth / 2 + card.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth"
    });
    setActiveIndex(index);
  };

  return (
    <motion.section
      className="mobile-analytics-section"
      id="analytics"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Centered Header */}
      <div className="mobile-analytics-header">
        <span className="mobile-section-tag">NETWORK ANALYTICS</span>
        <h2 className="mobile-analytics-title">Measure your footprint.</h2>
        <p className="mobile-analytics-sub">
          Track profile growth, execution metrics, and language mastery in real time.
        </p>

        {/* Quick-Jump Synced Pills */}
        <div className="analytics-tab-strip" role="tablist" aria-label="Analytics views">
          {TABS.map((tab, idx) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`analytics-tab-pill ${idx === activeIndex ? "active" : ""}`}
              onClick={() => scrollToCard(idx)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Center-Snap Horizontal Carousel */}
      <div
        ref={carouselRef}
        className="analytics-swipe-container"
        onScroll={handleScroll}
      >
        {/* Card 1: Developer Profile Deck */}
        <div
          ref={(el) => (cardRefs.current[0] = el)}
          className={`analytics-card ${activeIndex === 0 ? "is-centered" : "is-side"}`}
          style={{ "--card-accent": "#3b82f6" }}
          onClick={() => activeIndex !== 0 && scrollToCard(0)}
        >
          <div className="analytics-card-top">
            <div className="card-badge blue">
              <Users size={15} />
              <span>Developer Profile</span>
            </div>
            <span className="card-top-tag">LVL 12</span>
          </div>

          <div className="profile-user-row">
            <img
              src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80"
              alt="Sachin Kumar"
              className="profile-user-avatar"
            />
            <div className="profile-user-meta">
              <h4 className="profile-user-name">Sachin Kumar</h4>
              <span className="profile-user-title">Principal Architect</span>
            </div>
          </div>

          <div className="analytics-stats-grid">
            <div className="stat-pill">
              <Terminal size={13} className="pill-icon purple" />
              <span>145.8 hrs</span>
            </div>
            <div className="stat-pill">
              <Award size={13} className="pill-icon emerald" />
              <span>2,400 pts</span>
            </div>
            <div className="stat-pill full-span">
              <Flame size={13} className="pill-icon amber" />
              <span>21-Day Coding Streak</span>
            </div>
          </div>
        </div>

        {/* Card 2: Leaderboard Standings */}
        <div
          ref={(el) => (cardRefs.current[1] = el)}
          className={`analytics-card ${activeIndex === 1 ? "is-centered" : "is-side"}`}
          style={{ "--card-accent": "#10b981" }}
          onClick={() => activeIndex !== 1 && scrollToCard(1)}
        >
          <div className="analytics-card-top">
            <div className="card-badge emerald">
              <BarChart2 size={15} />
              <span>Leaderboard Standings</span>
            </div>
            <span className="card-top-tag live">LIVE</span>
          </div>

          <div className="leaderboard-mini-list">
            <div className="lb-item top-rank">
              <span className="lb-rank">#1</span>
              <img
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=60&h=60&q=80"
                alt="Sachin"
                className="lb-avatar"
              />
              <span className="lb-name">Sachin Kumar</span>
              <span className="lb-rep">2.4k rep</span>
            </div>
            <div className="lb-item">
              <span className="lb-rank">#2</span>
              <img
                src="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=60&h=60&q=80"
                alt="Aman"
                className="lb-avatar"
              />
              <span className="lb-name">Aman Sharma</span>
              <span className="lb-rep">1.9k rep</span>
            </div>
            <div className="lb-item">
              <span className="lb-rank">#3</span>
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=60&h=60&q=80"
                alt="Katarina"
                className="lb-avatar"
              />
              <span className="lb-name">Katarina Chen</span>
              <span className="lb-rep">1.8k rep</span>
            </div>
          </div>
        </div>

        {/* Card 3: Language Competence */}
        <div
          ref={(el) => (cardRefs.current[2] = el)}
          className={`analytics-card ${activeIndex === 2 ? "is-centered" : "is-side"}`}
          style={{ "--card-accent": "#f59e0b" }}
          onClick={() => activeIndex !== 2 && scrollToCard(2)}
        >
          <div className="analytics-card-top">
            <div className="card-badge amber">
              <Award size={15} />
              <span>Language Competence</span>
            </div>
            <span className="card-top-tag">TOP 3</span>
          </div>

          <div className="skills-stack-mini">
            <div className="skill-row">
              <div className="skill-info">
                <span>JavaScript Core</span>
                <span>95%</span>
              </div>
              <div className="skill-bar-track">
                <div className="skill-bar-fill" style={{ width: "95%", backgroundColor: "#3b82f6" }} />
              </div>
            </div>

            <div className="skill-row">
              <div className="skill-info">
                <span>Python Sandbox</span>
                <span>88%</span>
              </div>
              <div className="skill-bar-track">
                <div className="skill-bar-fill" style={{ width: "88%", backgroundColor: "#10b981" }} />
              </div>
            </div>

            <div className="skill-row">
              <div className="skill-info">
                <span>C++ Native</span>
                <span>70%</span>
              </div>
              <div className="skill-bar-track">
                <div className="skill-bar-fill" style={{ width: "70%", backgroundColor: "#a855f7" }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pagination Dots */}
      <div className="analytics-dots" aria-hidden="true">
        {TABS.map((tab, idx) => (
          <button
            key={tab.id}
            type="button"
            className={`analytics-dot ${idx === activeIndex ? "active" : ""}`}
            onClick={() => scrollToCard(idx)}
          />
        ))}
      </div>
    </motion.section>
  );
}
