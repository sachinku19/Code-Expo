import React from "react";
import { motion } from "framer-motion";
import {
  Code,
  Video,
  Layout,
  Compass,
  MicOff,
  Heart,
  MessageCircle
} from "lucide-react";
import "./MobileFeatures.css";

export default function MobileFeatures() {
  return (
    <motion.section
      className="mobile-features-section"
      id="features"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Section Header */}
      <div className="mobile-features-header">
        <span className="mobile-section-tag">VALUE PROPOSITION</span>
        <h2 className="mobile-features-title">Built for developer productivity.</h2>
        <p className="mobile-features-sub">
          Pair program, sketch architecture, and connect with developers in one unified workspace.
        </p>
      </div>

      {/* 2-Column Ordinary Grid (2 Boxes Per Row) */}
      <div className="features-grid-2col">
        {/* Box 1: Real-time Sync */}
        <motion.div
          className="mobile-feature-card"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="feature-card-body">
            <div className="feature-card-top">
              <div className="feature-icon-badge blue">
                <Code size={16} />
              </div>
              <span className="feature-chip">CRDT</span>
            </div>
            <h3 className="feature-card-title">Real-time Sync</h3>
            <p className="feature-card-desc">
              Conflict-free simultaneous editing with zero latency.
            </p>
          </div>
          <div className="mini-graphic code-sync-box">
            <code>yDoc.getText('monaco')</code>
          </div>
        </motion.div>

        {/* Box 2: Integrated Calls */}
        <motion.div
          className="mobile-feature-card"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="feature-card-body">
            <div className="feature-card-top">
              <div className="feature-icon-badge purple">
                <Video size={16} />
              </div>
              <span className="feature-chip">WebRTC</span>
            </div>
            <h3 className="feature-card-title">Integrated Calls</h3>
            <p className="feature-card-desc">
              HD audio &amp; video rooms right inside your session.
            </p>
          </div>
          <div className="mini-graphic calls-box">
            <div className="call-feed-row">
              <div className="mini-feed-item">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=60&h=60&q=80"
                  alt="Sachin"
                  className="feed-avatar"
                />
                <span className="feed-name">Sachin</span>
              </div>
              <div className="mini-feed-item muted">
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=60&h=60&q=80"
                  alt="Aman"
                  className="feed-avatar"
                />
                <MicOff size={10} className="mute-icon" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Box 3: Shared Whiteboard */}
        <motion.div
          className="mobile-feature-card"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="feature-card-body">
            <div className="feature-card-top">
              <div className="feature-icon-badge emerald">
                <Layout size={16} />
              </div>
              <span className="feature-chip">Canvas</span>
            </div>
            <h3 className="feature-card-title">Shared Whiteboard</h3>
            <p className="feature-card-desc">
              Sketch system flows and UI layouts together live.
            </p>
          </div>
          <div className="mini-graphic whiteboard-box">
            <div className="whiteboard-diagram">
              <span className="wb-box">App</span>
              <span className="wb-arrow">→</span>
              <span className="wb-box">API</span>
              <span className="wb-arrow">→</span>
              <span className="wb-box">DB</span>
            </div>
          </div>
        </motion.div>

        {/* Box 4: Developer Social */}
        <motion.div
          className="mobile-feature-card"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="feature-card-body">
            <div className="feature-card-top">
              <div className="feature-icon-badge amber">
                <Compass size={16} />
              </div>
              <span className="feature-chip">Network</span>
            </div>
            <h3 className="feature-card-title">Developer Social</h3>
            <p className="feature-card-desc">
              Share code snippets and grow your dev profile.
            </p>
          </div>
          <div className="mini-graphic post-stats">
            <span><Heart size={10} /> 42</span>
            <span><MessageCircle size={10} /> 8</span>
            <span className="tag">#react</span>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
