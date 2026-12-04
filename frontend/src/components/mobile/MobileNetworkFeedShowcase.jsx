import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  Send,
  Terminal,
  Sparkles,
  Code2,
  ArrowRight,
  Play,
  Check
} from "lucide-react";
import "./MobileNetworkFeedShowcase.css";

const SAMPLE_POSTS = [
  {
    id: "visual",
    tab: "Trending",
    author: "sachin_kumar",
    role: "DEV",
    time: "2h ago",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80",
    text: "Next-gen Edge AI inference running at 60fps inside our distributed sandbox cluster. Zero cold starts.",
    tags: ["#ai", "#systems", "#edge"],
    image: "/vr_developer_feed.png",
    likes: 128,
    comments: 14
  },
  {
    id: "snippet",
    tab: "Code Snaps",
    author: "aman_sharma",
    role: "PRO",
    time: "45m ago",
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=80&h=80&q=80",
    text: "Cleanest way to debounce Yjs CRDT snapshots without dropping cursor frames:",
    tags: ["#typescript", "#yjs"],
    code: `const flush = debounce((doc) => {\n  saveSnapshot(Y.encodeStateAsUpdate(doc));\n}, 250);`,
    output: "✓ Snapshot saved (1.4 KB) in 3ms",
    likes: 94,
    comments: 9
  }
];

