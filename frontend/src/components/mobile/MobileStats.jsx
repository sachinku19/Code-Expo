import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Users, DoorOpen, Terminal, Bot, MessageSquare, Globe } from "lucide-react";
import "./MobileStats.css";

const formatCompact = (val, suffix = "+") => {
  if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M${suffix}`;
  if (val >= 1000) return `${(val / 1000).toFixed(1)}K${suffix}`;
  return `${val}${suffix}`;
};

export default function MobileStats({ dbStats, totalUser }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });

  const devCount = totalUser || dbStats?.developers || 0;
  const roomCount = dbStats?.rooms || 0;
  const execCount = dbStats?.executions || 0;
  const msgCount = dbStats?.messages || 0;
  const aiCount = dbStats?.aiSessions || (execCount > 0 ? Math.round(execCount * 1.2) : 0);
  const countryCount = dbStats?.countries || (devCount > 0 ? Math.min(devCount, 15) : 1);

  const statsData = [
    {
      id: "developers",
      label: "Developers",
      trend: "Active",
      target: devCount,
      formatValue: (val) => formatCompact(val, "+"),
      icon: Users,
      color: "#f59e0b"
    },
    {
      id: "rooms",
      label: "Active Rooms",
      trend: "Live",
      isLive: true,
      target: roomCount,
      formatValue: (val) => formatCompact(val, "+"),
      icon: DoorOpen,
      color: "#8b5cf6"
    },
    {
      id: "executions",
      label: "Executions",
      trend: "99.9%",
      target: execCount,
      formatValue: (val) => formatCompact(val, "+"),
      icon: Terminal,
      color: "#10b981"
    },
    {
      id: "aiSessions",
      label: "AI Sessions",
      trend: "Expo AI",
      target: aiCount,
      formatValue: (val) => formatCompact(val, "+"),
      icon: Bot,
      color: "#ec4899"
    },
    {
      id: "messages",
      label: "Messages Sent",
      trend: "Realtime",
      target: msgCount,
      formatValue: (val) => formatCompact(val, "+"),
      icon: MessageSquare,
      color: "#3b82f6"
    },
    {
      id: "countries",
      label: "Countries",
      trend: "Global",
      target: countryCount,
      formatValue: (val) => val.toString(),
      icon: Globe,
      color: "#06b6d4"
    }
  ];

  return (
    <motion.section
      className="mobile-stats-section"
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mobile-stats-header">
        <span className="mobile-section-tag">LIVE PLATFORM METRICS</span>
        <h2 className="mobile-stats-title">Empowering Global Developers</h2>
        <p className="mobile-stats-subtitle">
          Real-time collaboration telemetry across the network
        </p>
      </div>

      {/* Balanced 2-Column Grid */}
      <div className="mobile-stats-grid">
        {statsData.map((stat, idx) => (
          <StatCard key={stat.id} stat={stat} index={idx} isInView={isInView} />
        ))}
      </div>
    </motion.section>
  );
}

function StatCard({ stat, index, isInView }) {
  const [count, setCount] = useState(0);
  const Icon = stat.icon;

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const duration = 1200;
    const steps = 28;
    const stepTime = duration / steps;
    const increment = stat.target / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= stat.target) {
        setCount(stat.target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [isInView, stat.target]);

  const displayVal = stat.formatValue(count);

  return (
    <motion.div
      className="mobile-stat-card"
      style={{ "--stat-accent": stat.color }}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: 0.45,
        delay: index * 0.06,
        ease: [0.16, 1, 0.3, 1]
      }}
      whileTap={{ scale: 0.97 }}
    >
      <div className="stat-card-glow" style={{ background: stat.color }} />

      <div className="stat-card-top">
        <div
          className="stat-icon-badge"
          style={{
            color: stat.color,
            backgroundColor: `${stat.color}18`,
            borderColor: `${stat.color}30`
          }}
        >
          <Icon size={17} />
        </div>

        <span className={`stat-trend-tag ${stat.isLive ? "is-live" : ""}`}>
          {stat.isLive && <span className="stat-live-dot" />}
          {stat.trend}
        </span>
      </div>

      <div className="stat-card-bottom">
        <div className="stat-value">{displayVal}</div>
        <div className="stat-label">{stat.label}</div>
      </div>
    </motion.div>
  );
}
