import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, X, Code2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./MobileDevelopers.css";

const stories = [
  {
    id: 1,
    user: "sachin_codes",
    name: "Sachin Kumar",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80",
    status: "Refactoring Socket Engine",
    lang: "Node.js",
    color: "#3b82f6",
    code: `const io = new Server(server, {\n  cors: {\n    origin: "*",\n    methods: ["GET", "POST"]\n  }\n});`
  },
  {
    id: 2,
    user: "aman_dev",
    name: "Aman Sharma",
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&h=120&q=80",
    status: "Coding Python Sandbox",
    lang: "Python",
    color: "#10b981",
    code: `import docker\n\ndef spin_sandbox(image):\n    client = docker.from_env()\n    return client.containers.run(\n        image, detach=True, tty=True\n    )`
  },
  {
    id: 3,
    user: "katarina_chen",
    name: "Katarina Chen",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80",
    status: "Designing Multiplayer Canvas",
    lang: "Canvas",
    color: "#a855f7",
    code: `ctx.beginPath();\nctx.strokeStyle = activeColor;\nctx.lineWidth = brushWidth;\nctx.moveTo(prevX, prevY);\nctx.lineTo(currentX, currentY);\nctx.stroke();`
  },
  {
    id: 4,
    user: "sarah_sys",
    name: "Sarah Jenkins",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80",
    status: "Configuring WebRTC iceCandidates",
    lang: "WebRTC",
    color: "#f59e0b",
    code: `pc.onicecandidate = (event) => {\n  if (event.candidate) {\n    socket.emit("ice-candidate", {\n      candidate: event.candidate,\n      roomId\n    });\n  }\n};`
  },
  {
    id: 5,
    user: "markus_vance",
    name: "Markus Vance",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80",
    status: "Optimizing Follow Array Sync",
    lang: "MongoDB",
    color: "#ec4899",
    code: `await User.updateMany(\n  {},\n  { $pull: { followers: userId, following: userId } }\n);\nawait Follow.deleteMany({ follower: userId });`
  }
];

export default function MobileDevelopers() {
  const [activeStory, setActiveStory] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef(null);
  const cardRefs = useRef([]);
  const rafRef = useRef(null);
  const navigate = useNavigate();

  const updateCenteredCard = useCallback(() => {
    const container = carouselRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const containerCenter = containerRect.left + containerRect.width / 2;

    let closestIdx = 0;
    let minDistance = Infinity;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const dist = Math.abs(containerCenter - cardCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });

    setActiveIndex(closestIdx);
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

  const handleCardPress = (story, index) => {
    if (index !== activeIndex) {
      scrollToCard(index);
      return;
    }
    setActiveStory(story);
  };

  return (
    <motion.section
      className="mobile-devs-section"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mobile-devs-header">
        <h3 className="mobile-stories-title">Live Developers Sharing Code</h3>
        <p className="mobile-stories-subtitle">
          Swipe to explore real-time developer snapshots
        </p>
      </div>

      {/* Center-Focus Swipeable Carousel */}
      <div
        ref={carouselRef}
        className="mobile-devs-carousel"
        onScroll={handleScroll}
      >
        {stories.map((story, idx) => {
          const isActive = idx === activeIndex;
          const previewLine = story.code.split("\n")[0];

          return (
            <motion.div
              key={story.id}
              ref={(el) => (cardRefs.current[idx] = el)}
              className={`mobile-story-card ${isActive ? "is-centered" : "is-side"}`}
              style={{ "--story-accent": story.color }}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: isActive ? 1 : 0.7, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: Math.min(idx * 0.06, 0.24),
                ease: [0.16, 1, 0.3, 1]
              }}
              onClick={() => handleCardPress(story, idx)}
            >
              <div className="story-card-top">
                <div className="story-avatar-wrapper" style={{ borderColor: story.color }}>
                  <img src={story.avatar} alt={story.name} className="story-avatar" />
                  <span className="story-pulse-dot" style={{ backgroundColor: story.color }} />
                </div>
                <div className="story-user-info">
                  <span className="story-user-name">{story.name}</span>
                  <span className="story-handle">@{story.user}</span>
                </div>
                <span className="story-lang-pill">{story.lang}</span>
              </div>

              <motion.div
                className="story-card-body"
                animate={{
                  y: isActive ? 0 : 4,
                  opacity: isActive ? 1 : 0.85
                }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="story-status-row">
                  <span className="story-status-tag" style={{ color: story.color }}>
                    ● LIVE SNAPSHOT
                  </span>
                </div>
                <p className="story-status-text">{story.status}</p>
                <div className="story-mini-code">
                  <Code2 size={12} className="story-mini-code-icon" />
                  <code>{previewLine}</code>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {/* Interactive Center-Snap Pagination Dots */}
      <div className="mobile-devs-dots" role="tablist" aria-label="Developer snapshots">
        {stories.map((story, idx) => (
          <button
            key={story.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-label={`View ${story.name}`}
            className={`devs-dot-btn ${idx === activeIndex ? "active" : ""}`}
            onClick={() => scrollToCard(idx)}
          />
        ))}
      </div>

      {/* Smooth Bottom-Up Story Modal */}
      <AnimatePresence>
        {activeStory && (
          <motion.div
            className="story-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setActiveStory(null)}
          >
            <motion.div
              className="story-modal-card"
              initial={{ opacity: 0, y: 42, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 36, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="story-modal-header">
                <div className="story-modal-profile">
                  <img src={activeStory.avatar} alt={activeStory.name} className="modal-avatar" />
                  <div>
                    <h4 className="modal-name">{activeStory.name}</h4>
                    <span className="modal-handle">@{activeStory.user}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="modal-close-btn"
                  aria-label="Close snapshot"
                  onClick={() => setActiveStory(null)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="story-modal-body">
                <span className="modal-tag" style={{ color: activeStory.color }}>
                  ● LIVE CODE SNAPSHOT
                </span>
                <p className="modal-status">{activeStory.status}</p>
                <pre className="modal-code">
                  <code>{activeStory.code}</code>
                </pre>
              </div>

              <div className="story-modal-footer">
                <button
                  type="button"
                  className="modal-action-btn"
                  onClick={() => {
                    setActiveStory(null);
                    navigate("/register");
                  }}
                >
                  <span>Join Coding Room</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