export default function MobileNetworkFeedShowcase() {
  const navigate = useNavigate();
  const [activePostIdx, setActivePostIdx] = useState(0);
  const [likedMap, setLikedMap] = useState({ visual: false, snippet: false });
  const [bookmarkedMap, setBookmarkedMap] = useState({ visual: false, snippet: true });
  const [followingMap, setFollowingMap] = useState({ sachin_kumar: false, aman_sharma: true });
  const [snippetRan, setSnippetRan] = useState(false);
  const [sharedToast, setSharedToast] = useState(false);
  const [quickComment, setQuickComment] = useState("");
  const [addedComment, setAddedComment] = useState(null);

  const post = SAMPLE_POSTS[activePostIdx];
  const isLiked = !!likedMap[post.id];
  const isBookmarked = !!bookmarkedMap[post.id];
  const isFollowing = !!followingMap[post.author];
  const displayLikes = post.likes + (isLiked ? 1 : 0);
  const displayComments = post.comments + (addedComment ? 1 : 0);

  const handleToggleLike = () => {
    setLikedMap((prev) => ({ ...prev, [post.id]: !prev[post.id] }));
  };

  const handleToggleBookmark = () => {
    setBookmarkedMap((prev) => ({ ...prev, [post.id]: !prev[post.id] }));
  };

  const handleToggleFollow = () => {
    setFollowingMap((prev) => ({ ...prev, [post.author]: !prev[post.author] }));
  };

  const handleShare = () => {
    setSharedToast(true);
    setTimeout(() => setSharedToast(false), 1500);
  };

  const handleQuickSend = (e) => {
    e.preventDefault();
    if (!quickComment.trim()) return;
    setAddedComment(quickComment.trim());
    setQuickComment("");
  };

  const handleCta = () => {
    const hasToken = Boolean(localStorage.getItem("token"));
    navigate(hasToken ? "/dashboard/feed" : "/register");
  };

  return (
    <motion.section
      className="mobile-feed-collage-section"
      id="mobile-network-feed"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mobile-feed-collage-container">
        {/* Centered Editorial Header */}
        <div className="mobile-feed-section-header">
          <span className="mobile-feed-tag">DEVELOPER SOCIAL NETWORK</span>
          <h2 className="mobile-feed-title">
            Where code meets its <span className="mobile-feed-title-glow">community.</span>
          </h2>
          <p className="mobile-feed-subtitle">
            Share builds, execute snippets inline, and connect with engineers across every stack.
          </p>
        </div>

        {/* Interactive Feed Showcase Card */}
        <div className="mobile-collage-card">
          {/* Feed Mode Switcher */}
          <div className="feed-card-switcher" role="tablist" aria-label="Feed post type">
            {SAMPLE_POSTS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activePostIdx}
                className={`feed-switch-pill ${idx === activePostIdx ? "active" : ""}`}
                onClick={() => {
                  setActivePostIdx(idx);
                  setSnippetRan(false);
                }}
              >
                {item.tab}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {/* Author Header */}
              <div className="mobile-post-header">
                <img src={post.avatar} alt={post.author} className="mobile-post-avatar" />
                <div className="mobile-post-author-info">
                  <div className="mobile-author-badge-row">
                    <span className="mobile-post-author-name">@{post.author}</span>
                    <span className="mobile-post-role-badge checkmark" aria-label="Verified">✓</span>
                    <span className="mobile-post-role-badge developer">{post.role}</span>
                  </div>
                  <span className="mobile-post-meta">{post.time}</span>
                </div>

                <button
                  type="button"
                  className={`mobile-post-follow-btn ${isFollowing ? "following" : ""}`}
                  onClick={handleToggleFollow}
                >
                  {isFollowing ? "Following" : "+ Follow"}
                </button>
              </div>

              {/* Post Copy & Stack Tags */}
              <div className="mobile-post-content-wrap">
                <p className="mobile-post-body-text">{post.text}</p>
                <div className="mobile-post-tags">
                  {post.tags.map((t) => (
                    <span key={t} className="mobile-post-tag-chip">{t}</span>
                  ))}
                </div>
              </div>

              {/* Media or Interactive Code Snippet */}
              {post.image ? (
                <div className="mobile-post-image-container">
                  <img
                    src={post.image}
                    alt="Developer build preview"
                    className="mobile-post-main-img"
                  />
                </div>
              ) : (
                <div className="mobile-post-code-block">
                  <pre className="mobile-post-code-pre">
                    <code>{post.code}</code>
                  </pre>
                  <div className="mobile-post-code-bar">
                    <span className="code-run-status">
                      {snippetRan ? post.output : "TypeScript · Sandbox ready"}
                    </span>
                    <button
                      type="button"
                      className="code-inline-run-btn"
                      onClick={() => setSnippetRan(true)}
                    >
                      <Play size={11} fill="currentColor" />
                      <span>{snippetRan ? "Re-run" : "Run"}</span>
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Engagement Bar */}
          <div className="mobile-post-actions-footer">
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              className={`mobile-post-action-btn like ${isLiked ? "liked" : ""}`}
              onClick={handleToggleLike}
            >
              <Heart size={15} fill={isLiked ? "#ef4444" : "none"} />
              <span>{displayLikes}</span>
            </motion.button>

            <button type="button" className="mobile-post-action-btn">
              <MessageSquare size={15} />
              <span>{displayComments}</span>
            </button>

            <button type="button" className="mobile-post-action-btn" onClick={handleShare}>
              {sharedToast ? <Check size={14} className="share-check" /> : <Share2 size={15} />}
              <span>{sharedToast ? "Copied" : "Share"}</span>
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              className={`mobile-post-action-btn bookmark-btn ${isBookmarked ? "saved" : ""}`}
              onClick={handleToggleBookmark}
              aria-label="Bookmark post"
            >
              <Bookmark size={15} fill={isBookmarked ? "#f59e0b" : "none"} />
            </motion.button>
          </div>

          {addedComment && (
            <div className="mobile-added-comment">
              <strong>@you</strong> {addedComment}
            </div>
          )}

          {/* Live Comment Input */}
          <form className="mobile-post-comment-row" onSubmit={handleQuickSend}>
            <img
              src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=64&h=64&q=80"
              alt="You"
              className="mobile-comment-avatar"
            />
            <div className="mobile-comment-input-wrapper">
              <input
                type="text"
                value={quickComment}
                onChange={(e) => setQuickComment(e.target.value)}
                placeholder="Write a comment..."
                className="mobile-comment-input"
              />
              <button type="submit" className="mobile-comment-send-btn" aria-label="Send comment">
                <Send size={12} />
              </button>
            </div>
          </form>
        </div>

        {/* Compact 3-Column Feature Highlights */}
        <div className="mobile-feed-pillars">
          <div className="feed-pillar-card">
            <div className="pillar-icon amber">
              <Terminal size={15} />
            </div>
            <span className="pillar-title">Inline Run</span>
          </div>
          <div className="feed-pillar-card">
            <div className="pillar-icon blue">
              <Sparkles size={15} />
            </div>
            <span className="pillar-title">Visual Snaps</span>
          </div>
          <div className="feed-pillar-card">
            <div className="pillar-icon emerald">
              <Code2 size={15} />
            </div>
            <span className="pillar-title">Stack Match</span>
          </div>
        </div>

        {/* High-Contrast CTA */}
        <button type="button" className="mobile-feed-cta-btn" onClick={handleCta}>
          <span>Explore Developer Feed</span>
          <ArrowRight size={15} strokeWidth={2.4} />
        </button>
      </div>
    </motion.section>
  );
}
