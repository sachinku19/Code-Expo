import React, { useState } from "react";
import { motion } from "framer-motion";
import { Video, VideoOff, Mic, MicOff, Monitor, PhoneOff, MessageSquare } from "lucide-react";
import "./MobileRoomCollaborationShowcase.css";

export default function MobileRoomCollaborationShowcase() {
  const [micActive, setMicActive] = useState(true);
  const [videoActive, setVideoActive] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);

  return (
    <motion.section
      className="mobile-collab-section"
      id="mobile-room-collab"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mobile-collab-container">
        {/* Centered Header */}
        <div className="mobile-collab-header">
          <span className="mobile-collab-tag">INTEGRATED COLLABORATION</span>
          <h2 className="mobile-collab-title">
            Meeting &amp; Chat. <span className="mobile-collab-title-glow">In-room.</span>
          </h2>
          <p className="mobile-collab-desc">
            HD WebRTC voice rooms and threaded developer chat unified inside every coding session.
          </p>
        </div>

        {/* Zig-Zag Staggered Small Boxes */}
        <div className="mobile-collab-zigzag">
          {/* Box 1 (Left): Active Speaker Card */}
          <motion.div
            className="mobile-zig-card zig-left accent-amber"
            initial={{ opacity: 0, x: -18, y: 16 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="zig-card-body">
              <div className="mobile-video-header">
                <div className="mobile-avatar-ring">
                  <img
                    src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80"
                    alt="Sachin Kumar"
                    className="mobile-video-avatar"
                  />
                  <span className="avatar-live-dot" />
                </div>
                <div className="mobile-video-meta">
                  <span className="mobile-video-name">Sachin Kumar</span>
                  <span className="mobile-video-role">Speaking in #room-dev</span>
                </div>
                <div className="mobile-audio-waves" aria-hidden="true">
                  <span className="wave-bar active-1" />
                  <span className="wave-bar active-2" />
                  <span className="wave-bar active-3" />
                </div>
              </div>
            </div>
            <div className="zig-card-footer">
              <span className="zig-pill pill-emerald">● LIVE VOICE</span>
              <span className="zig-meta-text">18ms WebRTC</span>
            </div>
          </motion.div>

          {/* Box 2 (Right): Threaded Chat Card */}
          <motion.div
            className="mobile-zig-card zig-right accent-blue"
            initial={{ opacity: 0, x: 18, y: 16 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="zig-card-body">
              <div className="mobile-chat-header">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80"
                  alt="Sarah Jenkins"
                  className="mobile-chat-avatar"
                />
                <div className="mobile-chat-meta">
                  <strong className="mobile-chat-name">Sarah Jenkins</strong>
                  <span className="mobile-chat-time">Just now</span>
                </div>
              </div>
              <p className="mobile-chat-body">
                Pushed the WebRTC audio handler — ready to test live!
              </p>
            </div>
            <div className="zig-card-footer">
              <span className="zig-pill pill-amber">● ROOM CHAT</span>
              <span className="zig-meta-text">Thread #4</span>
            </div>
          </motion.div>

          {/* Box 3 (Left): Interactive Call Controls Card */}
          <motion.div
            className="mobile-zig-card zig-left controls-box"
            initial={{ opacity: 0, x: -18, y: 16 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mobile-controls-row">
              <button
                type="button"
                aria-label={micActive ? "Mute microphone" : "Unmute microphone"}
                className={`mobile-ctrl-btn ${micActive ? "active" : "muted"}`}
                onClick={() => setMicActive(!micActive)}
              >
                {micActive ? <Mic size={15} /> : <MicOff size={15} />}
              </button>
              <button
                type="button"
                aria-label={videoActive ? "Turn off camera" : "Turn on camera"}
                className={`mobile-ctrl-btn ${videoActive ? "active" : "muted"}`}
                onClick={() => setVideoActive(!videoActive)}
              >
                {videoActive ? <Video size={15} /> : <VideoOff size={15} />}
              </button>
              <button
                type="button"
                aria-label="Toggle screen share"
                className={`mobile-ctrl-btn ${screenSharing ? "sharing" : ""}`}
                onClick={() => setScreenSharing(!screenSharing)}
              >
                <Monitor size={15} />
              </button>
              <button type="button" aria-label="End call" className="mobile-ctrl-btn hangup">
                <PhoneOff size={15} />
              </button>
            </div>
            <div className="zig-card-footer">
              <span className="zig-meta-text">
                {micActive ? "Mic On" : "Muted"} · {videoActive ? "Cam On" : "Cam Off"}
                {screenSharing ? " · Sharing" : ""}
              </span>
            </div>
          </motion.div>
        </div>

        {/* 2-Column Mini Bento Capabilities (No vertical stack) */}
        <div className="mobile-collab-bento">
          <div className="collab-bento-card">
            <div className="mobile-feature-icon-box amber">
              <Video size={16} />
            </div>
            <h3 className="bento-card-title">HD Video Rooms</h3>
            <p className="bento-card-desc">Low-latency voice, video &amp; screen share.</p>
          </div>

          <div className="collab-bento-card">
            <div className="mobile-feature-icon-box emerald">
              <MessageSquare size={16} />
            </div>
            <h3 className="bento-card-title">In-Room Chat</h3>
            <p className="bento-card-desc">Share logs, snippets &amp; files instantly.</p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
