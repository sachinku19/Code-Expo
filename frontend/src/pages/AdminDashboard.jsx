import React, { useState, useEffect, useRef, Fragment } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import {
  getAdminStats,
  getAdminUsers,
  deleteUser,
  updateUserRole,
  getAdminRooms,
  updateAdminRoom,
  removeAdminRoomParticipant,
  getAdminRoomMessages,
  sendAdminRoomMessage,
  deleteRoom,
  getAdminRatings,
  deleteRating,
  promoteSelf,
  toggleUserSuspension,
  getRecentMessages,
  deleteChatMessage,
  getMaintenanceStatus,
  toggleMaintenanceMode,
  updateUserTitle,
  getAdminAnnouncements,
  createAdminAnnouncement,
  deleteAdminAnnouncement,
  getAdminAds,
  createAdminAd,
  toggleAdminAd,
  deleteAdminAd,
  getAdminPosts,
  deleteAdminPost,
  deleteAdminPostComment,
  updateAdminPostStatus,
  getAdminLoginLogs,
  getAdminStories,
  deleteAdminStory,
  adminIssueUserAction,
  bulkDeletePosts,
  bulkHidePosts,
  bulkFeaturePosts,
  updateAdminStoryStatus,
  toggleAdminStoryFeature,
  getAdminReports,
  resolveAdminReports,
  adminGetSubscriptionStats,
  adminGetTransactionsList,
  adminUpdateUserSubscription,
  adminResolvePendingSubscription
} from "../services/adminService";
import socket from "../socket/socket";
import { subscribeToLikes } from "../services/likeEngine";
import { adminGetAppeals, adminResolveAppeal } from "../services/trustSafetyService";
import {
  Users,
  Terminal,
  MessageSquare,
  Star,
  Trash2,
  Shield,
  Search,
  RefreshCw,
  FolderCode,
  Calendar,
  Eye,
  Mail,
  User as UserIcon,
  ShieldAlert,
  Loader,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Sliders,
  LogOut,
  AppWindow,
  Lock,
  Unlock,
  VolumeX,
  FileCode2,
  Settings,
  Activity,
  Server,
  Zap,
  Globe,
  Sun,
  Moon,
  Menu,
  X,
  Download,
  Megaphone,
  HelpCircle,
  Sparkles,
  Link,
  BarChart2,
  FileText,
  CreditCard,
  Copy,
  Clock,
  Send
} from "lucide-react";
import Logo from "../components/shared/Logo";
import { Pin, Heart, Edit, EyeOff } from "lucide-react";
import {
  adminGetAllTickets,
  adminUpdateTicketStatus,
  addTicketMessage,
  getTicketDetails
} from "../services/ticketService";
import "./AdminDashboard.css";

// Reusable styled CodeBlock component with line numbers, syntax highlighting, and copy button
const CodeBlock = ({ lang, code, addToast }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const lines = code.split(/\r?\n/);
  const totalLines = lines.length;
  const isLong = totalLines > 30;

  const visibleLines = isLong && !isExpanded ? lines.slice(0, 22) : lines;
  const remainingLines = totalLines - visibleLines.length;
  const highlightCode = (lineText) => {
    if (!lineText) return "&nbsp;";
    let escaped = lineText
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const keywords = [
      "class", "public", "private", "protected", "int", "double", "float", "char", "void", "vector",
      "std", "include", "return", "if", "else", "for", "while", "do", "break", "continue", "switch",
      "case", "const", "let", "var", "function", "import", "export", "from", "default", "new", "this",
      "struct", "template", "typename", "using", "namespace", "false", "true", "null", "nullptr"
    ];

    const regex = new RegExp(
      `(\\/\\/.*)|` +
      `("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*')|` +
      `\\b(${keywords.join("|")})\\b|` +
      `\\b(\\d+)\\b`,
      "g"
    );

    return escaped.replace(regex, (match, comment, string, keyword, number) => {
      if (comment) {
        return `<span style="color:#64748b; font-style:italic;">${comment}</span>`;
      }
      if (string) {
        return `<span style="color:#34d399;">${string}</span>`;
      }
      if (keyword) {
        return `<span style="color:#f472b6; font-weight:600;">${keyword}</span>`;
      }
      if (number) {
        return `<span style="color:#fbbf24;">${number}</span>`;
      }
      return match;
    });
  };
  return (
    <div
      className="premium-code-window"
      style={{
        background: "#09090f",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "12px",
        overflow: "hidden",
        margin: "12px 0",
        display: "flex",
        flexDirection: "column",
        position: "relative"
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 16px",
          background: "#11111b",
          borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
          position: "sticky",
          top: 0,
          zIndex: 10
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <div style={{ display: "flex", gap: "5px", marginRight: "8px" }}>
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ff5f56" }} />
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ffbd2e" }} />
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#27c93f" }} />
          </div>
          <span style={{ fontSize: "0.72rem", color: "#a5b4fc", fontFamily: "monospace", textTransform: "uppercase", fontWeight: "700" }}>
            {lang || "code"}
          </span>
        </div>
        <button
          onClick={() => {
            navigator.clipboard.writeText(code);
            if (addToast) addToast("Code copied to clipboard!", "success");
          }}
          style={{
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            color: "#e2e8f0",
            padding: "4px 8px",
            borderRadius: "4px",
            fontSize: "0.7rem",
            cursor: "pointer",
            fontWeight: "600",
            transition: "all 0.2s"
          }}
        >
          Copy
        </button>
      </div>

      <div
        style={{
          display: "flex",
          overflow: "auto",
          maxHeight: isLong && !isExpanded ? "380px" : "600px",
          position: "relative",
          background: "#09090f"
        }}
      >
        <div
          style={{
            padding: "16px 12px",
            borderRight: "1px solid rgba(255, 255, 255, 0.05)",
            background: "#07070c",
            textAlign: "right",
            userSelect: "none",
            fontFamily: "'Fira Code', monospace",
            fontSize: "0.8rem",
            color: "#475569",
            lineHeight: "1.5",
            minWidth: "35px"
          }}
        >
          {visibleLines.map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>

        <div
          style={{
            padding: "16px 16px",
            flex: 1,
            fontFamily: "'Fira Code', monospace",
            fontSize: "0.8rem",
            lineHeight: "1.5",
            color: "#e2e8f0",
            whiteSpace: "pre",
            overflowX: "auto"
          }}
        >
          {visibleLines.map((line, idx) => (
            <div
              key={idx}
              dangerouslySetInnerHTML={{ __html: highlightCode(line) }}
            />
          ))}
        </div>

        {isLong && !isExpanded && (
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "80px",
              background: "linear-gradient(to top, #09090f 20%, transparent 100%)",
              pointerEvents: "none"
            }}
          />
        )}
      </div>

      {isLong && (
        <div
          style={{
            padding: "12px",
            background: "#11111b",
            borderTop: "1px solid rgba(255, 255, 255, 0.06)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 5
          }}
        >
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              background: "rgba(99, 102, 241, 0.1)",
              border: "1px solid rgba(99, 102, 241, 0.2)",
              color: "#a5b4fc",
              padding: "6px 16px",
              borderRadius: "20px",
              fontSize: "0.78rem",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            {isExpanded
              ? "Show Less"
              : `${remainingLines} more lines... View Full Code`
            }
          </button>
        </div>
      )}
    </div>
  );
};

// Reusable ExpandableText component for post descriptions to clamp long text
const ExpandableText = ({ htmlContent }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [shouldShowButton, setShouldShowButton] = useState(false);
  const textRef = useRef(null);

  useEffect(() => {
    if (textRef.current) {
      setShouldShowButton(textRef.current.scrollHeight > textRef.current.clientHeight);
    }
  }, [htmlContent]);

  return (
    <div style={{ position: "relative", marginBottom: "8px" }}>
      <div
        ref={textRef}
        style={{
          maxHeight: !isExpanded ? "120px" : "none",
          overflow: "hidden",
          transition: "max-height 0.3s ease",
          position: "relative"
        }}
      >
        {htmlContent}
        {!isExpanded && shouldShowButton && (
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "24px",
              background: "linear-gradient(to top, var(--admin-bg) 10%, transparent 100%)",
              pointerEvents: "none"
            }}
          />
        )}
      </div>
      {shouldShowButton && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          style={{
            background: "none",
            border: "none",
            color: "#60a5fa",
            fontSize: "0.8rem",
            fontWeight: "700",
            cursor: "pointer",
            padding: "4px 0",
            marginTop: "4px",
            display: "inline-flex",
            alignItems: "center"
          }}
        >
          {isExpanded ? "Read Less" : "Read More"}
        </button>
      )}
    </div>
  );
};

const parseMarkdownOnly = (text) => {
  if (!text) return "";
  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  html = html.replace(/^### (.*$)/gim, '<h4 style="margin:8px 0; color:#fff;">$1</h4>');
  html = html.replace(/^## (.*$)/gim, '<h3 style="margin:10px 0; color:#fff;">$1</h3>');
  html = html.replace(/^# (.*$)/gim, '<h2 style="margin:12px 0; color:#fff;">$1</h2>');

  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.replace(/`([^`\r\n]+)`/g, '<code style="background:rgba(255,255,255,0.06); padding:2px 6px; border-radius:4px; font-family:monospace; color:#fb7185;">$1</code>');
  html = html.replace(/#([a-zA-Z0-9_]+)/g, '<span style="color:#8b5cf6; font-weight:600; cursor:pointer;">#$1</span>');
  html = html.replace(/@([a-zA-Z0-9_]+)/g, '<span style="color:#06b6d4; font-weight:600; cursor:pointer;">@$1</span>');
  html = html.replace(/\n/g, "<br />");

  return <span dangerouslySetInnerHTML={{ __html: html }} />;
};

const renderPostContent = (text, addToast) => {
  if (!text) return null;

  const parts = text.split(/(```[a-zA-Z0-9]*(?:\r?\n)[\s\S]*?```)/g);

  return parts.map((part, index) => {
    if (part.startsWith("```")) {
      const match = part.match(/```([a-zA-Z0-9]*)(?:\r?\n)([\s\S]*?)```/);
      if (match) {
        const lang = match[1] || "code";
        const code = match[2];
        return (
          <CodeBlock
            key={index}
            lang={lang}
            code={code}
            addToast={addToast}
          />
        );
      }
    }

    return (
      <ExpandableText
        key={index}
        htmlContent={parseMarkdownOnly(part)}
      />
    );
  });
};

// Radial SVG Resource Gauge Component
const AdminRadialGauge = ({ value, label, maxVal = 100, colorClass }) => {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(value, maxVal) / maxVal) * circumference;

  return (
    <div className="radial-gauge-card glass-panel">
      <div className="gauge-svg-wrapper">
        <svg width="110" height="110" viewBox="0 0 110 110" className={`radial-gauge gauge-${colorClass}`}>
          <circle cx="55" cy="55" r={radius} fill="none" stroke="var(--admin-border)" strokeWidth="8" />
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke={`var(--chart-${colorClass}-color, #8b5cf6)`}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 55 55)"
            className="gauge-progress-arc"
          />
          <text x="55" y="61" textAnchor="middle" className="gauge-text-val" fill="var(--admin-text-h)">
            {value}%
          </text>
        </svg>
      </div>
      <span className="gauge-label">{label}</span>
    </div>
  );
};

// Custom Line/Area SVG Chart component
const AdminSVGChart = ({ data = [], label, colorClass, labels = [] }) => {
  const maxVal = Math.max(...data, 1) * 1.2;
  const chartWidth = 500;
  const chartHeight = 180;
  const paddingX = 40;
  const paddingY = 25;

  const points = data.map((val, index) => {
    const x = paddingX + (index / Math.max(1, data.length - 1)) * (chartWidth - paddingX * 2);
    const y = chartHeight - paddingY - (val / maxVal) * (chartHeight - paddingY * 2);
    return { x, y, value: val };
  });

  const pathD = points.reduce((acc, p, index) => {
    return acc + `${index === 0 ? "M" : "L"} ${p.x} ${p.y}`;
  }, "");

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${chartHeight - paddingY} L ${points[0].x} ${chartHeight - paddingY} Z`
    : "";

  return (
    <div className="svg-chart-card glass-panel">
      <h4 className="chart-title">{label}</h4>
      <div className="svg-wrapper">
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className={`svg-chart ${colorClass}`}>
          <defs>
            <linearGradient id={`grad-${colorClass}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={`var(--chart-${colorClass}-color, #8b5cf6)`} stopOpacity="0.4" />
              <stop offset="100%" stopColor={`var(--chart-${colorClass}-color, #8b5cf6)`} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={paddingX} y1={paddingY} x2={chartWidth - paddingX} y2={paddingY} stroke="var(--admin-border)" strokeDasharray="3 3" />
          <line x1={paddingX} y1={chartHeight / 2} x2={chartWidth - paddingX} y2={chartHeight / 2} stroke="var(--admin-border)" strokeDasharray="3 3" />
          <line x1={paddingX} y1={chartHeight - paddingY} x2={chartWidth - paddingX} y2={chartHeight - paddingY} stroke="var(--admin-border)" />

          {/* Paths */}
          {areaD && <path d={areaD} fill={`url(#grad-${colorClass})`} className="chart-area-path" />}
          {pathD && <path d={pathD} fill="none" stroke={`var(--chart-${colorClass}-color, #8b5cf6)`} strokeWidth="3" className="chart-line-path" />}

          {/* Points */}
          {points.map((p, index) => (
            <g key={index} className="chart-dot-group">
              <circle cx={p.x} cy={p.y} r="5" fill="var(--admin-panel-bg)" stroke={`var(--chart-${colorClass}-color, #8b5cf6)`} strokeWidth="3" className="chart-dot" />

              <rect x={p.x - 16} y={p.y - 28} width="32" height="16" rx="3" fill="var(--admin-text-h)" className="chart-tooltip-bg" />
              <text x={p.x} y={p.y - 17} textAnchor="middle" className="chart-text-value" fill="var(--admin-bg)">
                {p.value}
              </text>

              {labels[index] && (
                <text x={p.x} y={chartHeight - 8} textAnchor="middle" className="chart-axis-label" fill="var(--admin-text)">
                  {labels[index]}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

// Custom inline SVG sparkline graph
const renderDiagnosticSparkline = (data = [], isGreen) => {
  const width = 100;
  const height = 35;
  const paddingY = 3;

  if (data.length === 0) return null;

  const minVal = Math.min(...data);
  const maxVal = Math.max(...data);
  const valRange = maxVal - minVal;

  const points = data.map((val, index) => {
    const x = (index / Math.max(1, data.length - 1)) * width;
    const y = valRange === 0
      ? height / 2
      : height - paddingY - ((val - minVal) / valRange) * (height - paddingY * 2);
    return { x, y };
  });

  const pathD = points.reduce((acc, p, index) => {
    return acc + `${index === 0 ? "M" : "L"} ${p.x} ${p.y}`;
  }, "");

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  const strokeColor = isGreen ? "#10b981" : "#ef4444";
  const gradId = `sparkline-grad-${Math.random().toString(36).substring(2, 9)}`;
  const filterId = `sparkline-glow-${Math.random().toString(36).substring(2, 9)}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.35" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
        </linearGradient>
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <path d={areaD} fill={`url(#${gradId})`} />
      <path
        d={pathD}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${filterId})`}
      />
      {points.length > 0 && (
        <circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r="2.5"
          fill={strokeColor}
          stroke="var(--admin-panel-bg)"
          strokeWidth="1"
        />
      )}
    </svg>
  );
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const isSuperAdmin = user?.email === "adminsachin@gmail.com";
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem("ce_admin_activeTab") || "overview");
  const [logLevelFilter, setLogLevelFilter] = useState("ALL");
  const [hoveredHeatCell, setHoveredHeatCell] = useState(null);
  useEffect(() => {
    localStorage.setItem("ce_admin_activeTab", activeTab);
  }, [activeTab]);
  const { resolvedTheme: theme, toggleTheme } = useTheme();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Loading states
  const [loadingStats, setLoadingStats] = useState(true);

  // Administrative billing states
  const [billingStats, setBillingStats] = useState(null);
  const [billingTransactions, setBillingTransactions] = useState([]);
  const [billingLoading, setBillingLoading] = useState(false);
  const [adminSelectedUserId, setAdminSelectedUserId] = useState("");
  const [adminUpdatePlan, setAdminUpdatePlan] = useState("Free");
  const [adminUpdateStatus, setAdminUpdateStatus] = useState("active");
  const [adminIsSubmittingPlan, setAdminIsSubmittingPlan] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingRatings, setLoadingRatings] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [error, setError] = useState(null);

  // Data states
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [messages, setMessages] = useState([]);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Login Logs State
  const [loginLogs, setLoginLogs] = useState([]);
  const [expandedUserLogs, setExpandedUserLogs] = useState({});
  const [loadingLoginLogs, setLoadingLoginLogs] = useState(true);
  const [loginLogSearch, setLoginLogSearch] = useState("");
  const [loginLogFilter, setLoginLogFilter] = useState("all");
  const [loginLogPage, setLoginLogPage] = useState(1);
  const [loginLogPagination, setLoginLogPagination] = useState({ totalPages: 1, totalLogs: 0 });

  // Stories State
  const [stories, setStories] = useState([]);
  const [loadingStories, setLoadingStories] = useState(true);
  const [storyPage, setStoryPage] = useState(1);
  const [storyPagination, setStoryPagination] = useState({ totalPages: 1, totalStories: 0 });
  const [feedSubTab, setFeedSubTab] = useState("posts");
  const [copiedPostLinkId, setCopiedPostLinkId] = useState(null);
  const [feedViewMode, setFeedViewMode] = useState("creators"); // "creators" | "posts" | "stories"
  const [feedContentFilter, setFeedContentFilter] = useState("all"); // "all" | "active" | "hidden" | "flagged" | "featured"

  // Developer Profile & Auth logs modal states
  const [selectedUserLogs, setSelectedUserLogs] = useState(null);
  const [userLogsForModal, setUserLogsForModal] = useState([]);
  const [loadingModalLogs, setLoadingModalLogs] = useState(false);
  const [modalActiveTab, setModalActiveTab] = useState("sessions");
  const [userPostsForModal, setUserPostsForModal] = useState([]);
  const [userStoriesForModal, setUserStoriesForModal] = useState([]);
  const [loadingModalPosts, setLoadingModalPosts] = useState(false);
  const [loadingModalStories, setLoadingModalStories] = useState(false);
  const [expandedModalPostLegal, setExpandedModalPostLegal] = useState({});
  const [modalSessionSearch, setModalSessionSearch] = useState("");
  const [modalSessionFilter, setModalSessionFilter] = useState("all");
  const [userReportsForModal, setUserReportsForModal] = useState([]);
  const [loadingModalReports, setLoadingModalReports] = useState(false);
  const [modalReportCategory, setModalReportCategory] = useState("all");

  // Feed Moderation states
  const [postStatusFilter, setPostStatusFilter] = useState("all");
  const [expandedPostLegal, setExpandedPostLegal] = useState({});
  const [savingCompliance, setSavingCompliance] = useState({});
  const [selectedPostsBulk, setSelectedPostsBulk] = useState([]);
  const [selectedPostAnalytics, setSelectedPostAnalytics] = useState(null);
  const [selectedPostReports, setSelectedPostReports] = useState(null);
  const [storySearch, setStorySearch] = useState("");
  const [storyStatusFilter, setStoryStatusFilter] = useState("all");

  // Appeals State
  const [appeals, setAppeals] = useState([]);
  const [loadingAppeals, setLoadingAppeals] = useState(false);
  const [selectedAppealForReview, setSelectedAppealForReview] = useState(null);
  const [appealAdminNotes, setAppealAdminNotes] = useState("");
  const [resolvingAppeal, setResolvingAppeal] = useState(false);

  // Reported Users State
  const [reportGroups, setReportGroups] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [selectedReportGroup, setSelectedReportGroup] = useState(null);
  const [reportResolutionNotes, setReportResolutionNotes] = useState("");
  const [attachedReportReasons, setAttachedReportReasons] = useState([]);
  const [reportsStatusFilter, setReportsStatusFilter] = useState("pending");

  // Manual User Penalty Form State
  const [issueActionType, setIssueActionType] = useState("Warning Issued");
  const [issueReason, setIssueReason] = useState("");
  const [issueNotes, setIssueNotes] = useState("");
  const [submittingUserAction, setSubmittingUserAction] = useState(false);

  // Radial metrics state (simulated real-time pings oscillation)
  const [cpuUsage, setCpuUsage] = useState(24);
  const [memoryUsage, setMemoryUsage] = useState(48);
  const [networkStats, setNetworkStats] = useState(98);

  // Live Terminal Logs state
  const [terminalLogs, setTerminalLogs] = useState([
    { id: 1, time: "23:18:01", type: "SYSTEM", text: "Secure back-office control connection pool initialized." },
    { id: 2, time: "23:18:02", type: "DB", text: "MongoDB cluster synchronization verified. Latency: 12ms." },
    { id: 3, time: "23:18:05", type: "DOCKER", text: "Docker compiler instance pool active: 4 sandboxes ready." }
  ]);
  const consoleBodyRef = useRef(null);

  // Config Sliders state
  const [configMaxRooms, setConfigMaxRooms] = useState(5);
  const [configTimeout, setConfigTimeout] = useState(8);
  const [configPoolLimit, setConfigPoolLimit] = useState(150);

  // Search & Pagination states
  const [userSearch, setUserSearch] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [userPagination, setUserPagination] = useState({ totalPages: 1, totalUsers: 0 });
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [userSortBy, setUserSortBy] = useState("newest");

  const [roomSearch, setRoomSearch] = useState("");
  const [roomPage, setRoomPage] = useState(1);
  const [roomPagination, setRoomPagination] = useState({ totalPages: 1, totalRooms: 0 });
  const [roomPrivacyFilter, setRoomPrivacyFilter] = useState("all");
  const [roomLangFilter, setRoomLangFilter] = useState("all");
  const [roomSortBy, setRoomSortBy] = useState("newest");
  const [selectedRoomForEdit, setSelectedRoomForEdit] = useState(null);
  const [editRoomForm, setEditRoomForm] = useState({
    title: "",
    description: "",
    language: "javascript",
    isPrivate: false
  });
  const [savingRoomEdit, setSavingRoomEdit] = useState(false);
  const [roomModalActiveTab, setRoomModalActiveTab] = useState("participants");
  const [roomMessagesForModal, setRoomMessagesForModal] = useState([]);
  const [loadingRoomMessages, setLoadingRoomMessages] = useState(false);
  const [adminRoomMsgText, setAdminRoomMsgText] = useState("");
  const [sendingRoomMsg, setSendingRoomMsg] = useState(false);

  const [messageSearch, setMessageSearch] = useState("");
  const [messagePage, setMessagePage] = useState(1);
  const [messagePagination, setMessagePagination] = useState({ totalPages: 1, totalMessages: 0 });
  const [expandedRooms, setExpandedRooms] = useState({});

  // Confirmation Modals
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: "", // "deleteUser", "deleteRoom", "deleteRating", "changeRole", "suspendUser", "deleteMessage", "toggleMaintenance", "deleteAd"
    targetId: null,
    targetName: "",
    extraData: null
  });

  // Toasts Alert
  const [toasts, setToasts] = useState([]);

  // Announcements Broadcast states
  const [announcements, setAnnouncements] = useState([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(false);
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annType, setAnnType] = useState("ANNOUNCEMENT");
  const [annSeverity, setAnnSeverity] = useState("INFO");

  // Ads Management states
  const [ads, setAds] = useState([]);
  const [loadingAds, setLoadingAds] = useState(false);
  const [adTitle, setAdTitle] = useState("");
  const [adUrl, setAdUrl] = useState("");
  const [adFormat, setAdFormat] = useState("SIDEBAR");
  const [adImageFile, setAdImageFile] = useState(null);
  const [adImagePreview, setAdImagePreview] = useState("");

  // Help Desk states
  const [adminTickets, setAdminTickets] = useState([]);
  const [loadingAdminTickets, setLoadingAdminTickets] = useState(false);
  const [selectedAdminTicket, setSelectedAdminTicket] = useState(null);
  const [loadingAdminTicketDetails, setLoadingAdminTicketDetails] = useState(false);
  const [adminReplyMessage, setAdminReplyMessage] = useState("");
  const [sendingAdminReply, setSendingAdminReply] = useState(false);

  // Loading states for dynamic spinner buttons
  const [submittingAd, setSubmittingAd] = useState(false);
  const [submittingAnnouncement, setSubmittingAnnouncement] = useState(false);
  const [confirmingAction, setConfirmingAction] = useState(false);

  // Feed Moderation states
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [postSearch, setPostSearch] = useState("");
  const [postPage, setPostPage] = useState(1);
  const [postPagination, setPostPagination] = useState({ totalPages: 1, totalPosts: 0 });
  const [editingPostId, setEditingPostId] = useState(null);
  const [editingPostText, setEditingPostText] = useState("");
  const [expandedPosts, setExpandedPosts] = useState({});
  const [feedStats, setFeedStats] = useState({ totalPosts: 0, flaggedPosts: 0, hiddenPosts: 0, totalComments: 0 });

  // Grouped Feed states
  const [feedUsers, setFeedUsers] = useState([]);
  const [feedSearch, setFeedSearch] = useState("");
  const [feedPage, setFeedPage] = useState(1);
  const [feedPagination, setFeedPagination] = useState({ totalPages: 1, totalUsers: 0 });
  const [expandedUserFeed, setExpandedUserFeed] = useState({});
  const [expandedUserSubTab, setExpandedUserSubTab] = useState({});



  const addToast = (message, type = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Clear bypass redirection on load so that future returns are gated
  useEffect(() => {
    localStorage.removeItem("ceBypassAdminRedirect");
  }, []);

  // Real-time synchronization via Socket.IO
  useEffect(() => {
    const handlePostCreated = (newPost) => {
      setPosts((prev) => {
        if (prev.some((p) => p.id === newPost._id || p.id === newPost.id)) return prev;
        const formattedPost = {
          id: newPost._id,
          text: newPost.text,
          techStack: newPost.techStack || [],
          image: newPost.image || "",
          images: newPost.images || [],
          likesCount: newPost.likes ? newPost.likes.length : 0,
          comments: newPost.comments || [],
          status: newPost.status || "active",
          legalCase: newPost.legalCase || {
            caseId: "",
            infringementType: "None",
            caseStatus: "Resolved",
            notes: "",
            actionTakenBy: "",
            actionDate: null
          },
          createdAt: newPost.createdAt,
          author: newPost.author ? {
            id: newPost.author._id || newPost.author.id,
            username: newPost.author.username,
            email: newPost.author.email,
            avatar: newPost.author.avatar,
            title: newPost.author.title
          } : { username: "Unknown / Deleted User" }
        };
        return [formattedPost, ...prev];
      });
      setFeedStats((prev) => ({
        ...prev,
        totalPosts: prev.totalPosts + 1
      }));
    };

    const handlePostDeleted = ({ postId }) => {
      let deletedPost = null;
      setPosts((prev) => {
        deletedPost = prev.find((p) => p.id === postId || p._id === postId);
        return prev.filter((p) => p.id !== postId && p._id !== postId);
      });
      if (deletedPost) {
        setFeedStats((prev) => {
          const next = { ...prev };
          next.totalPosts = Math.max(0, next.totalPosts - 1);
          if (deletedPost.status === "flagged") next.flaggedPosts = Math.max(0, next.flaggedPosts - 1);
          if (deletedPost.status === "hidden") next.hiddenPosts = Math.max(0, next.hiddenPosts - 1);
          next.totalComments = Math.max(0, next.totalComments - (deletedPost.comments ? deletedPost.comments.length : 0));
          return next;
        });
      }
    };

    const handlePostLiked = ({ postId, likes, likesCount }) => {
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === postId || p._id === postId) {
            return {
              ...p,
              likesCount: likesCount !== undefined ? likesCount : (likes ? likes.length : p.likesCount)
            };
          }
          return p;
        })
      );
    };

    const handlePostCommented = ({ postId, comments, commentsCount }) => {
      let commentDiff = 0;
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === postId || p._id === postId) {
            const oldCommentsCount = p.comments ? p.comments.length : 0;
            const newCommentsCount = comments ? comments.length : (commentsCount || 0);
            commentDiff = newCommentsCount - oldCommentsCount;
            return { ...p, comments: comments || [] };
          }
          return p;
        })
      );
      if (commentDiff !== 0) {
        setFeedStats((prev) => ({
          ...prev,
          totalComments: Math.max(0, prev.totalComments + commentDiff)
        }));
      }
    };

    const handleAdminPostAction = ({ postId, post: updatedPost }) => {
      let oldStatus = "";
      let newStatus = "";
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === postId || p._id === postId) {
            oldStatus = p.status || "active";
            newStatus = updatedPost.status || oldStatus;
            return {
              ...p,
              ...updatedPost,
              id: postId,
              author: p.author
            };
          }
          return p;
        })
      );
      if (oldStatus && newStatus && oldStatus !== newStatus) {
        setFeedStats((prev) => {
          const next = { ...prev };
          if (oldStatus === "flagged") next.flaggedPosts = Math.max(0, next.flaggedPosts - 1);
          if (oldStatus === "hidden") next.hiddenPosts = Math.max(0, next.hiddenPosts - 1);
          if (newStatus === "flagged") next.flaggedPosts += 1;
          if (newStatus === "hidden") next.hiddenPosts += 1;
          return next;
        });
      }
    };

    const handleUserStatus = ({ userId, isOnline }) => {
      setStats((prev) => {
        if (!prev) return prev;
        const updatedOnlineCount = isOnline
          ? Math.min(prev.totalUsers || 100, (prev.onlineUsers || 0) + 1)
          : Math.max(0, (prev.onlineUsers || 0) - 1);

        setNetworkStats(Math.min(100, Math.max(10, 20 + updatedOnlineCount * 8)));

        let updatedList = prev.onlineUsersList || [];
        if (!isOnline) {
          updatedList = updatedList.filter((u) => u.id !== userId && u._id !== userId);
        }
        return {
          ...prev,
          onlineUsers: updatedOnlineCount,
          onlineUsersList: updatedList
        };
      });
    };

    socket.on("post:created", handlePostCreated);
    socket.on("post:deleted", handlePostDeleted);
    socket.on("post:commented", handlePostCommented);
    socket.on("admin-post-action", handleAdminPostAction);
    socket.on("user:status", handleUserStatus);

    const unsubPostLikes = subscribeToLikes("POST", (data) => {
      handlePostLiked({ postId: data.entityId, likes: data.likes, likesCount: data.likesCount });
    });

    return () => {
      socket.off("post:created", handlePostCreated);
      socket.off("post:deleted", handlePostDeleted);
      socket.off("post:commented", handlePostCommented);
      socket.off("admin-post-action", handleAdminPostAction);
      socket.off("user:status", handleUserStatus);
      unsubPostLikes();
    };
  }, []);



  // CPU/RAM Live simulation oscillations
  useEffect(() => {
    const interval = setInterval(() => {
      setCpuUsage((prev) => {
        const offset = Math.floor(Math.random() * 5) - 2; // -2 to +2
        return Math.min(100, Math.max(5, prev + offset));
      });
      setMemoryUsage((prev) => {
        const offset = Math.floor(Math.random() * 3) - 1; // -1 to +1
        return Math.min(100, Math.max(10, prev + offset));
      });
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  // System Logger simulation intervals
  useEffect(() => {
    const logTemplates = [
      { type: "SYSTEM", text: "Secure socket cluster handshake verified for user channel." },
      { type: "DB", text: "MongoDB connection latency validated: 14ms." },
      { type: "DOCKER", text: "Sandbox compilation sandbox cache hit for: javascript." },
      { type: "SECURITY", text: "Audit: JWT token signature validation successful." },
      { type: "COMPILER", text: "Cleaned docker execution memory workspace folder." },
      { type: "INFO", text: "Public stats aggregation completed in 4ms." }
    ];

    const interval = setInterval(() => {
      const template = logTemplates[Math.floor(Math.random() * logTemplates.length)];
      const now = new Date();
      const timeStr = now.toTimeString().split(" ")[0];

      setTerminalLogs((prev) => {
        const nextLogs = [
          ...prev,
          { id: Date.now(), time: timeStr, type: template.type, text: template.text }
        ];
        return nextLogs.slice(-20); // Cap logs list size
      });
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // Auto scroll console terminal logger
  useEffect(() => {
    if (activeTab === "overview" && consoleBodyRef.current) {
      const el = consoleBodyRef.current;
      const timer = setTimeout(() => {
        el.scrollTop = el.scrollHeight;
      }, 30);
      return () => clearTimeout(timer);
    }
  }, [terminalLogs, activeTab]);

  // Sync Diagnostics
  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const data = await getAdminStats();
      if (data.success) {
        setStats(data.stats);
        if (data.stats.onlineUsers !== undefined) {
          // Update sockets indicator gauge based on online users
          setNetworkStats(Math.min(100, Math.max(10, 20 + data.stats.onlineUsers * 8)));
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load statistics.");
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const data = await getAdminUsers(userPage, 10, userSearch);
      if (data.success) {
        setUsers(data.users);
        setAdmins(data.admins || []);
        setUserPagination(data.pagination);
      }
    } catch (err) {
      addToast("Failed to fetch user list", "error");
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchRooms = async () => {
    setLoadingRooms(true);
    try {
      const data = await getAdminRooms(roomPage, 10, roomSearch);
      if (data.success) {
        setRooms(data.rooms);
        setRoomPagination(data.pagination);
      }
    } catch (err) {
      addToast("Failed to fetch collaboration rooms", "error");
    } finally {
      setLoadingRooms(false);
    }
  };

  const fetchRatings = async () => {
    setLoadingRatings(true);
    try {
      const data = await getAdminRatings();
      if (data.success) {
        setRatings(data.ratings);
      }
    } catch (err) {
      addToast("Failed to fetch ratings feedback", "error");
    } finally {
      setLoadingRatings(false);
    }
  };

  const fetchMessages = async () => {
    setLoadingMessages(true);
    try {
      const data = await getRecentMessages(messagePage, 12, messageSearch);
      if (data.success) {
        setMessages(data.messages);
        setMessagePagination(data.pagination);
      }
    } catch (err) {
      addToast("Failed to fetch chat logs", "error");
    } finally {
      setLoadingMessages(false);
    }
  };

  const fetchLoginLogs = async () => {
    setLoadingLoginLogs(true);
    try {
      const data = await getAdminLoginLogs(loginLogPage, 10, loginLogSearch);
      if (data.success) {
        setLoginLogs(data.users || []);
        setLoginLogPagination(data.pagination);
      }
    } catch (err) {
      addToast("Failed to fetch login logs", "error");
    } finally {
      setLoadingLoginLogs(false);
    }
  };

  const fetchReports = async () => {
    setLoadingReports(true);
    try {
      const data = await getAdminReports(reportsStatusFilter);
      if (data.success) {
        setReportGroups(data.groups || []);
      }
    } catch (err) {
      addToast("Failed to fetch reported users list", "error");
    } finally {
      setLoadingReports(false);
    }
  };

  const handleResolveReports = async (userId, actionType) => {
    try {
      const res = await resolveAdminReports(userId, actionType, reportResolutionNotes);
      if (res.success) {
        addToast(res.message, "success");
        setReportResolutionNotes("");
        setSelectedReportGroup(null);
        fetchReports();
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }
  };

  const handleViewUserLogs = async (targetUser) => {
    setSelectedUserLogs(targetUser);
    setLoadingModalLogs(true);
    setLoadingModalPosts(true);
    setLoadingModalStories(true);
    setUserLogsForModal([]);
    setUserPostsForModal([]);
    setUserStoriesForModal([]);
    setUserReportsForModal([]);
    setLoadingModalReports(true);
    setModalActiveTab("sessions");
    setModalSessionSearch("");
    setModalSessionFilter("all");
    setModalReportCategory("all");
    try {
      const data = await getAdminLoginLogs(1, 10, "", targetUser.id);
      if (data.success) {
        setUserLogsForModal(data.logs);
      }
    } catch (err) {
      addToast("Failed to load developer session history", "error");
    } finally {
      setLoadingModalLogs(false);
    }
    try {
      const postData = await getAdminPosts(1, 20, "", "all", targetUser.id);
      if (postData.success) {
        setUserPostsForModal(postData.posts);
      }
    } catch (err) {
      addToast("Failed to load developer posts", "error");
    } finally {
      setLoadingModalPosts(false);
    }
    try {
      const storyData = await getAdminStories(1, 20, "", "all", targetUser.id);
      if (storyData.success) {
        setUserStoriesForModal(storyData.stories);
      }
    } catch (err) {
      addToast("Failed to load developer stories", "error");
    } finally {
      setLoadingModalStories(false);
    }
    try {
      const repData = await getAdminReports("all", targetUser.id);
      if (repData.success) {
        const list = (repData.groups || []).flatMap((g) => g.reports || []);
        setUserReportsForModal(list);
      }
    } catch (err) {
      // non-fatal if reports fail
    } finally {
      setLoadingModalReports(false);
    }
  };

  const fetchMaintenanceMode = async () => {
    try {
      const data = await getMaintenanceStatus();
      if (data.success) {
        setMaintenanceMode(data.maintenanceMode);
      }
    } catch (err) {
      addToast("Failed to check maintenance status", "error");
    }
  };

  const fetchAnnouncements = async () => {
    setLoadingAnnouncements(true);
    try {
      const data = await getAdminAnnouncements();
      if (data.success) {
        setAnnouncements(data.announcements);
      }
    } catch (err) {
      addToast("Failed to fetch system announcements", "error");
    } finally {
      setLoadingAnnouncements(false);
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) {
      addToast("Title and message content are required", "error");
      return;
    }
    setSubmittingAnnouncement(true);
    try {
      const data = await createAdminAnnouncement({
        title: annTitle,
        content: annContent,
        type: annType,
        severity: annSeverity
      });
      if (data.success) {
        addToast("Broadcast announcement posted successfully", "success");
        setAnnTitle("");
        setAnnContent("");
        setAnnType("ANNOUNCEMENT");
        setAnnSeverity("INFO");
        fetchAnnouncements();
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message || "Failed to post announcement", "error");
    } finally {
      setSubmittingAnnouncement(false);
    }
  };

  const handleDeleteAnnouncementClick = (annId, title) => {
    setConfirmModal({
      isOpen: true,
      type: "deleteAnnouncement",
      targetId: annId,
      targetName: title
    });
  };

  const fetchAds = async () => {
    setLoadingAds(true);
    try {
      const data = await getAdminAds();
      if (data.success) {
        setAds(data.ads || []);
      }
    } catch (err) {
      addToast("Failed to fetch advertisements", "error");
    } finally {
      setLoadingAds(false);
    }
  };

  const fetchFeedContent = async () => {
    setLoadingPosts(true);
    setLoadingStories(true);
    try {
      const data = await getAdminPosts(feedPage, 10, feedSearch, "all", "", true);
      if (data.success) {
        setFeedUsers(data.users || []);
        setFeedPagination(data.pagination);
        if (data.stats) {
          setFeedStats(data.stats);
        }
      }
    } catch (err) {
      addToast("Failed to fetch grouped feed content", "error");
    } finally {
      setLoadingPosts(false);
      setLoadingStories(false);
    }
  };

  const fetchPosts = async () => {
    await fetchFeedContent();
  };

  const fetchStories = async () => {
    await fetchFeedContent();
  };

  const handleSaveCompliance = async (postId, status, legalData) => {
    setSavingCompliance(prev => ({ ...prev, [postId]: true }));
    try {
      const res = await updateAdminPostStatus(postId, status, legalData);
      if (res.success) {
        addToast("Legal compliance details saved successfully", "success");
        let oldStatus = "active";
        setPosts(prev => prev.map(p => {
          if (p.id === postId || p._id === postId) {
            oldStatus = p.status || "active";
            return { ...p, status, legalCase: res.post.legalCase };
          }
          return p;
        }));

        // Update stats locally
        setFeedStats(prev => {
          const next = { ...prev };
          if (oldStatus === "flagged") next.flaggedPosts = Math.max(0, next.flaggedPosts - 1);
          if (oldStatus === "hidden") next.hiddenPosts = Math.max(0, next.hiddenPosts - 1);

          if (status === "flagged") next.flaggedPosts += 1;
          if (status === "hidden") next.hiddenPosts += 1;

          return next;
        });
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message || "Failed to update compliance details", "error");
    } finally {
      setSavingCompliance(prev => ({ ...prev, [postId]: false }));
    }
  };

  const patchPostInLists = (postId, patch) => {
    setPosts((prev) => prev.map((p) => ((p.id === postId || p._id === postId) ? { ...p, ...patch } : p)));
    setFeedUsers((prev) =>
      prev.map((dev) => ({
        ...dev,
        posts: (dev.posts || []).map((p) => ((p.id === postId || p._id === postId) ? { ...p, ...patch } : p))
      }))
    );
  };

  const patchStoryInLists = (storyId, patch) => {
    setStories((prev) => prev.map((s) => ((s.id === storyId || s._id === storyId) ? { ...s, ...patch } : s)));
    setFeedUsers((prev) =>
      prev.map((dev) => ({
        ...dev,
        stories: (dev.stories || []).map((s) => ((s.id === storyId || s._id === storyId) ? { ...s, ...patch } : s))
      }))
    );
  };

  const handleStatusChange = async (postId, status) => {
    let prevStatus = "active";
    const existing =
      posts.find((p) => p.id === postId || p._id === postId) ||
      feedUsers.flatMap((d) => d.posts || []).find((p) => p.id === postId || p._id === postId);
    if (existing) prevStatus = existing.status || "active";

    // Optimistic instant UI update
    patchPostInLists(postId, { status });
    setFeedStats((prev) => {
      const next = { ...prev };
      if (prevStatus === "flagged") next.flaggedPosts = Math.max(0, next.flaggedPosts - 1);
      if (prevStatus === "hidden") next.hiddenPosts = Math.max(0, next.hiddenPosts - 1);
      if (status === "flagged") next.flaggedPosts += 1;
      if (status === "hidden") next.hiddenPosts += 1;
      return next;
    });

    try {
      const res = await updateAdminPostStatus(postId, status);
      if (res.success) {
        addToast(res.message, "success");
        return true;
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message || "Failed to update status", "error");
    }

    // Rollback on failure
    patchPostInLists(postId, { status: prevStatus });
    setFeedStats((prev) => {
      const next = { ...prev };
      if (status === "flagged") next.flaggedPosts = Math.max(0, next.flaggedPosts - 1);
      if (status === "hidden") next.hiddenPosts = Math.max(0, next.hiddenPosts - 1);
      if (prevStatus === "flagged") next.flaggedPosts += 1;
      if (prevStatus === "hidden") next.hiddenPosts += 1;
      return next;
    });
    return false;
  };

  const handleTogglePin = async (post) => {
    const targetId = post.id || post._id;
    const prevVal = !!post.isPinned;
    const nextVal = !prevVal;

    // Optimistic instant UI update
    patchPostInLists(targetId, { isPinned: nextVal });
    setFeedStats((prev) => ({
      ...prev,
      pinnedPosts: Math.max(0, (prev.pinnedPosts || 0) + (nextVal ? 1 : -1))
    }));

    try {
      const res = await updateAdminPostStatus(targetId, post.status, { isPinned: nextVal });
      if (res.success) {
        addToast(nextVal ? "Post pinned successfully" : "Post unpinned successfully", "success");
        return;
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }

    // Rollback on failure
    patchPostInLists(targetId, { isPinned: prevVal });
    setFeedStats((prev) => ({
      ...prev,
      pinnedPosts: Math.max(0, (prev.pinnedPosts || 0) + (prevVal ? 1 : -1))
    }));
  };

  const handleToggleFeature = async (post) => {
    const targetId = post.id || post._id;
    const prevVal = !!post.isFeatured;
    const nextVal = !prevVal;

    // Optimistic instant UI update
    patchPostInLists(targetId, { isFeatured: nextVal });
    setFeedStats((prev) => ({
      ...prev,
      featuredPosts: Math.max(0, (prev.featuredPosts || 0) + (nextVal ? 1 : -1))
    }));

    try {
      const res = await updateAdminPostStatus(targetId, post.status, { isFeatured: nextVal });
      if (res.success) {
        addToast(nextVal ? "Post featured successfully" : "Post unfeatured successfully", "success");
        return;
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }

    // Rollback on failure
    patchPostInLists(targetId, { isFeatured: prevVal });
    setFeedStats((prev) => ({
      ...prev,
      featuredPosts: Math.max(0, (prev.featuredPosts || 0) + (prevVal ? 1 : -1))
    }));
  };

  const handleToggleCommentsLock = async (post) => {
    try {
      const targetId = post.id || post._id;
      const nextVal = !post.commentsLocked;
      const res = await updateAdminPostStatus(targetId, post.status, { commentsLocked: nextVal });
      if (res.success) {
        addToast(nextVal ? "Comments locked successfully" : "Comments unlocked successfully", "success");
        setPosts(prev => prev.map(p => (p.id === targetId || p._id === targetId) ? { ...p, commentsLocked: nextVal } : p));
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }
  };

  const handleToggleLikesDisabled = async (post) => {
    try {
      const targetId = post.id || post._id;
      const nextVal = !post.likesDisabled;
      const res = await updateAdminPostStatus(targetId, post.status, { likesDisabled: nextVal });
      if (res.success) {
        addToast(nextVal ? "Likes disabled successfully" : "Likes enabled successfully", "success");
        setPosts(prev => prev.map(p => (p.id === targetId || p._id === targetId) ? { ...p, likesDisabled: nextVal } : p));
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }
  };

  const handleToggleSensitive = async (post) => {
    try {
      const targetId = post.id || post._id;
      const nextVal = !post.isSensitive;
      const res = await updateAdminPostStatus(targetId, post.status, { isSensitive: nextVal });
      if (res.success) {
        addToast(nextVal ? "Post marked as sensitive" : "Sensitive flag removed", "success");
        setPosts(prev => prev.map(p => (p.id === targetId || p._id === targetId) ? { ...p, isSensitive: nextVal } : p));
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }
  };

  const handleSaveEditedText = async (postId, text, currentStatus) => {
    try {
      const res = await updateAdminPostStatus(postId, currentStatus || "active", { text });
      if (res.success) {
        addToast("Post content updated successfully", "success");
        setPosts(prev => prev.map(p => (p.id === postId || p._id === postId) ? { ...p, text } : p));
        setEditingPostId(null);
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }
  };

  // Parsing Helpers for Markdown, Code, Polls, Repos, and Events
  const parseMarkdown = (text) => {
    if (!text) return "";
    let html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Bold/Italics
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Code block (with vertical scroll if it exceeds 180px)
    html = html.replace(/```([a-zA-Z0-9]*)(?:\r?\n)([\s\S]*?)```/g, (match, lang, code) => {
      return `<pre style="background:#09090f; border:1px solid rgba(255,255,255,0.06); padding:12px; border-radius:10px; font-family:'Fira Code', monospace; font-size:0.8rem; overflow:auto; max-height:180px; margin:12px 0; max-width:100%; box-sizing:border-box;"><div style="display:flex; justify-content:space-between; font-size:0.65rem; color:#64748b; margin-bottom:6px; text-transform:uppercase; position:sticky; top:0; background:#09090f; padding-bottom:4px;"><span>${lang || "code"}</span></div><code style="color:#38bdf8; white-space:pre; display:block;">${code}</code></pre>`;
    });

    // Inline Code
    html = html.replace(/`([^`\r\n]+)`/g, '<code style="background:rgba(255,255,255,0.06); padding:2px 6px; border-radius:4px; font-family:monospace; color:#fb7185;">$1</code>');

    // Hashtags
    html = html.replace(/#([a-zA-Z0-9_]+)/g, '<span style="color:#8b5cf6; font-weight:600;">#$1</span>');

    // Mentions
    html = html.replace(/@([a-zA-Z0-9_]+)/g, '<span style="color:#06b6d4; font-weight:600;">@$1</span>');

    html = html.replace(/\n/g, "<br />");

    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  };

  const parsePollBlock = (postId, text) => {
    if (!text || !text.includes("[POLL_QUESTION]")) return null;
    const matchQ = text.match(/\[POLL_QUESTION\] (.*)/);
    const matchO = text.match(/\[POLL_OPTS\] (.*)/);
    if (!matchQ || !matchO) return null;

    const question = matchQ[1].split("\n")[0];
    const opts = matchO[1].split(",").map(o => o.trim());

    return (
      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "10px", padding: "12px", margin: "10px 0" }}>
        <h5 style={{ margin: "0 0 8px 0", color: "var(--accent)", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "6px" }}>
          📊 Developer Poll (Moderation)
        </h5>
        <p style={{ margin: "0 0 10px 0", color: "var(--admin-text-h)", fontSize: "0.78rem", fontWeight: "600" }}>{question}</p>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {opts.map((opt, idx) => (
            <div
              key={idx}
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "var(--admin-text)",
                padding: "8px 10px",
                borderRadius: "6px",
                fontSize: "0.74rem"
              }}
            >
              {opt}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const parseRepoBlock = (text) => {
    if (!text || !text.includes("[REPO]")) return null;
    const match = text.match(/\[REPO\] (.*)/);
    if (!match) return null;
    const repoName = match[1].split("\n")[0].trim();

    return (
      <div
        style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: "10px",
          padding: "12px",
          margin: "10px 0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ color: "#fbbf24", fontSize: "0.9rem" }}>⭐</span>
          <div>
            <h6 style={{ margin: 0, color: "#60a5fa", fontSize: "0.78rem", fontWeight: "750" }}>{repoName}</h6>
            <span style={{ fontSize: "0.68rem", color: "var(--admin-text-muted)" }}>Linked GitHub Repository</span>
          </div>
        </div>
      </div>
    );
  };

  const parseEventBlock = (text) => {
    if (!text || !text.includes("[EVENT]")) return null;
    const match = text.match(/\[EVENT\] (.*)/);
    if (!match) return null;
    const parts = match[1].split("\n")[0].split("&").map(p => p.trim());
    const title = parts[0];
    const date = parts[1] || "Upcoming Date";

    return (
      <div style={{ background: "rgba(99,102,241,0.04)", border: "1px solid rgba(99,102,241,0.15)", borderRadius: "10px", padding: "12px", margin: "10px 0", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ color: "#818cf8", fontSize: "0.9rem" }}>📅</span>
        <div>
          <h6 style={{ margin: 0, color: "var(--admin-text-h)", fontSize: "0.78rem", fontWeight: "750" }}>{title}</h6>
          <span style={{ fontSize: "0.68rem", color: "#a5b4fc" }}>Event Date: {date}</span>
        </div>
      </div>
    );
  };

  const renderPostImages = (post) => {
    const postImages = post.images && post.images.length > 0 ? post.images : (post.image ? [post.image] : []);
    if (postImages.length === 0) return null;

    return (
      <div style={{ display: "grid", gridTemplateColumns: postImages.length > 1 ? "repeat(auto-fit, minmax(120px, 1fr))" : "1fr", gap: "8px", marginTop: "10px", borderRadius: "8px", overflow: "hidden" }}>
        {postImages.map((src, idx) => (
          <div key={idx} style={{ borderRadius: "6px", overflow: "hidden", border: "1px solid var(--admin-border-subtle)", position: "relative", paddingBottom: "66.6%", height: 0 }}>
            <img src={src} alt={`Attachment ${idx}`} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ))}
      </div>
    );
  };

  const fetchSubscriptionsData = async () => {
    try {
      setBillingLoading(true);
      const [statsRes, txnsRes] = await Promise.all([
        adminGetSubscriptionStats(),
        adminGetTransactionsList()
      ]);
      if (statsRes.success) {
        setBillingStats(statsRes.stats);
      }
      if (txnsRes.success) {
        setBillingTransactions(txnsRes.transactions);
      }
    } catch (error) {
      console.error("Failed to load admin billing stats:", error);
    } finally {
      setBillingLoading(false);
    }
  };

  const handleAdminUpdateUserSubscription = async (e) => {
    e.preventDefault();
    if (!adminSelectedUserId.trim()) {
      alert("Please specify a user ID.");
      return;
    }

    try {
      setAdminIsSubmittingPlan(true);
      const res = await adminUpdateUserSubscription(adminSelectedUserId, adminUpdatePlan, adminUpdateStatus);
      if (res.success) {
        alert(res.message);
        setAdminSelectedUserId("");
        fetchSubscriptionsData();
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setAdminIsSubmittingPlan(false);
    }
  };

  const handleResolveSubscription = async (transactionId, action) => {
    const confirmation = window.confirm(`Are you sure you want to ${action === "approve" ? "approve & activate" : "decline"} this subscription?`);
    if (!confirmation) return;

    try {
      setBillingLoading(true);
      const res = await adminResolvePendingSubscription(transactionId, action);
      if (res.success) {
        alert(res.message);
        fetchSubscriptionsData();
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setBillingLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "broadcasts") {
      fetchAnnouncements();
    } else if (activeTab === "ads") {
      fetchAds();
    } else if (activeTab === "tickets") {
      fetchAdminTickets();
    } else if (activeTab === "feed") {
      if (feedSubTab === "posts") {
        fetchPosts();
      } else {
        fetchStories();
      }
    } else if (activeTab === "loginLogs") {
      fetchLoginLogs();
    } else if (activeTab === "appeals") {
      fetchAppealsList();
    } else if (activeTab === "reports") {
      fetchReports();
    } else if (activeTab === "subscriptions") {
      fetchSubscriptionsData();
    }
  }, [activeTab, feedSubTab]);

  useEffect(() => {
    if (activeTab === "feed") {
      fetchFeedContent();
    }
  }, [activeTab, feedPage, feedSearch]);

  useEffect(() => {
    if (activeTab === "loginLogs") {
      fetchLoginLogs();
    }
  }, [loginLogPage, loginLogSearch]);

  useEffect(() => {
    if (activeTab === "reports") {
      fetchReports();
    }
  }, [activeTab, reportsStatusFilter]);

  // Initial runs
  useEffect(() => {
    fetchStats();
    fetchRatings();
    fetchMaintenanceMode();
    fetchFeedContent();
    fetchReports();
    fetchAppealsList();
    fetchAdminTickets();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [userPage, userSearch]);

  useEffect(() => {
    fetchRooms();
  }, [roomPage, roomSearch]);

  useEffect(() => {
    fetchMessages();
  }, [messagePage, messageSearch]);

  // Actions confirmations
  const handleRoleToggle = (userId, currentRole, username) => {
    const nextRole = currentRole === "admin" ? "user" : "admin";
    setConfirmModal({
      isOpen: true,
      type: "changeRole",
      targetId: userId,
      targetName: username,
      extraData: nextRole
    });
  };

  const handleUserSuspensionToggle = (userId, isSuspended, username) => {
    setConfirmModal({
      isOpen: true,
      type: "suspendUser",
      targetId: userId,
      targetName: username,
      extraData: !isSuspended
    });
  };

  const handleDeleteUserClick = (userId, username) => {
    setConfirmModal({
      isOpen: true,
      type: "deleteUser",
      targetId: userId,
      targetName: username
    });
  };

  const handleDeleteRoomClick = (roomId, roomTitle) => {
    setConfirmModal({
      isOpen: true,
      type: "deleteRoom",
      targetId: roomId,
      targetName: roomTitle
    });
  };

  const handleDeleteRatingClick = (ratingId, username) => {
    setConfirmModal({
      isOpen: true,
      type: "deleteRating",
      targetId: ratingId,
      targetName: username
    });
  };

  const handleDeleteMessageClick = (msgId, senderName) => {
    setConfirmModal({
      isOpen: true,
      type: "deleteMessage",
      targetId: msgId,
      targetName: senderName
    });
  };

  const handleDeletePostClick = (postId, authorName) => {
    setConfirmModal({
      isOpen: true,
      type: "deletePost",
      targetId: postId,
      targetName: authorName
    });
  };

  const handleDeleteCommentClick = (postId, commentId, commenterName) => {
    setConfirmModal({
      isOpen: true,
      type: "deleteComment",
      targetId: postId,
      targetName: commenterName,
      extraData: commentId
    });
  };

  const handleDeleteStoryClick = (storyId, username) => {
    setConfirmModal({
      isOpen: true,
      type: "deleteStory",
      targetId: storyId,
      targetName: username
    });
  };

  const handleMaintenanceToggleClick = () => {
    setConfirmModal({
      isOpen: true,
      type: "toggleMaintenance",
      targetId: null,
      targetName: maintenanceMode ? "DISABLE" : "ENABLE",
      extraData: !maintenanceMode
    });
  };

  // Execute confirmation handler
  const executeConfirmation = async () => {
    const { type, targetId, extraData } = confirmModal;
    setConfirmingAction(true);

    try {
      if (type === "changeRole") {
        const res = await updateUserRole(targetId, extraData);
        if (res.success) {
          addToast(res.message, "success");
          fetchUsers();
          fetchStats();
        }
      } else if (type === "suspendUser") {
        const res = await toggleUserSuspension(targetId);
        if (res.success) {
          addToast(res.message, "success");
          fetchUsers();
          fetchStats();
        }
      } else if (type === "deleteUser") {
        const res = await deleteUser(targetId);
        if (res.success) {
          addToast(res.message, "success");
          fetchUsers();
          fetchStats();
        }
      } else if (type === "deleteRoom") {
        const res = await deleteRoom(targetId);
        if (res.success) {
          addToast(res.message, "success");
          fetchRooms();
          fetchStats();
        }
      } else if (type === "deleteRating") {
        const res = await deleteRating(targetId);
        if (res.success) {
          addToast(res.message, "success");
          fetchRatings();
          fetchStats();
        }
      } else if (type === "deleteMessage") {
        const res = await deleteChatMessage(targetId);
        if (res.success) {
          addToast(res.message, "success");
          fetchMessages();
          fetchStats();
        }
      } else if (type === "toggleMaintenance") {
        const res = await toggleMaintenanceMode(extraData);
        if (res.success) {
          addToast(res.message, "success");
          setMaintenanceMode(res.maintenanceMode);
        }
      } else if (type === "deleteAnnouncement") {
        const res = await deleteAdminAnnouncement(targetId);
        if (res.success) {
          addToast(res.message, "success");
          fetchAnnouncements();
        }
      } else if (type === "deleteAd") {
        const res = await deleteAdminAd(targetId);
        if (res.success) {
          addToast(res.message, "success");
          fetchAds();
        }
      } else if (type === "deletePost") {
        const res = await deleteAdminPost(targetId);
        if (res.success) {
          addToast(res.message, "success");
          let deletedPost = null;
          setPosts(prev => {
            deletedPost = prev.find(p => p.id === targetId || p._id === targetId);
            return prev.filter(p => p.id !== targetId && p._id !== targetId);
          });
          if (deletedPost) {
            setFeedStats(prev => {
              const next = { ...prev };
              next.totalPosts = Math.max(0, next.totalPosts - 1);
              if (deletedPost.status === "flagged") next.flaggedPosts = Math.max(0, next.flaggedPosts - 1);
              if (deletedPost.status === "hidden") next.hiddenPosts = Math.max(0, next.hiddenPosts - 1);
              next.totalComments = Math.max(0, next.totalComments - (deletedPost.comments ? deletedPost.comments.length : 0));
              return next;
            });
          }
        }
      } else if (type === "bulkDeletePosts") {
        const res = await bulkDeletePosts(extraData);
        if (res.success) {
          addToast(res.message, "success");
          setSelectedPostsBulk([]);
          fetchPosts();
        }
      } else if (type === "deleteComment") {
        const res = await deleteAdminPostComment(targetId, extraData);
        if (res.success) {
          addToast(res.message, "success");
          setPosts(prev => prev.map(p => p.id === targetId ? { ...p, comments: res.comments } : p));
        }
      } else if (type === "deleteStory") {
        const res = await deleteAdminStory(targetId);
        if (res.success) {
          addToast(res.message, "success");
          fetchStories();
          fetchPosts();
        }
      }
      setConfirmModal((prev) => ({ ...prev, isOpen: false }));
    } catch (err) {
      addToast(err.response?.data?.message || err.message || "Action failed", "error");
    } finally {
      setConfirmingAction(false);
    }
  };

  const handleBulkDeleteClick = () => {
    if (selectedPostsBulk.length === 0) return;
    setConfirmModal({
      isOpen: true,
      type: "bulkDeletePosts",
      targetId: "bulk",
      targetName: `${selectedPostsBulk.length} selected posts`,
      extraData: selectedPostsBulk
    });
  };

  const handleBulkHide = async (hide) => {
    if (selectedPostsBulk.length === 0) return;
    try {
      const res = await bulkHidePosts(selectedPostsBulk, hide);
      if (res.success) {
        addToast(res.message, "success");
        setSelectedPostsBulk([]);
        fetchPosts();
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }
  };

  const handleBulkFeature = async (feature) => {
    if (selectedPostsBulk.length === 0) return;
    try {
      const res = await bulkFeaturePosts(selectedPostsBulk, feature);
      if (res.success) {
        addToast(res.message, "success");
        setSelectedPostsBulk([]);
        fetchPosts();
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }
  };

  const handleToggleStoryHide = async (storyId, currentStatus) => {
    const prevStatus = currentStatus || "active";
    const nextStatus = prevStatus === "hidden" ? "active" : "hidden";

    // Optimistic instant UI update
    patchStoryInLists(storyId, { status: nextStatus });
    setFeedStats((prev) => ({
      ...prev,
      hiddenStories: Math.max(0, (prev.hiddenStories || 0) + (nextStatus === "hidden" ? 1 : -1))
    }));

    try {
      const res = await updateAdminStoryStatus(storyId, nextStatus);
      if (res.success) {
        addToast(res.message, "success");
        return;
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }

    // Rollback on failure
    patchStoryInLists(storyId, { status: prevStatus });
    setFeedStats((prev) => ({
      ...prev,
      hiddenStories: Math.max(0, (prev.hiddenStories || 0) + (prevStatus === "hidden" ? 1 : -1))
    }));
  };

  const handleToggleStoryFeature = async (storyId, currentFeature) => {
    const prevFeature = !!currentFeature;
    const nextFeature = !prevFeature;

    // Optimistic instant UI update
    patchStoryInLists(storyId, { isFeatured: nextFeature });

    try {
      const res = await toggleAdminStoryFeature(storyId, nextFeature);
      if (res.success) {
        addToast(res.message, "success");
        return;
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message, "error");
    }

    // Rollback on failure
    patchStoryInLists(storyId, { isFeatured: prevFeature });
  };

  const handleCopyPostLink = (postId) => {
    const url = `${window.location.origin}/posts/${postId}`;
    navigator.clipboard.writeText(url);
    setCopiedPostLinkId(postId);
    setTimeout(() => {
      setCopiedPostLinkId((prev) => (prev === postId ? null : prev));
    }, 2000);
    addToast("Post link copied to clipboard", "success");
  };

  const handleDeleteAdClick = (adId, title) => {
    setConfirmModal({
      isOpen: true,
      type: "deleteAd",
      targetId: adId,
      targetName: title
    });
  };

  const handleToggleAdStatus = async (adId) => {
    try {
      const res = await toggleAdminAd(adId);
      if (res.success) {
        addToast(res.message, "success");
        fetchAds();
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message || "Failed to toggle status", "error");
    }
  };

  const handleCreateAdSubmit = async (e) => {
    e.preventDefault();
    if (!adTitle.trim()) {
      addToast("Ad title is required", "error");
      return;
    }
    if (!adImageFile) {
      addToast("Banner image is required", "error");
      return;
    }

    const formData = new FormData();
    formData.append("title", adTitle.trim());
    formData.append("redirectUrl", adUrl.trim());
    formData.append("format", adFormat);
    formData.append("image", adImageFile);

    setSubmittingAd(true);
    try {
      const res = await createAdminAd(formData);
      if (res.success) {
        addToast("Ad created and broadcasted successfully", "success");
        setAdTitle("");
        setAdUrl("");
        setAdFormat("SIDEBAR");
        setAdImageFile(null);
        setAdImagePreview("");
        fetchAds();
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message || "Failed to create ad", "error");
    } finally {
      setSubmittingAd(false);
    }
  };

  const handleTitleChange = async (userId, newTitle, username) => {
    try {
      const res = await updateUserTitle(userId, newTitle);
      if (res.success) {
        addToast(`User ${username} title updated to '${newTitle}'`, "success");
        fetchUsers();
      }
    } catch (err) {
      addToast(err.response?.data?.message || err.message || "Failed to update title", "error");
    }
  };

  const handlePromoteSelfToggle = async () => {
    try {
      const res = await promoteSelf();
      if (res.success) {
        addToast(res.message, "success");
        localStorage.setItem("user", JSON.stringify(res.user));
        setUser(res.user);
        if (res.user.role !== "admin") {
          navigate("/dashboard");
        }
      }
    } catch (err) {
      addToast("Promotion toggle failed", "error");
    }
  };

  const handleLogout = async () => {
    const confirm = await window.showConfirm(
      "Are you sure you want to log out? We will miss you and your code!",
      "Please don't go!",
      "logout"
    );
    if (!confirm) return;
    window.isLoggingOut = true;
    window.showLoader("Logging you out securely...");
    // Preserve local preferences, read stories, and dismissed ads cache
    const preservedKeys = [];
    const prefixesToPreserve = [
      "codeexpo_read_stories",
      "ce_dismissed_ad",
      "editor_",
      "git_",
      "whiteboard_",
      "default_language",
      "notif_approvalAlerts",
      "notif_mentionAlerts",
      "notif_soundEnabled",
      "send_message_notification",
      "codeExpoHomeTheme",
      "ceSidebarPinned",
      "ce_editor_",
      "ce_profileTab",
      "ce_settingsTab",
      "ce_roomsTab",
      "ce_activeRoomsTab",
      "ce_adminActiveTab",
      "ce_tour_seen_",
      "ce_room_tour_seen_"
    ];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && prefixesToPreserve.some(prefix => key.startsWith(prefix))) {
        preservedKeys.push({ key, value: localStorage.getItem(key) });
      }
    }

    localStorage.clear();

    preservedKeys.forEach(item => {
      localStorage.setItem(item.key, item.value);
    });

    window.location.href = "/login";
  };

  const handleBypassAndGoToUserSite = () => {
    localStorage.setItem("ceBypassAdminRedirect", "true");
    navigate("/dashboard");
  };

  const fetchAdminTickets = async () => {
    setLoadingAdminTickets(true);
    try {
      const res = await adminGetAllTickets();
      if (res.success) {
        setAdminTickets(res.tickets || []);
      }
    } catch (err) {
      addToast("Failed to fetch tickets list", "error");
    } finally {
      setLoadingAdminTickets(false);
    }
  };

  const handleSelectAdminTicket = async (ticketId) => {
    setLoadingAdminTicketDetails(true);
    try {
      const res = await getTicketDetails(ticketId);
      if (res.success) {
        setSelectedAdminTicket(res.ticket);
      }
    } catch (err) {
      addToast("Failed to load ticket details", "error");
    } finally {
      setLoadingAdminTicketDetails(false);
    }
  };

  const handleAdminReplySubmit = async (e) => {
    e.preventDefault();
    if (!adminReplyMessage.trim() || !selectedAdminTicket) return;

    setSendingAdminReply(true);
    try {
      const res = await addTicketMessage(selectedAdminTicket._id, adminReplyMessage.trim());
      if (res.success) {
        setAdminReplyMessage("");
        setSelectedAdminTicket(prev => {
          if (!prev) return null;
          return {
            ...prev,
            status: res.status,
            messages: res.messages
          };
        });
        addToast("Reply sent successfully", "success");
        fetchAdminTickets();
      }
    } catch (err) {
      addToast("Failed to send reply", "error");
    } finally {
      setSendingAdminReply(false);
    }
  };

  const handleUpdateTicketStatus = async (ticketId, status, assignedTo) => {
    try {
      const res = await adminUpdateTicketStatus(ticketId, status, assignedTo);
      if (res.success) {
        setSelectedAdminTicket(res.ticket);
        addToast("Ticket details updated successfully", "success");
        fetchAdminTickets();
      }
    } catch (err) {
      addToast("Failed to update ticket", "error");
    }
  };

  const fetchAppealsList = async () => {
    setLoadingAppeals(true);
    try {
      const res = await adminGetAppeals();
      if (res.success) {
        setAppeals(res.appeals || []);
      }
    } catch (err) {
      addToast("Failed to fetch appeals", "error");
    } finally {
      setLoadingAppeals(false);
    }
  };

  const handleResolveAppealDecision = async (appealId, status) => {
    if (!appealAdminNotes.trim()) {
      addToast("Please provide administrative response explanation notes.", "warning");
      return;
    }
    setResolvingAppeal(true);
    try {
      const res = await adminResolveAppeal(appealId, status, appealAdminNotes);
      if (res.success) {
        addToast(`Appeal has been successfully ${status.toLowerCase()}.`, "success");
        setSelectedAppealForReview(null);
        setAppealAdminNotes("");
        fetchAppealsList();
      }
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to resolve appeal.", "error");
    } finally {
      setResolvingAppeal(false);
    }
  };

  const handleIssueUserAction = async (e) => {
    e.preventDefault();
    if (!selectedUserLogs) return;
    if (!issueReason.trim()) {
      addToast("Please provide a reason for this administrative action.", "warning");
      return;
    }
    setSubmittingUserAction(true);
    try {
      const res = await adminIssueUserAction(
        selectedUserLogs._id || selectedUserLogs.id,
        issueActionType,
        issueReason,
        issueNotes
      );
      if (res.success) {
        addToast(`Successfully issued ${issueActionType} action penalty.`, "success");
        setIssueReason("");
        setIssueNotes("");
        setSelectedUserLogs(null);
        fetchUsers();
      }
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to issue user action.", "error");
    } finally {
      setSubmittingUserAction(false);
    }
  };

  // Room Inspector & Editor Handlers
  const handleOpenRoomEditor = async (room) => {
    setSelectedRoomForEdit(room);
    setEditRoomForm({
      title: room.title || "",
      description: room.description || "",
      language: (room.language || "javascript").toLowerCase(),
      isPrivate: !!room.isPrivate
    });
    setRoomModalActiveTab("participants");
    setRoomMessagesForModal([]);
    setAdminRoomMsgText("");
    setLoadingRoomMessages(true);
    try {
      const res = await getAdminRoomMessages(room.id);
      if (res.success) {
        setRoomMessagesForModal(res.messages || []);
      }
    } catch (err) {
      addToast("Failed to load room messages.", "error");
    } finally {
      setLoadingRoomMessages(false);
    }
  };

  const handleSendAdminRoomMessage = async (e) => {
    e.preventDefault();
    if (!selectedRoomForEdit || !adminRoomMsgText.trim()) return;
    setSendingRoomMsg(true);
    try {
      const res = await sendAdminRoomMessage(selectedRoomForEdit.id, adminRoomMsgText);
      if (res.success && res.message) {
        setRoomMessagesForModal((prev) => [...prev, res.message]);
        setAdminRoomMsgText("");
        addToast("Message sent to room chat.", "success");
      }
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to send message.", "error");
    } finally {
      setSendingRoomMsg(false);
    }
  };

  const handleDeleteRoomModalMessage = async (msgId) => {
    try {
      const res = await deleteChatMessage(msgId);
      if (res.success) {
        setRoomMessagesForModal((prev) => prev.filter((m) => m.id !== msgId));
        addToast("Message deleted from room.", "success");
      }
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to delete message.", "error");
    }
  };

  const handleSaveRoomEdit = async (e) => {
    e.preventDefault();
    if (!selectedRoomForEdit) return;
    if (!editRoomForm.title.trim()) {
      addToast("Room title cannot be empty.", "warning");
      return;
    }
    setSavingRoomEdit(true);
    try {
      const res = await updateAdminRoom(selectedRoomForEdit.id, editRoomForm);
      if (res.success) {
        addToast(res.message || "Room updated successfully.", "success");
        setRooms((prev) =>
          prev.map((r) =>
            r.id === selectedRoomForEdit.id
              ? { ...r, ...res.room }
              : r
          )
        );
        setSelectedRoomForEdit((prev) => (prev ? { ...prev, ...res.room } : null));
      }
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to update room.", "error");
    } finally {
      setSavingRoomEdit(false);
    }
  };

  const handleQuickToggleRoomPrivacy = async (room) => {
    try {
      const nextPrivate = !room.isPrivate;
      const res = await updateAdminRoom(room.id, { isPrivate: nextPrivate });
      if (res.success) {
        addToast(`Room "${room.title}" is now ${nextPrivate ? "Private" : "Public"}.`, "success");
        setRooms((prev) =>
          prev.map((r) => (r.id === room.id ? { ...r, isPrivate: nextPrivate } : r))
        );
        if (selectedRoomForEdit?.id === room.id) {
          setSelectedRoomForEdit((prev) => (prev ? { ...prev, isPrivate: nextPrivate } : null));
          setEditRoomForm((prev) => ({ ...prev, isPrivate: nextPrivate }));
        }
      }
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to toggle room privacy.", "error");
    }
  };

  const handleRemoveRoomMember = async (roomId, userId, username) => {
    try {
      const res = await removeAdminRoomParticipant(roomId, userId);
      if (res.success) {
        addToast(`Removed ${username || "participant"} from room.`, "success");
        setSelectedRoomForEdit((prev) => {
          if (!prev || prev.id !== roomId) return prev;
          const nextParticipants = (prev.participants || []).filter((p) => String(p.userId) !== String(userId));
          return {
            ...prev,
            participants: nextParticipants,
            participantsCount: nextParticipants.length
          };
        });
        setRooms((prev) =>
          prev.map((r) => {
            if (r.id !== roomId) return r;
            const nextParticipants = (r.participants || []).filter((p) => String(p.userId) !== String(userId));
            return {
              ...r,
              participants: nextParticipants,
              participantsCount: nextParticipants.length
            };
          })
        );
      }
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to remove participant.", "error");
    }
  };

  // Helper rating stars
  const renderStars = (rating) => {
    const stars = [];
    const floor = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      if (i <= floor) {
        stars.push(<Star key={i} size={14} className="star-icon filled" fill="#f59e0b" color="#f59e0b" />);
      } else if (i - 0.5 <= rating) {
        stars.push(<Star key={i} size={14} className="star-icon half" fill="#f59e0b" color="#f59e0b" style={{ opacity: 0.6 }} />);
      } else {
        stars.push(<Star key={i} size={14} className="star-icon empty" color="var(--border)" />);
      }
    }
    return <div className="stars-wrapper">{stars}</div>;
  };

  // Helper date formatting
  const getPastDates = () => {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toLocaleDateString(undefined, { month: "short", day: "numeric" }));
    }
    return dates;
  };

  // Mock graphs arrays
  const mockRegistrationTrends = stats
    ? [Math.max(1, stats.totalUsers - 5), Math.max(1, stats.totalUsers - 4), Math.max(1, stats.totalUsers - 3), Math.max(1, stats.totalUsers - 2), Math.max(1, stats.totalUsers - 2), Math.max(1, stats.totalUsers - 1), stats.totalUsers]
    : [2, 4, 5, 8, 10, 11, 12];

  const mockExecutionTrends = stats
    ? [Math.max(0, stats.recentExecutions * 0.4), Math.max(0, stats.recentExecutions * 0.6), Math.max(0, stats.recentExecutions * 0.8), Math.max(0, stats.recentExecutions * 0.7), Math.max(0, stats.recentExecutions * 1.1), Math.max(0, stats.recentExecutions * 0.9), stats.recentExecutions]
    : [15, 22, 10, 31, 25, 40, 42];

  const userSparklineData = stats
    ? [
      Math.max(1, stats.totalUsers - 6),
      Math.max(1, stats.totalUsers - 5),
      Math.max(1, stats.totalUsers - 4),
      Math.max(1, stats.totalUsers - 3),
      Math.max(1, stats.totalUsers - 2),
      Math.max(1, stats.totalUsers - 1),
      stats.totalUsers
    ]
    : [2, 4, 5, 8, 10, 11, 12];

  const roomSparklineData = stats
    ? [
      Math.max(0, stats.totalRooms - 5),
      Math.max(0, stats.totalRooms - 4),
      Math.max(0, stats.totalRooms - 3),
      Math.max(0, stats.totalRooms - 2),
      Math.max(0, stats.totalRooms - 1),
      Math.max(0, stats.totalRooms - 1),
      stats.totalRooms
    ]
    : [1, 2, 2, 3, 3, 4, 4];

  const executionSparklineData = stats
    ? [
      Math.max(0, Math.round(stats.totalExecutions - stats.recentExecutions * 1.2)),
      Math.max(0, Math.round(stats.totalExecutions - stats.recentExecutions * 0.9)),
      Math.max(0, Math.round(stats.totalExecutions - stats.recentExecutions * 0.7)),
      Math.max(0, Math.round(stats.totalExecutions - stats.recentExecutions * 0.5)),
      Math.max(0, Math.round(stats.totalExecutions - stats.recentExecutions * 0.3)),
      Math.max(0, Math.round(stats.totalExecutions - stats.recentExecutions * 0.1)),
      stats.totalExecutions
    ]
    : [15, 22, 10, 31, 25, 40, 42];

  const messageSparklineData = stats
    ? [
      Math.max(0, stats.totalMessages - 12),
      Math.max(0, stats.totalMessages - 10),
      Math.max(0, stats.totalMessages - 8),
      Math.max(0, stats.totalMessages - 6),
      Math.max(0, stats.totalMessages - 4),
      Math.max(0, stats.totalMessages - 2),
      stats.totalMessages
    ]
    : [5, 8, 12, 15, 18, 22, 25];

  if (!localStorage.getItem("token")) {
    return null;
  }

  return (
    <div className={`admin-backoffice-layout ${theme}`}>
      {/* Dynamic Toasts Banners */}
      <div className="admin-toasts-container">
        {toasts.map((t) => (
          <div key={t.id} className={`admin-toast-card ${t.type}`}>
            <span className="toast-icon">{t.type === "error" ? "⚠️" : "✨"}</span>
            <span className="toast-text">{t.message}</span>
          </div>
        ))}
      </div>

      {/* Confirmation Overlays Modals */}
      {confirmModal.isOpen && (
        <div className="admin-modal-overlay" style={{ zIndex: 1200 }}>
          <div className="admin-modal-card">
            <div className="modal-header">
              <AlertTriangle className="warning-icon" size={22} />
              <h3>Confirm Admin Command</h3>
            </div>
            <div className="modal-body">
              {confirmModal.type === "changeRole" && (
                <p>
                  Are you sure you want to change user <strong>{confirmModal.targetName}</strong> to role{" "}
                  <span className="glow-text">{confirmModal.extraData.toUpperCase()}</span>?
                </p>
              )}
              {confirmModal.type === "suspendUser" && (
                <p>
                  Are you sure you want to {confirmModal.extraData ? <strong>SUSPEND (BAN)</strong> : <strong>REACTIVATE</strong>} user account{" "}
                  <strong>{confirmModal.targetName}</strong>?<br />
                  {confirmModal.extraData && "Suspended users are immediately booted from active sessions and blocked from logging in."}
                </p>
              )}
              {confirmModal.type === "deleteUser" && (
                <p>
                  <strong>CRITICAL DATABASE PURGE:</strong> You are deleting user account <strong>{confirmModal.targetName}</strong>.<br />
                  This cascade-deletes all associated workspaces, chat messages, bookmarks, and follow activity. This is irreversible!
                </p>
              )}
              {confirmModal.type === "deleteRoom" && (
                <p>
                  Are you sure you want to dismantle room <strong>"{confirmModal.targetName}"</strong>?<br />
                  This immediately deletes all room file synchronization configurations and chat feeds.
                </p>
              )}
              {confirmModal.type === "deleteRating" && (
                <p>
                  Are you sure you want to delete this rating submitted by <strong>{confirmModal.targetName}</strong>?
                </p>
              )}
              {confirmModal.type === "deleteMessage" && (
                <p>
                  Are you sure you want to delete and moderate this chat message sent by <strong>{confirmModal.targetName}</strong>?
                </p>
              )}
              {confirmModal.type === "toggleMaintenance" && (
                <p>
                  Are you sure you want to {confirmModal.extraData ? <strong>ENABLE SYSTEM MAINTENANCE</strong> : <strong>DISABLE SYSTEM MAINTENANCE</strong>}?<br />
                  {confirmModal.extraData ? "Normal user accounts will be blocked with a lockout splash. Only admins can bypass." : "Normal users will instantly regain system-wide dashboard access."}
                </p>
              )}
              {confirmModal.type === "deleteAnnouncement" && (
                <p>
                  Are you sure you want to delete and unbroadcast system announcement <strong>"{confirmModal.targetName}"</strong>?<br />
                  This alert will be permanently removed from all user feeds.
                </p>
              )}
              {confirmModal.type === "deleteAd" && (
                <p>
                  Are you sure you want to delete and unbroadcast sponsored promotion <strong>"{confirmModal.targetName}"</strong>?<br />
                  This advertisement and its banner will be permanently removed.
                </p>
              )}
              {confirmModal.type === "deletePost" && (
                <p>
                  <strong>CRITICAL CONTENT MODERATION:</strong> Are you sure you want to delete this post by <strong>{confirmModal.targetName}</strong>?<br />
                  This will permanently delete the post content, associated media files, and all comments on it.
                </p>
              )}
              {confirmModal.type === "deleteStory" && (
                <p>
                  <strong>CRITICAL CONTENT MODERATION:</strong> Are you sure you want to delete this story by <strong>{confirmModal.targetName}</strong>?<br />
                  This will permanently delete the story and its associated media files from storage.
                </p>
              )}
              {confirmModal.type === "deleteComment" && (
                <p>
                  Are you sure you want to delete this comment by <strong>{confirmModal.targetName}</strong>?<br />
                  This comment will be permanently removed from the post feed.
                </p>
              )}
            </div>
            <div className="modal-actions">
              <button className="btn-modal-cancel" onClick={() => setConfirmModal({ isOpen: false })}>
                Cancel
              </button>
              <button
                className={`btn-modal-confirm ${["deleteUser", "suspendUser", "toggleMaintenance", "deleteAnnouncement", "deleteAd", "deletePost", "deleteComment"].includes(confirmModal.type) ? "critical" : ""
                  }`}
                onClick={executeConfirmation}
                disabled={confirmingAction}
                style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", minWidth: "90px" }}
              >
                {confirmingAction && <Loader className="spinner" size={12} />}
                <span>{confirmingAction ? "Processing..." : "Proceed"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Developer Profile & Auth Logs Modal Overlay */}
      {selectedUserLogs && (() => {
        const uid = selectedUserLogs.id || selectedUserLogs._id || "";
        const isSelf = uid === user?.id;
        const activeSessionsCount = userLogsForModal.filter((l) => !l.logoutTime).length;
        const uniqueIpsCount = new Set(userLogsForModal.map((l) => l.ipAddress).filter(Boolean)).size;
        const lastKnownIp = userLogsForModal[0]?.ipAddress || "N/A";
        const filteredModalLogs = userLogsForModal.filter((log) => {
          const matchesStatus =
            modalSessionFilter === "all"
              ? true
              : modalSessionFilter === "active"
                ? !log.logoutTime
                : !!log.logoutTime;
          const q = modalSessionSearch.trim().toLowerCase();
          const matchesSearch = !q || (log.ipAddress || "").toLowerCase().includes(q);
          return matchesStatus && matchesSearch;
        });
        const initials = (selectedUserLogs?.username || selectedUserLogs?.email || "U")
          .substring(0, 2)
          .toUpperCase();

        const copyToClipboard = (val, label) => {
          if (!val) return;
          navigator.clipboard?.writeText(String(val));
          addToast(`${label} copied to clipboard`, "success");
        };

        return (
          <div className="admin-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedUserLogs(null); }}>
            <div className="admin-modal-card dev-inspector-modal">
              {/* Modal Top Bar */}
              <div className="dev-inspector-header">
                <div className="dev-inspector-header-left">
                  <div className="dev-inspector-icon-badge">
                    <Shield size={18} />
                  </div>
                  <div>
                    <h3 className="dev-inspector-title">Developer Inspector &amp; Auth Telemetry</h3>
                    <div className="dev-inspector-subtitle">
                      <button
                        type="button"
                        className="dev-id-copy-chip"
                        onClick={() => copyToClipboard(uid, "Developer ID")}
                        title="Copy Developer ID"
                      >
                        <span>ID: {uid.slice(-10) || "N/A"}</span>
                        <Copy size={11} />
                      </button>
                      <span className={`status-badge-dot ${selectedUserLogs.isOnline ? "online" : "offline"}`}>
                        <span className="dot"></span>
                        <span className="label">{selectedUserLogs.isOnline ? "Online Now" : "Offline"}</span>
                      </span>
                      {selectedUserLogs.isSuspended && (
                        <span className="dev-banned-pill">BANNED</span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="dev-inspector-close-btn"
                  onClick={() => setSelectedUserLogs(null)}
                  aria-label="Close Developer Inspector"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Split Body */}
              <div className="dev-inspector-body">
                {/* LEFT SIDEBAR: Identity, Stats, Quick Actions & Penalty Form */}
                <aside className="dev-inspector-sidebar">
                  {/* Identity Card */}
                  <div className="dev-identity-card">
                    <div className="dev-identity-top">
                      <div className="dev-avatar-frame">
                        {selectedUserLogs.avatar ? (
                          <img src={selectedUserLogs.avatar} alt={selectedUserLogs.username} />
                        ) : (
                          <span>{initials}</span>
                        )}
                      </div>
                      <div className="dev-identity-info">
                        <div className="dev-name-row">
                          <h4>{selectedUserLogs.username || "Unknown Developer"}</h4>
                          <span className={`role-badge ${selectedUserLogs.role}`}>
                            {(selectedUserLogs.role || "user").toUpperCase()}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="dev-email-copy-btn"
                          onClick={() => copyToClipboard(selectedUserLogs.email, "Email")}
                          title="Copy Email"
                        >
                          <Mail size={12} />
                          <span>{selectedUserLogs.email}</span>
                          <Copy size={11} />
                        </button>
                      </div>
                    </div>

                    {/* 3-Tile Telemetry Strip */}
                    <div className="dev-telemetry-strip">
                      <div className="dev-telemetry-tile">
                        <span className="tile-val">{selectedUserLogs.executionsCount || 0}</span>
                        <span className="tile-lbl">Runs</span>
                      </div>
                      <div className="dev-telemetry-tile">
                        <span className="tile-val">{userLogsForModal.length}</span>
                        <span className="tile-lbl">Sessions</span>
                      </div>
                      <div className="dev-telemetry-tile">
                        <span className="tile-val">{userPostsForModal.length} / {userStoriesForModal.length}</span>
                        <span className="tile-lbl">Posts / Stories</span>
                      </div>
                    </div>

                    {/* Metadata List */}
                    <div className="dev-meta-list">
                      <div className="dev-meta-row">
                        <span className="meta-key">Developer Rank</span>
                        <span className="meta-val">{selectedUserLogs.title || "Developer"}</span>
                      </div>
                      <div className="dev-meta-row">
                        <span className="meta-key">Registered</span>
                        <span className="meta-val">{new Date(selectedUserLogs.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="dev-meta-row">
                        <span className="meta-key">Last Known IP</span>
                        <span className="meta-val monospaced-text">{lastKnownIp}</span>
                      </div>
                    </div>

                    {/* Quick Admin Controls */}
                    {!isSelf && (
                      <div className="dev-quick-controls">
                        <button
                          type="button"
                          className="dev-ctrl-btn"
                          onClick={() => handleRoleToggle(uid, selectedUserLogs.role, selectedUserLogs.username)}
                        >
                          <Shield size={13} />
                          <span>{selectedUserLogs.role === "admin" ? "Revoke Admin" : "Make Admin"}</span>
                        </button>
                        <button
                          type="button"
                          className={`dev-ctrl-btn ${selectedUserLogs.isSuspended ? "is-positive" : "is-danger"}`}
                          onClick={() => handleUserSuspensionToggle(uid, selectedUserLogs.isSuspended, selectedUserLogs.username)}
                        >
                          {selectedUserLogs.isSuspended ? <Unlock size={13} /> : <Lock size={13} />}
                          <span>{selectedUserLogs.isSuspended ? "Unban Account" : "Ban Account"}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Moderation Penalty Form */}
                  <form onSubmit={handleIssueUserAction} className="dev-penalty-card">
                    <div className="dev-penalty-header">
                      <ShieldAlert size={14} />
                      <h5>Issue Moderation Penalty</h5>
                    </div>

                    <div className="dev-form-field">
                      <label>Action Type</label>
                      <select
                        value={issueActionType}
                        onChange={(e) => setIssueActionType(e.target.value)}
                        className="dev-inspector-select"
                      >
                        <option value="Warning Issued">Warning</option>
                        <option value="Temporary Restriction">Restricted Standing</option>
                        <option value="Suspension">Suspension</option>
                        <option value="Ban">Permanent Ban</option>
                        <option value="Account Reactivated">Lift Restrictions / Reactivate (Active)</option>
                      </select>
                    </div>

                    <div className="dev-form-field">
                      <label>Reason *</label>
                      <input
                        type="text"
                        value={issueReason}
                        onChange={(e) => setIssueReason(e.target.value)}
                        required
                        placeholder="e.g. Terms of Service violation..."
                        className="dev-inspector-input"
                      />
                    </div>

                    <div className="dev-form-field">
                      <label>Private Notes (Optional)</label>
                      <input
                        type="text"
                        value={issueNotes}
                        onChange={(e) => setIssueNotes(e.target.value)}
                        placeholder="Internal admin notes..."
                        className="dev-inspector-input"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingUserAction}
                      className="dev-penalty-submit-btn"
                    >
                      {submittingUserAction ? "Issuing Action..." : "Submit Penalty Action"}
                    </button>
                  </form>
                </aside>

                {/* RIGHT WORKSPACE: Segmented Tabs for Sessions, Posts, Stories */}
                <section className="dev-inspector-workspace">
                  <div className="dev-workspace-tabs">
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("sessions")}
                      className={`dev-tab-btn ${modalActiveTab === "sessions" ? "active" : ""}`}
                    >
                      <Activity size={14} />
                      <span>Auth Sessions</span>
                      <span className="dev-tab-count">{userLogsForModal.length}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("posts")}
                      className={`dev-tab-btn ${modalActiveTab === "posts" ? "active" : ""}`}
                    >
                      <FileText size={14} />
                      <span>Posts</span>
                      <span className="dev-tab-count">{userPostsForModal.length}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("stories")}
                      className={`dev-tab-btn ${modalActiveTab === "stories" ? "active" : ""}`}
                    >
                      <Sparkles size={14} />
                      <span>Stories</span>
                      <span className="dev-tab-count">{userStoriesForModal.length}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalActiveTab("reports")}
                      className={`dev-tab-btn ${modalActiveTab === "reports" ? "active" : ""}`}
                    >
                      <AlertTriangle size={14} />
                      <span>Reports</span>
                      <span className="dev-tab-count">{userReportsForModal.length}</span>
                    </button>
                  </div>

                  {/* TAB 1: AUTH SESSIONS */}
                  {modalActiveTab === "sessions" && (
                    <div className="dev-workspace-content">
                      <div className="dev-sessions-toolbar">
                        <div className="dev-sessions-metrics">
                          <span className="dev-metric-pill">
                            <strong>{activeSessionsCount}</strong> Active
                          </span>
                          <span className="dev-metric-pill">
                            <strong>{uniqueIpsCount}</strong> Unique IPs
                          </span>
                        </div>
                        <div className="dev-sessions-controls">
                          <div className="dev-ip-search">
                            <Search size={13} />
                            <input
                              type="text"
                              value={modalSessionSearch}
                              onChange={(e) => setModalSessionSearch(e.target.value)}
                              placeholder="Filter by IP..."
                            />
                          </div>
                          <div className="dev-session-filter-pills">
                            {["all", "active", "ended"].map((f) => (
                              <button
                                key={f}
                                type="button"
                                className={`dev-mini-pill ${modalSessionFilter === f ? "active" : ""}`}
                                onClick={() => setModalSessionFilter(f)}
                              >
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="dev-scroll-area">
                        {loadingModalLogs ? (
                          <div className="dev-empty-state">
                            <Loader className="spinner" size={22} />
                            <span>Loading authentication telemetry...</span>
                          </div>
                        ) : filteredModalLogs.length === 0 ? (
                          <div className="dev-empty-state">
                            <Clock size={22} />
                            <span>No matching session logs found.</span>
                          </div>
                        ) : (
                          <div className="dev-sessions-list">
                            {filteredModalLogs.map((log, index) => {
                              let durationStr = "Running...";
                              if (log.logoutTime) {
                                const durationMs = new Date(log.logoutTime) - new Date(log.loginTime);
                                if (durationMs > 0) {
                                  const secs = Math.floor(durationMs / 1000);
                                  const mins = Math.floor(secs / 60);
                                  const hours = Math.floor(mins / 60);
                                  if (hours > 0) durationStr = `${hours}h ${mins % 60}m`;
                                  else if (mins > 0) durationStr = `${mins}m ${secs % 60}s`;
                                  else durationStr = `${secs}s`;
                                } else {
                                  durationStr = "0s";
                                }
                              }
                              const isActiveSession = !log.logoutTime;

                              return (
                                <div key={log.id || index} className={`dev-session-card ${isActiveSession ? "is-live" : ""}`}>
                                  <div className="dev-session-card-top">
                                    <div className="dev-session-title-group">
                                      <span className="dev-session-num">Session #{index + 1}</span>
                                      <span className={`dev-session-state ${isActiveSession ? "live" : "ended"}`}>
                                        {isActiveSession ? "Active Now" : "Ended"}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      className="dev-ip-badge"
                                      onClick={() => copyToClipboard(log.ipAddress || "Unknown IP", "IP Address")}
                                      title="Copy IP Address"
                                    >
                                      <Globe size={11} />
                                      <span>{log.ipAddress || "Unknown IP"}</span>
                                    </button>
                                  </div>
                                  <div className="dev-session-grid">
                                    <div className="dev-session-cell">
                                      <span className="cell-lbl">Login Time</span>
                                      <span className="cell-val">{new Date(log.loginTime).toLocaleString()}</span>
                                    </div>
                                    <div className="dev-session-cell">
                                      <span className="cell-lbl">Logout Time</span>
                                      <span className={`cell-val ${isActiveSession ? "is-active-text" : ""}`}>
                                        {log.logoutTime ? new Date(log.logoutTime).toLocaleString() : "Active Session"}
                                      </span>
                                    </div>
                                    <div className="dev-session-cell">
                                      <span className="cell-lbl">Duration</span>
                                      <span className="cell-val monospaced-text">{durationStr}</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: POSTS */}
                  {modalActiveTab === "posts" && (
                    <div className="dev-workspace-content">
                      <div className="dev-scroll-area">
                        {loadingModalPosts ? (
                          <div className="dev-empty-state">
                            <Loader className="spinner" size={22} />
                            <span>Loading developer posts...</span>
                          </div>
                        ) : userPostsForModal.length === 0 ? (
                          <div className="dev-empty-state">
                            <FileText size={22} />
                            <span>No posts found for this developer.</span>
                          </div>
                        ) : (
                          <div className="dev-posts-list">
                            {userPostsForModal.map((p) => (
                              <div key={p.id} className="dev-content-card">
                                <div className="dev-content-card-top">
                                  <div className="dev-content-meta">
                                    <span className="dev-content-date">{new Date(p.createdAt).toLocaleString()}</span>
                                    <span className={`post-status-badge status-${p.status}`}>
                                      {(p.status || "active").toUpperCase()}
                                    </span>
                                  </div>
                                  <div className="dev-content-actions">
                                    <select
                                      value={p.status || "active"}
                                      onChange={async (e) => {
                                        const success = await handleStatusChange(p.id, e.target.value);
                                        if (success) {
                                          const postData = await getAdminPosts(1, 20, "", "all", selectedUserLogs.id);
                                          if (postData.success) setUserPostsForModal(postData.posts);
                                        }
                                      }}
                                      className="dev-inline-select"
                                    >
                                      <option value="active">Active</option>
                                      <option value="flagged">Flagged</option>
                                      <option value="hidden">Hidden</option>
                                    </select>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setExpandedModalPostLegal((prev) => ({
                                          ...prev,
                                          [p.id]: !prev[p.id]
                                        }));
                                      }}
                                      className={`dev-legal-btn ${expandedModalPostLegal[p.id] ? "active" : ""}`}
                                      title="Manage legal case file & compliance notes"
                                    >
                                      <ShieldAlert size={11} />
                                      <span>Legal File</span>
                                    </button>

                                    <button
                                      type="button"
                                      className="dev-trash-btn"
                                      onClick={async () => {
                                        if (window.confirm("Are you sure you want to delete this post?")) {
                                          const res = await deleteAdminPost(p.id);
                                          if (res.success) {
                                            addToast(res.message, "success");
                                            const postData = await getAdminPosts(1, 20, "", "all", selectedUserLogs.id);
                                            if (postData.success) setUserPostsForModal(postData.posts);
                                            fetchPosts();
                                          }
                                        }
                                      }}
                                      title="Delete Post"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                </div>

                                {renderPostContent(p.text, addToast)}
                                {parsePollBlock(p.id, p.text)}
                                {parseRepoBlock(p.text)}
                                {parseEventBlock(p.text)}

                                {p.techStack && p.techStack.length > 0 && (
                                  <div className="post-tech-tags" style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "8px" }}>
                                    {p.techStack.map((tech, idx) => (
                                      <span key={idx} className="tech-tag-pill">{tech}</span>
                                    ))}
                                  </div>
                                )}

                                {renderPostImages(p)}

                                {expandedModalPostLegal[p.id] && (
                                  <div className="post-legal-compliance-section dev-legal-box">
                                    <h5>Compliance File &amp; Legal Claims</h5>
                                    <form
                                      onSubmit={async (e) => {
                                        e.preventDefault();
                                        const form = e.target;
                                        await handleSaveCompliance(p.id, p.status, {
                                          caseId: form.caseId.value,
                                          infringementType: form.infringementType.value,
                                          caseStatus: form.caseStatus.value,
                                          notes: form.notes.value
                                        });
                                        const postData = await getAdminPosts(1, 20, "", "all", selectedUserLogs.id);
                                        if (postData.success) setUserPostsForModal(postData.posts);
                                      }}
                                    >
                                      <div className="dev-legal-grid">
                                        <div>
                                          <label>Case ID</label>
                                          <input type="text" name="caseId" defaultValue={p.legalCase?.caseId || ""} className="dev-inspector-input" />
                                        </div>
                                        <div>
                                          <label>Infringement Type</label>
                                          <select name="infringementType" defaultValue={p.legalCase?.infringementType || "None"} className="dev-inspector-select">
                                            <option value="None">None</option>
                                            <option value="DMCA Takedown Request">DMCA Takedown Request</option>
                                            <option value="Copyright Infringement">Copyright Infringement</option>
                                            <option value="TOS Violation">TOS Violation</option>
                                            <option value="Hate Speech / Harassment">Hate Speech / Harassment</option>
                                            <option value="Other Legal Claim">Other Legal Claim</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label>Case Status</label>
                                          <select name="caseStatus" defaultValue={p.legalCase?.caseStatus || "Resolved"} className="dev-inspector-select">
                                            <option value="Open">Open</option>
                                            <option value="Under Review">Under Review</option>
                                            <option value="Compliance Action Taken">Compliance Action Taken</option>
                                            <option value="Dismissed">Dismissed</option>
                                            <option value="Resolved">Resolved</option>
                                          </select>
                                        </div>
                                        <div>
                                          <label>Action Taken By</label>
                                          <input type="text" readOnly value={p.legalCase?.actionTakenBy || "System Admin"} className="dev-inspector-input is-readonly" />
                                        </div>
                                      </div>
                                      <div className="dev-form-field" style={{ marginTop: "8px", marginBottom: "8px" }}>
                                        <label>Compliance Notes</label>
                                        <textarea name="notes" defaultValue={p.legalCase?.notes || ""} rows={2} className="dev-inspector-input" style={{ resize: "none" }} />
                                      </div>
                                      <button type="submit" className="dev-penalty-submit-btn">
                                        Save Compliance File
                                      </button>
                                    </form>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: STORIES */}
                  {modalActiveTab === "stories" && (
                    <div className="dev-workspace-content">
                      <div className="dev-scroll-area">
                        {loadingModalStories ? (
                          <div className="dev-empty-state">
                            <Loader className="spinner" size={22} />
                            <span>Loading developer stories...</span>
                          </div>
                        ) : userStoriesForModal.length === 0 ? (
                          <div className="dev-empty-state">
                            <Sparkles size={22} />
                            <span>No stories found for this developer.</span>
                          </div>
                        ) : (
                          <div className="dev-stories-list">
                            {userStoriesForModal.map((s) => (
                              <div key={s.id} className="dev-content-card dev-story-card">
                                <div className="dev-content-card-top">
                                  <span className="dev-content-date">{new Date(s.createdAt).toLocaleString()}</span>
                                  <button
                                    type="button"
                                    className="dev-trash-btn"
                                    onClick={async () => {
                                      if (window.confirm("Are you sure you want to delete this story?")) {
                                        const res = await deleteAdminStory(s.id);
                                        if (res.success) {
                                          addToast(res.message, "success");
                                          const storyData = await getAdminStories(1, 20, "", "all", selectedUserLogs.id);
                                          if (storyData.success) setUserStoriesForModal(storyData.stories);
                                          fetchStories();
                                        }
                                      }
                                    }}
                                    title="Delete Story"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                                <div className="dev-story-body">
                                  {s.mediaUrl && (
                                    <div className="dev-story-thumb">
                                      {s.mediaUrl.match(/\.(mp4|mov|avi|webm)/i) || s.mediaUrl.includes("video") ? (
                                        <video src={s.mediaUrl} />
                                      ) : (
                                        <img src={s.mediaUrl} alt="Story Media" />
                                      )}
                                    </div>
                                  )}
                                  {s.text && <p className="dev-story-text">{s.text}</p>}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {/* TAB 4: USER REPORTS (ROOM & FEED CATEGORIES) */}
                  {modalActiveTab === "reports" && (() => {
                    const getRepCategory = (r) => {
                      const t = (r.evidenceType || "").toUpperCase();
                      if (t === "POST" || t === "COMMENT") return "feed";
                      if (t === "ROOM" || t === "MESSAGE") return "room";
                      return "other";
                    };
                    const feedRepCount = userReportsForModal.filter((r) => getRepCategory(r) === "feed").length;
                    const roomRepCount = userReportsForModal.filter((r) => getRepCategory(r) === "room").length;
                    const otherRepCount = userReportsForModal.filter((r) => getRepCategory(r) === "other").length;
                    const visibleReports = userReportsForModal.filter((r) =>
                      modalReportCategory === "all" ? true : getRepCategory(r) === modalReportCategory
                    );

                    return (
                      <div className="dev-workspace-content">
                        <div className="dev-sessions-toolbar">
                          <div className="dev-session-filter-pills">
                            {[
                              { id: "all", label: `All (${userReportsForModal.length})` },
                              { id: "feed", label: `Feed (${feedRepCount})` },
                              { id: "room", label: `Room (${roomRepCount})` },
                              { id: "other", label: `Profile / Other (${otherRepCount})` }
                            ].map((cat) => (
                              <button
                                key={cat.id}
                                type="button"
                                className={`dev-mini-pill ${modalReportCategory === cat.id ? "active" : ""}`}
                                onClick={() => setModalReportCategory(cat.id)}
                              >
                                {cat.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="dev-scroll-area">
                          {loadingModalReports ? (
                            <div className="dev-empty-state">
                              <Loader className="spinner" size={22} />
                              <span>Loading user reports...</span>
                            </div>
                          ) : visibleReports.length === 0 ? (
                            <div className="dev-empty-state">
                              <Shield size={22} />
                              <span>No reports in this category for this developer.</span>
                            </div>
                          ) : (
                            <div className="post-reports-list">
                              {visibleReports.map((rep, idx) => {
                                const cat = getRepCategory(rep);
                                const catLabel = cat === "feed" ? "Feed" : cat === "room" ? "Room" : "Profile / Other";
                                const evidenceText =
                                  rep.evidenceContent?.title ||
                                  rep.evidenceContent?.text ||
                                  rep.evidenceContent?.roomTitle ||
                                  "";

                                return (
                                  <div key={rep.id || idx} className="post-report-detail-card">
                                    <div className="post-report-detail-top">
                                      <div className="room-member-row-left">
                                        <div className="user-avatar-wrapper">
                                          {rep.reporter?.avatar ? (
                                            <img src={rep.reporter.avatar} alt={rep.reporter.username} className="avatar-img" />
                                          ) : (
                                            <div className="avatar-placeholder">
                                              {(rep.reporter?.username || "U").substring(0, 2).toUpperCase()}
                                            </div>
                                          )}
                                        </div>
                                        <div>
                                          <div className="room-member-name">@{rep.reporter?.username || "Unknown User"}</div>
                                          <div className="room-member-email">{rep.reporter?.email || "No email"}</div>
                                        </div>
                                      </div>

                                      <div className="post-report-detail-badges">
                                        <span className={`report-cat-pill cat-${cat}`}>{catLabel} · {rep.evidenceType}</span>
                                        <span className="report-reason-badge">{rep.reason}</span>
                                        <span className={`report-status-pill status-${rep.status || "pending"}`}>
                                          {(rep.status || "pending").toUpperCase()}
                                        </span>
                                      </div>
                                    </div>

                                    {evidenceText && (
                                      <div className="report-evidence-snippet">
                                        Target: {evidenceText}
                                      </div>
                                    )}

                                    <p className="post-report-detail-desc">{rep.details}</p>

                                    <div className="post-report-detail-footer">
                                      <span>Submitted: {new Date(rep.createdAt).toLocaleString()}</span>
                                      {rep.resolvedBy && (
                                        <span>
                                          Reviewed by <strong>@{rep.resolvedBy}</strong>
                                          {rep.resolutionNotes ? ` — "${rep.resolutionNotes}"` : ""}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </section>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Workspace Inspector & Room Editor Modal */}
      {selectedRoomForEdit && (
        <div
          className="admin-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedRoomForEdit(null);
          }}
        >
          <div className="admin-modal-card dev-inspector-modal room-inspector-modal">
            <div className="dev-inspector-header">
              <div className="dev-inspector-header-left">
                <div className="dev-inspector-icon-badge">
                  <FolderCode size={18} />
                </div>
                <div>
                  <h3 className="dev-inspector-title">Workspace Inspector &amp; Room Editor</h3>
                  <div className="dev-inspector-subtitle">
                    <button
                      type="button"
                      className="dev-id-copy-chip"
                      onClick={() => {
                        navigator.clipboard?.writeText(selectedRoomForEdit.roomId || "");
                        addToast("Room ID copied to clipboard", "success");
                      }}
                      title="Copy Room ID"
                    >
                      <span>#{selectedRoomForEdit.roomId}</span>
                      <Copy size={11} />
                    </button>
                    <span className={`privacy-badge ${selectedRoomForEdit.isPrivate ? "private" : "public"}`}>
                      {selectedRoomForEdit.isPrivate ? "Private" : "Public"}
                    </span>
                    <span className={`lang-pill ${(selectedRoomForEdit.language || "javascript").toLowerCase()}`}>
                      {(selectedRoomForEdit.language || "javascript").toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="dev-inspector-close-btn"
                onClick={() => setSelectedRoomForEdit(null)}
                aria-label="Close Room Editor"
              >
                <X size={18} />
              </button>
            </div>

            <div className="dev-inspector-body">
              {/* LEFT: Edit Room Configuration */}
              <aside className="dev-inspector-sidebar">
                <div className="dev-identity-card">
                  <div className="dev-telemetry-strip">
                    <div className="dev-telemetry-tile">
                      <span className="tile-val">{selectedRoomForEdit.participantsCount || 0}</span>
                      <span className="tile-lbl">Members</span>
                    </div>
                    <div className="dev-telemetry-tile">
                      <span className="tile-val">{selectedRoomForEdit.likesCount || 0}</span>
                      <span className="tile-lbl">Likes</span>
                    </div>
                    <div className="dev-telemetry-tile">
                      <span className="tile-val">{selectedRoomForEdit.pendingRequestsCount || 0}</span>
                      <span className="tile-lbl">Pending</span>
                    </div>
                  </div>

                  <div className="dev-meta-list">
                    <div className="dev-meta-row">
                      <span className="meta-key">Creator</span>
                      <span className="meta-val">{selectedRoomForEdit.createdBy?.username || "Deleted User"}</span>
                    </div>
                    <div className="dev-meta-row">
                      <span className="meta-key">Created</span>
                      <span className="meta-val">{new Date(selectedRoomForEdit.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="dev-meta-row">
                      <span className="meta-key">Last Activity</span>
                      <span className="meta-val">{new Date(selectedRoomForEdit.lastActivity || selectedRoomForEdit.createdAt).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="dev-quick-controls">
                    <button
                      type="button"
                      className="dev-ctrl-btn"
                      onClick={() => handleQuickToggleRoomPrivacy(selectedRoomForEdit)}
                    >
                      {selectedRoomForEdit.isPrivate ? <Unlock size={13} /> : <Lock size={13} />}
                      <span>{selectedRoomForEdit.isPrivate ? "Make Public" : "Make Private"}</span>
                    </button>
                    <button
                      type="button"
                      className="dev-ctrl-btn is-danger"
                      onClick={() => {
                        const r = selectedRoomForEdit;
                        setSelectedRoomForEdit(null);
                        handleDeleteRoomClick(r.id, r.title);
                      }}
                    >
                      <Trash2 size={13} />
                      <span>Teardown Room</span>
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSaveRoomEdit} className="dev-penalty-card">
                  <div className="dev-penalty-header">
                    <Edit size={14} />
                    <h5>Edit Room Configuration</h5>
                  </div>

                  <div className="dev-form-field">
                    <label>Room Title *</label>
                    <input
                      type="text"
                      value={editRoomForm.title}
                      onChange={(e) => setEditRoomForm((prev) => ({ ...prev, title: e.target.value }))}
                      required
                      placeholder="Workspace title..."
                      className="dev-inspector-input"
                    />
                  </div>

                  <div className="dev-form-field">
                    <label>Environment / Language</label>
                    <select
                      value={editRoomForm.language}
                      onChange={(e) => setEditRoomForm((prev) => ({ ...prev, language: e.target.value }))}
                      className="dev-inspector-select"
                    >
                      <option value="javascript">JavaScript</option>
                      <option value="typescript">TypeScript</option>
                      <option value="python">Python</option>
                      <option value="cpp">C++</option>
                      <option value="java">Java</option>
                      <option value="go">Go</option>
                      <option value="rust">Rust</option>
                      <option value="html">HTML / CSS</option>
                    </select>
                  </div>

                  <div className="dev-form-field">
                    <label>Visibility &amp; Access</label>
                    <select
                      value={editRoomForm.isPrivate ? "private" : "public"}
                      onChange={(e) => setEditRoomForm((prev) => ({ ...prev, isPrivate: e.target.value === "private" }))}
                      className="dev-inspector-select"
                    >
                      <option value="public">Public (Open Discovery)</option>
                      <option value="private">Private (Invite / Approval Only)</option>
                    </select>
                  </div>

                  <div className="dev-form-field">
                    <label>Description</label>
                    <textarea
                      rows={3}
                      value={editRoomForm.description}
                      onChange={(e) => setEditRoomForm((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Room description or purpose..."
                      className="dev-inspector-input"
                      style={{ resize: "none" }}
                    />
                  </div>

                  <button type="submit" disabled={savingRoomEdit} className="dev-penalty-submit-btn">
                    {savingRoomEdit ? "Saving Changes..." : "Save Room Changes"}
                  </button>
                </form>
              </aside>

              {/* RIGHT: Connected Members & Message Box */}
              <section className="dev-inspector-workspace">
                <div className="dev-workspace-tabs">
                  <button
                    type="button"
                    className={`dev-tab-btn ${roomModalActiveTab === "participants" ? "active" : ""}`}
                    onClick={() => setRoomModalActiveTab("participants")}
                  >
                    <Users size={14} />
                    <span>Room Participants</span>
                    <span className="dev-tab-count">{(selectedRoomForEdit.participants || []).length}</span>
                  </button>
                  <button
                    type="button"
                    className={`dev-tab-btn ${roomModalActiveTab === "messages" ? "active" : ""}`}
                    onClick={() => setRoomModalActiveTab("messages")}
                  >
                    <MessageSquare size={14} />
                    <span>Message Box</span>
                    <span className="dev-tab-count">{roomMessagesForModal.length}</span>
                  </button>
                </div>

                {roomModalActiveTab === "participants" && (
                  <div className="dev-workspace-content">
                    <div className="dev-scroll-area">
                      {(!selectedRoomForEdit.participants || selectedRoomForEdit.participants.length === 0) ? (
                        <div className="dev-empty-state">
                          <Users size={22} />
                          <span>No participants currently registered in this room.</span>
                        </div>
                      ) : (
                        <div className="dev-sessions-list">
                          {selectedRoomForEdit.participants.map((member, idx) => {
                            const isOwner =
                              member.role === "OWNER" ||
                              String(member.userId) === String(selectedRoomForEdit.createdBy?.id);
                            return (
                              <div key={member.userId || idx} className="dev-session-card">
                                <div className="dev-session-card-top">
                                  <div className="room-member-row-left">
                                    <div className="user-avatar-wrapper">
                                      {member.avatar ? (
                                        <img src={member.avatar} alt={member.username} className="avatar-img" />
                                      ) : (
                                        <div className="avatar-placeholder">
                                          {(member.username || "D").substring(0, 2).toUpperCase()}
                                        </div>
                                      )}
                                    </div>
                                    <div>
                                      <div className="room-member-name">{member.username}</div>
                                      <div className="room-member-email">{member.email || "No email"}</div>
                                    </div>
                                  </div>

                                  <div className="room-member-actions">
                                    <span className={`role-badge ${isOwner ? "admin" : "user"}`}>
                                      {member.role || "MEMBER"}
                                    </span>
                                    {member.isMuted && (
                                      <span className="dev-banned-pill">MUTED</span>
                                    )}
                                    {!isOwner && (
                                      <button
                                        type="button"
                                        className="btn-action btn-action-ban"
                                        onClick={() =>
                                          handleRemoveRoomMember(
                                            selectedRoomForEdit.id,
                                            member.userId,
                                            member.username
                                          )
                                        }
                                        title="Remove participant from room"
                                      >
                                        Remove
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {roomModalActiveTab === "messages" && (
                  <div className="dev-workspace-content">
                    <div className="dev-scroll-area">
                      {loadingRoomMessages ? (
                        <div className="dev-empty-state">
                          <Loader className="spinner" size={22} />
                          <span>Loading room chat history...</span>
                        </div>
                      ) : roomMessagesForModal.length === 0 ? (
                        <div className="dev-empty-state">
                          <MessageSquare size={22} />
                          <span>No messages in this room yet. Send an admin announcement below.</span>
                        </div>
                      ) : (
                        <div className="dev-sessions-list">
                          {roomMessagesForModal.map((msg) => (
                            <div key={msg.id} className="dev-content-card room-msg-card">
                              <div className="dev-content-card-top">
                                <div className="room-member-row-left">
                                  <div className="user-avatar-wrapper">
                                    {msg.avatar ? (
                                      <img src={msg.avatar} alt={msg.username} className="avatar-img" />
                                    ) : (
                                      <div className="avatar-placeholder">
                                        {(msg.username || "U").substring(0, 2).toUpperCase()}
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <div className="room-msg-author-row">
                                      <span className="room-member-name">{msg.username}</span>
                                      {msg.role === "admin" && (
                                        <span className="role-badge admin">ADMIN</span>
                                      )}
                                    </div>
                                    <span className="dev-content-date">
                                      {new Date(msg.createdAt).toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="dev-trash-btn"
                                  onClick={() => handleDeleteRoomModalMessage(msg.id)}
                                  title="Delete message"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                              <p className="room-msg-body">{msg.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <form onSubmit={handleSendAdminRoomMessage} className="room-msg-composer">
                      <input
                        type="text"
                        value={adminRoomMsgText}
                        onChange={(e) => setAdminRoomMsgText(e.target.value)}
                        placeholder="Send an official admin message to this room..."
                        className="dev-inspector-input"
                        disabled={sendingRoomMsg}
                      />
                      <button
                        type="submit"
                        disabled={sendingRoomMsg || !adminRoomMsgText.trim()}
                        className="room-msg-send-btn"
                      >
                        <Send size={13} />
                        <span>{sendingRoomMsg ? "Sending..." : "Send"}</span>
                      </button>
                    </form>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      )}

      {/* POST ANALYTICS MODAL (Top-level so transform on .admin-backoffice-main never offsets position: fixed) */}
      {selectedPostAnalytics && (() => {
        const views = selectedPostAnalytics.viewsCount || 0;
        const likes = selectedPostAnalytics.likesCount || 0;
        const comments = selectedPostAnalytics.comments?.length || 0;
        const interactions = likes + comments;
        const engRate = ((interactions / Math.max(1, views)) * 100).toFixed(1);
        const maxVal = Math.max(1, views, likes, comments, interactions);
        const pts = [
          { label: "Views", val: views, x: 24 },
          { label: "Interactions", val: interactions, x: 146 },
          { label: "Likes", val: likes, x: 268 },
          { label: "Comments", val: comments, x: 390 }
        ].map((p) => ({
          ...p,
          y: Math.round(84 - (p.val / maxVal) * 62)
        }));
        const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
        const areaPath = `${linePath} L 390 96 L 24 96 Z`;

        return (
          <div className="admin-modal-overlay animate-fade-in" onClick={() => setSelectedPostAnalytics(null)}>
            <div className="admin-modal-card post-analytics-modal" onClick={(e) => e.stopPropagation()}>
              <div className="dev-inspector-header">
                <div className="dev-inspector-header-left">
                  <div className="dev-inspector-icon-badge">
                    <BarChart2 size={18} />
                  </div>
                  <div>
                    <h3 className="dev-inspector-title">Post Engagement Metrics</h3>
                    <div className="dev-inspector-subtitle">
                      <span style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)" }}>
                        Real-time reach &amp; interaction telemetry
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPostAnalytics(null)}
                  className="dev-inspector-close-btn"
                  aria-label="Close Post Analytics"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="post-analytics-body">
                <div className="post-analytics-grid">
                  <div className="post-analytics-card">
                    <span className="pa-label">Views</span>
                    <span className="pa-val">{views}</span>
                  </div>
                  <div className="post-analytics-card">
                    <span className="pa-label">Likes</span>
                    <span className="pa-val">{likes}</span>
                  </div>
                  <div className="post-analytics-card">
                    <span className="pa-label">Comments</span>
                    <span className="pa-val">{comments}</span>
                  </div>
                  <div className="post-analytics-card is-highlight">
                    <span className="pa-label">Engagement Rate</span>
                    <span className="pa-val is-accent">{engRate}%</span>
                  </div>
                </div>

                {/* Telemetry Line Map */}
                <div className="post-analytics-linemap">
                  <div className="pa-linemap-header">
                    <span>Engagement Distribution Line Map</span>
                    <span className="pa-linemap-badge">{interactions} total interactions</span>
                  </div>
                  <svg viewBox="0 0 414 106" className="pa-linemap-svg" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="paAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(168, 85, 247, 0.32)" />
                        <stop offset="100%" stopColor="rgba(168, 85, 247, 0.0)" />
                      </linearGradient>
                    </defs>
                    <line x1="16" y1="22" x2="398" y2="22" stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <line x1="16" y1="54" x2="398" y2="54" stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <line x1="16" y1="86" x2="398" y2="86" stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                    <path d={areaPath} fill="url(#paAreaGrad)" />
                    <path d={linePath} fill="none" stroke="#a855f7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    {pts.map((p) => (
                      <g key={p.label}>
                        <circle cx={p.x} cy={p.y} r="4.5" fill="#0f111a" stroke="#c084fc" strokeWidth="2.5" />
                      </g>
                    ))}
                  </svg>
                  <div className="pa-linemap-labels">
                    {pts.map((p) => (
                      <span key={p.label}>
                        {p.label}: <strong>{p.val}</strong>
                      </span>
                    ))}
                  </div>
                </div>

                <p className="analytics-tip">
                  Engagement rate is calculated as total interactions (likes + comments) divided by total post views.
                </p>
              </div>
            </div>
          </div>
        );
      })()}

      {/* POST REPORTS INSPECTOR MODAL (Top-level so it always centers on viewport) */}
      {selectedPostReports && (() => {
        const { post, developer } = selectedPostReports;
        const reportList = post.reports || [];
        const postId = post.id || post._id;
        return (
          <div className="admin-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedPostReports(null); }}>
            <div className="admin-modal-card post-reports-modal">
              <div className="dev-inspector-header">
                <div className="dev-inspector-header-left">
                  <div className="dev-inspector-icon-badge" style={{ color: reportList.length > 0 ? "#ef4444" : "var(--accent)" }}>
                    <AlertTriangle size={18} />
                  </div>
                  <div>
                    <h3 className="dev-inspector-title">Post Reports &amp; User Flags ({reportList.length})</h3>
                    <div className="dev-inspector-subtitle">
                      <span style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)" }}>
                        Author: <strong style={{ color: "var(--admin-text-h)" }}>@{developer?.username || "Unknown"}</strong>
                      </span>
                      <span className={`badge badge-status ${post.status || "active"}`}>
                        {(post.status || "active").toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="dev-inspector-close-btn"
                  onClick={() => setSelectedPostReports(null)}
                  aria-label="Close Post Reports"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="post-reports-modal-body">
                {/* Post Snippet */}
                <div className="post-report-target-box">
                  <div className="post-report-target-label">Reported Post Content</div>
                  <p className="post-report-target-text">{post.text || "(Media-only post)"}</p>
                  <div className="post-report-quick-actions">
                    <button
                      type="button"
                      className="dev-ctrl-btn"
                      onClick={() => {
                        const nextStatus = post.status === "hidden" ? "active" : "hidden";
                        handleStatusChange(postId, nextStatus);
                        setSelectedPostReports((prev) => prev ? { ...prev, post: { ...prev.post, status: nextStatus } } : null);
                      }}
                    >
                      <EyeOff size={12} />
                      <span>{post.status === "hidden" ? "Unhide Post" : "Hide Post"}</span>
                    </button>
                    <button
                      type="button"
                      className="dev-ctrl-btn is-danger"
                      onClick={() => {
                        setSelectedPostReports(null);
                        handleDeletePostClick(postId, developer?.username);
                      }}
                    >
                      <Trash2 size={12} />
                      <span>Delete Post</span>
                    </button>
                  </div>
                </div>

                {/* Reports List */}
                {reportList.length === 0 ? (
                  <div className="dev-empty-state" style={{ padding: "36px 20px" }}>
                    <Shield size={24} />
                    <span>No users have reported this post.</span>
                  </div>
                ) : (
                  <div className="post-reports-list">
                    {reportList.map((rep, idx) => (
                      <div key={rep.id || idx} className="post-report-detail-card">
                        <div className="post-report-detail-top">
                          <div className="room-member-row-left">
                            <div className="user-avatar-wrapper">
                              {rep.reporter?.avatar ? (
                                <img src={rep.reporter.avatar} alt={rep.reporter.username} className="avatar-img" />
                              ) : (
                                <div className="avatar-placeholder">
                                  {(rep.reporter?.username || "U").substring(0, 2).toUpperCase()}
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="room-member-name">@{rep.reporter?.username || "Unknown User"}</div>
                              <div className="room-member-email">{rep.reporter?.email || "No email"}</div>
                            </div>
                          </div>
                          <div className="post-report-detail-badges">
                            <span className="report-reason-badge">{rep.reason}</span>
                            <span className={`report-status-pill status-${rep.status || "pending"}`}>
                              {(rep.status || "pending").toUpperCase()}
                            </span>
                          </div>
                        </div>

                        <p className="post-report-detail-desc">{rep.details}</p>

                        <div className="post-report-detail-footer">
                          <span>Submitted: {new Date(rep.createdAt).toLocaleString()}</span>
                          {rep.resolvedBy && (
                            <span>
                              Reviewed by <strong>@{rep.resolvedBy}</strong>
                              {rep.resolutionNotes ? ` — "${rep.resolutionNotes}"` : ""}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* DEDICATED INDEPENDENT SIDEBAR */}
      <aside className={`admin-backoffice-sidebar ${isMobileSidebarOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-branding">
          <div className="branding-header-row">
            <Logo size={28} showText={true} />
            <button className="btn-mobile-sidebar-close" onClick={() => setIsMobileSidebarOpen(false)} aria-label="Close Sidebar">
              <X size={18} />
            </button>
          </div>
          <span className="branding-badge">CONTROL ROOM</span>
        </div>

        <nav className="sidebar-nav-links">
          <button
            onClick={() => { setActiveTab("overview"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "overview" ? "active" : ""}`}
          >
            <TrendingUp size={16} />
            <span>Diagnostics Overview</span>
          </button>

          <button
            onClick={() => { setActiveTab("users"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "users" ? "active" : ""}`}
          >
            <Users size={16} />
            <span>Developers Accounts</span>
          </button>

          <button
            onClick={() => { setActiveTab("loginLogs"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "loginLogs" ? "active" : ""}`}
          >
            <Activity size={16} />
            <span>Login History</span>
          </button>

          <button
            onClick={() => { setActiveTab("rooms"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "rooms" ? "active" : ""}`}
          >
            <FolderCode size={16} />
            <span>Rooms Moderation</span>
          </button>

          <button
            onClick={() => { setActiveTab("chat"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "chat" ? "active" : ""}`}
          >
            <MessageSquare size={16} />
            <span>Chat Moderation</span>
          </button>

          <button
            onClick={() => { setActiveTab("feed"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "feed" ? "active" : ""}`}
          >
            <Zap size={16} />
            <span>Network Feed</span>
          </button>

          <button
            onClick={() => { setActiveTab("ratings"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "ratings" ? "active" : ""}`}
          >
            <Star size={16} />
            <span>User Reviews</span>
          </button>

          <button
            onClick={() => { setActiveTab("maintenance"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "maintenance" ? "active" : ""}`}
          >
            <Sliders size={16} />
            <span>System Locks</span>
          </button>

          <button
            onClick={() => { setActiveTab("broadcasts"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "broadcasts" ? "active" : ""}`}
          >
            <Megaphone size={16} />
            <span>System Broadcasts</span>
          </button>

          <button
            onClick={() => { setActiveTab("ads"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "ads" ? "active" : ""}`}
          >
            <AppWindow size={16} />
            <span>Ad Manager</span>
          </button>

          <button
            onClick={() => { setActiveTab("tickets"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "tickets" ? "active" : ""}`}
          >
            <HelpCircle size={16} />
            <span>Help Desk</span>
          </button>

          <button
            onClick={() => { setActiveTab("appeals"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "appeals" ? "active" : ""}`}
          >
            <ShieldAlert size={16} />
            <span>Appeals Review</span>
          </button>

          <button
            onClick={() => { setActiveTab("reports"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "reports" ? "active" : ""}`}
          >
            <ShieldAlert size={16} style={{ color: "#ef4444" }} />
            <span style={{ color: "#ef4444", fontWeight: "600" }}>Reported Users</span>
          </button>

          <button
            onClick={() => { setActiveTab("subscriptions"); setIsMobileSidebarOpen(false); }}
            className={`sidebar-nav-item-btn ${activeTab === "subscriptions" ? "active" : ""}`}
          >
            <CreditCard size={16} style={{ color: "#a855f7" }} />
            <span style={{ color: "#a855f7", fontWeight: "600" }}>Billing & Subscriptions</span>
          </button>
        </nav>

        <div className="sidebar-footer-controls">
          <button onClick={handleBypassAndGoToUserSite} className="sidebar-nav-item-btn back-site">
            <AppWindow size={16} />
            <span>User Site View</span>
          </button>
          <button onClick={handleLogout} className="sidebar-nav-item-btn logout">
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile overlay backdrop when sidebar is open */}
      {isMobileSidebarOpen && (
        <div className="admin-sidebar-overlay-backdrop" onClick={() => setIsMobileSidebarOpen(false)} />
      )}

      {/* CORE DISPLAY WINDOW */}
      <main className="admin-backoffice-main">
        {/* Top diagnostics bar */}
        <header className="admin-backoffice-topnav">
          <div className="topnav-left-path">
            <button className="btn-mobile-sidebar-open" onClick={() => setIsMobileSidebarOpen(true)} aria-label="Open Sidebar">
              <Menu size={18} />
            </button>
            <Server size={14} className="muted-icon" />
            <span className="path-parent">CodeExpo Control Room</span>
            <span className="path-separator">/</span>
            <span className="path-current">{activeTab.toUpperCase()}</span>
          </div>

          <div className="topnav-right-profile">
            {maintenanceMode && (
              <span className="topnav-maintenance-warning">
                <Lock size={12} />
                <span>Maintenance Active</span>
              </span>
            )}

            <button
              onClick={toggleTheme}
              className="btn-topnav-theme-toggle"
              title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
            >
              {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
            </button>

            <button
              onClick={() => {
                fetchStats();
                fetchUsers();
                fetchRooms();
                fetchRatings();
                fetchMessages();
                fetchLoginLogs();
                addToast("Diagnostics synchronized successfully", "success");
              }}
              className="btn-topnav-refresh"
              title="Synchronize Diagnostics"
            >
              <RefreshCw size={13} />
            </button>

            <div className="admin-profile-box">
              <div className="profile-details-text">
                <span className="name">{user?.username}</span>
                <span className="role-tag">SYSTEM ADMIN</span>
              </div>
              <div className="profile-avatar">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.username} className="avatar-img" />
                ) : (
                  <div className="avatar-placeholder">{(user?.username || "A").substring(0, 2).toUpperCase()}</div>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="admin-backoffice-content">
          {/* TAB 1: DIAGNOSTICS & PLOTS */}
          {activeTab === "overview" && (() => {
            const pendingReportsCount = reportGroups.filter(g => g.status === "pending" || (g.pendingCount || 0) > 0).length;
            const openTicketsCount = adminTickets.filter(t => t.status !== "resolved" && t.status !== "closed").length;
            const pendingAppealsCount = appeals.filter(a => a.status === "pending").length;

            // Real 84-day (12 weeks) activity heatmap from real platform records
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const activityMap = {};
            const recordTimestamp = (ts) => {
              if (!ts) return;
              const d = new Date(ts);
              if (Number.isNaN(d.getTime())) return;
              const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
              activityMap[key] = (activityMap[key] || 0) + 1;
            };
            (loginLogs || []).forEach(l => recordTimestamp(l.createdAt || l.loginAt));
            (rooms || []).forEach(r => recordTimestamp(r.createdAt));
            (posts || []).forEach(p => recordTimestamp(p.createdAt));
            (users || []).forEach(u => recordTimestamp(u.createdAt));
            (adminTickets || []).forEach(t => recordTimestamp(t.createdAt));

            const heatDays = [];
            for (let i = 83; i >= 0; i--) {
              const d = new Date(today);
              d.setDate(today.getDate() - i);
              const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
              heatDays.push({
                key,
                label: d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }),
                count: activityMap[key] || 0
              });
            }
            const maxHeatCount = Math.max(1, ...heatDays.map(d => d.count));
            const totalHeatEvents = heatDays.reduce((sum, d) => sum + d.count, 0);
            const heatWeeks = [];
            for (let w = 0; w < 12; w++) {
              heatWeeks.push(heatDays.slice(w * 7, w * 7 + 7));
            }

            // Real Language Distribution from loaded workspaces
            const langCounts = {};
            (rooms || []).forEach(r => {
              const lang = (r.language || "other").toLowerCase();
              langCounts[lang] = (langCounts[lang] || 0) + 1;
            });
            const totalLoadedRooms = Math.max(1, (rooms || []).length);
            const topLanguages = Object.entries(langCounts)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([lang, count]) => ({
                lang: lang.toUpperCase(),
                count,
                pct: Math.round((count / totalLoadedRooms) * 100)
              }));

            // Real Platform Progress & Capacity Metrics
            const onlineRatio = stats ? Math.min(100, Math.round((stats.onlineUsers / Math.max(1, stats.totalUsers)) * 100)) : 0;
            const publicRoomsCount = (rooms || []).filter(r => !r.isPrivate).length;
            const publicRatio = (rooms || []).length > 0 ? Math.round((publicRoomsCount / rooms.length) * 100) : 0;
            const totalQueueItems = (reportGroups || []).length + (adminTickets || []).length;
            const openQueueItems = pendingReportsCount + openTicketsCount;
            const resolutionRate = totalQueueItems > 0 ? Math.round(((totalQueueItems - openQueueItems) / totalQueueItems) * 100) : 100;
            const execution24hPct = stats ? Math.min(100, Math.round((stats.recentExecutions / Math.max(1, stats.totalExecutions)) * 100)) : 0;

            // Real Social & Feed Overview Metrics (from feedStats + feedUsers)
            const totalFeedPosts = feedStats?.totalPosts || 0;
            const totalFeedStories = feedStats?.totalStories || 0;
            const hiddenFeedPosts = feedStats?.hiddenPosts || 0;
            const hiddenFeedStories = feedStats?.hiddenStories || 0;
            const featuredFeedPosts = feedStats?.featuredPosts || 0;
            const pinnedFeedPosts = feedStats?.pinnedPosts || 0;
            const flaggedFeedPosts = feedStats?.flaggedPosts || 0;
            const activePostsPct = totalFeedPosts > 0 ? Math.max(0, Math.round(((totalFeedPosts - hiddenFeedPosts) / totalFeedPosts) * 100)) : 100;
            const activeStoriesPct = totalFeedStories > 0 ? Math.max(0, Math.round(((totalFeedStories - hiddenFeedStories) / totalFeedStories) * 100)) : 100;
            const featuredSharePct = totalFeedPosts > 0 ? Math.min(100, Math.round(((featuredFeedPosts + pinnedFeedPosts) / totalFeedPosts) * 100)) : 0;
            const cleanFeedPct = totalFeedPosts > 0 ? Math.max(0, Math.round(((totalFeedPosts - flaggedFeedPosts) / totalFeedPosts) * 100)) : 100;

            const topFeedCreators = [...(feedUsers || [])]
              .map(u => {
                const uPosts = Array.isArray(u.posts) ? u.posts : [];
                const uStories = Array.isArray(u.stories) ? u.stories : [];
                const engagement = uPosts.reduce((sum, p) => sum + (p.likes?.length || p.likesCount || 0) + (p.comments?.length || 0), 0);
                return {
                  id: u.id || u._id,
                  username: u.username || u.email || "creator",
                  avatar: u.avatar,
                  postsCount: u.postsCount ?? uPosts.length,
                  storiesCount: u.storiesCount ?? uStories.length,
                  engagement
                };
              })
              .sort((a, b) => (b.postsCount + b.storiesCount) - (a.postsCount + a.storiesCount))
              .slice(0, 5);

            const filteredTerminalLogs = logLevelFilter === "ALL"
              ? terminalLogs
              : terminalLogs.filter(l => String(l.type || "").toUpperCase() === logLevelFilter);

            return (
            <div className="tab-pane-overview animate-fade-in">
              {loadingStats ? (
                <div className="diag-loader-container">
                  <Loader className="spinner" size={30} />
                  <span>Loading platform diagnostics...</span>
                </div>
              ) : error ? (
                <div className="diag-error-container">
                  <AlertTriangle size={24} />
                  <span>{error}</span>
                </div>
              ) : (
                <>
                  {/* COMMAND CENTER HIGHLIGHT STRIP */}
                  <div className="diag-highlight-banner glass-panel">
                    <div className="diag-highlight-left">
                      <div className="diag-highlight-badge">
                        <Activity size={15} />
                        <span>SYSTEM TELEMETRY</span>
                      </div>
                    </div>
                    <div className="diag-highlight-actions">
                      <button
                        type="button"
                        className={`diag-highlight-pill ${pendingReportsCount > 0 ? "warn" : ""}`}
                        onClick={() => setActiveTab("reports")}
                      >
                        <ShieldAlert size={14} />
                        <span>{pendingReportsCount} Pending Reports</span>
                      </button>
                      <button
                        type="button"
                        className={`diag-highlight-pill ${openTicketsCount > 0 ? "info" : ""}`}
                        onClick={() => setActiveTab("tickets")}
                      >
                        <MessageSquare size={14} />
                        <span>{openTicketsCount} Open Tickets</span>
                      </button>
                      <button
                        type="button"
                        className={`diag-highlight-pill ${pendingAppealsCount > 0 ? "purple" : ""}`}
                        onClick={() => setActiveTab("appeals")}
                      >
                        <Shield size={14} />
                        <span>{pendingAppealsCount} Appeals</span>
                      </button>
                      <button
                        type="button"
                        className={`diag-highlight-pill ${maintenanceMode ? "danger" : "success"}`}
                        onClick={() => setActiveTab("maintenance")}
                      >
                        <Zap size={14} />
                        <span>{maintenanceMode ? "Maintenance Mode" : "Production Live"}</span>
                      </button>
                      <button
                        type="button"
                        className="diag-refresh-btn"
                        onClick={() => {
                          fetchStats();
                          fetchFeedContent();
                          fetchReports();
                          fetchAppealsList();
                          fetchAdminTickets();
                        }}
                        title="Refresh Diagnostics"
                      >
                        <RefreshCw size={14} />
                        <span>Sync</span>
                      </button>
                    </div>
                  </div>

                  {/* SYSTEM HEALTH: RADIAL GAUGES + CAPACITY PROGRESS BARS */}
                  <div className="diag-health-row">
                    <div className="radial-gauges-grid">
                      <AdminRadialGauge value={cpuUsage} label="CPU Core Load" colorClass="purple" />
                      <AdminRadialGauge value={memoryUsage} label="Memory Load" colorClass="blue" />
                      <AdminRadialGauge value={networkStats} label="Socket Pool Capacity" colorClass="green" />
                    </div>

                    <div className="diag-progress-card glass-panel">
                      <div className="diag-section-head">
                        <h4>Platform Health & Capacity</h4>
                        <span className="diag-chip-muted">Live Ratios</span>
                      </div>
                      <div className="diag-progress-list">
                        <div className="diag-progress-item">
                          <div className="diag-progress-meta">
                            <span>Online Developer Ratio</span>
                            <strong>{stats.onlineUsers} / {stats.totalUsers} ({onlineRatio}%)</strong>
                          </div>
                          <div className="diag-progress-track">
                            <div className="diag-progress-fill green" style={{ width: `${onlineRatio}%` }} />
                          </div>
                        </div>

                        <div className="diag-progress-item">
                          <div className="diag-progress-meta">
                            <span>Public Workspace Availability</span>
                            <strong>{publicRoomsCount} / {Math.max(0, rooms.length)} ({publicRatio}%)</strong>
                          </div>
                          <div className="diag-progress-track">
                            <div className="diag-progress-fill blue" style={{ width: `${publicRatio}%` }} />
                          </div>
                        </div>

                        <div className="diag-progress-item">
                          <div className="diag-progress-meta">
                            <span>Trust & Support Resolution</span>
                            <strong>{resolutionRate}%</strong>
                          </div>
                          <div className="diag-progress-track">
                            <div className="diag-progress-fill purple" style={{ width: `${resolutionRate}%` }} />
                          </div>
                        </div>

                        <div className="diag-progress-item">
                          <div className="diag-progress-meta">
                            <span>24h Compiler Throughput Share</span>
                            <strong>{stats.recentExecutions} runs ({execution24hPct}%)</strong>
                          </div>
                          <div className="diag-progress-track">
                            <div className="diag-progress-fill amber" style={{ width: `${execution24hPct}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* METRICS GRID */}
                  <div className="diag-stats-grid">
                    <div className="diag-card glass-panel clickable" onClick={() => setActiveTab("users")}>
                      <div className="diag-card-left">
                        <div className="card-top">
                          <Users size={18} className="diag-icon purple" />
                          <span className="card-label">Registered Developers</span>
                        </div>
                        <div className="card-val">{stats.totalUsers}</div>
                        <div className="card-footer-info">
                          <span className="online-pulse"></span>
                          <span className="subtext">{stats.onlineUsers} online now</span>
                        </div>
                      </div>
                      <div className="diag-card-right">
                        <div className="sparkline-wrapper">
                          {renderDiagnosticSparkline(userSparklineData, stats.onlineUsers > 0)}
                        </div>
                        <span className={`sparkline-indicator ${stats.onlineUsers > 0 ? "active" : "slow"}`}>
                          {stats.onlineUsers > 0 ? "▲ ACTIVE" : "▼ SLOW"}
                        </span>
                      </div>
                    </div>

                    <div className="diag-card glass-panel clickable" onClick={() => setActiveTab("rooms")}>
                      <div className="diag-card-left">
                        <div className="card-top">
                          <FolderCode size={18} className="diag-icon green" />
                          <span className="card-label">Active Workspaces</span>
                        </div>
                        <div className="card-val">{stats.totalRooms}</div>
                        <div className="card-footer-info">
                          <span className="subtext">+{stats.recentRoomsCreated} new rooms in 24h</span>
                        </div>
                      </div>
                      <div className="diag-card-right">
                        <div className="sparkline-wrapper">
                          {renderDiagnosticSparkline(roomSparklineData, stats.recentRoomsCreated > 0)}
                        </div>
                        <span className={`sparkline-indicator ${stats.recentRoomsCreated > 0 ? "active" : "slow"}`}>
                          {stats.recentRoomsCreated > 0 ? "▲ ACTIVE" : "▼ SLOW"}
                        </span>
                      </div>
                    </div>

                    <div className="diag-card glass-panel clickable" onClick={() => setActiveTab("loginLogs")}>
                      <div className="diag-card-left">
                        <div className="card-top">
                          <Terminal size={18} className="diag-icon blue" />
                          <span className="card-label">Compiler Runs</span>
                        </div>
                        <div className="card-val">{stats.totalExecutions.toLocaleString()}</div>
                        <div className="card-footer-info">
                          <span className="subtext">+{stats.recentExecutions} runs in 24h</span>
                        </div>
                      </div>
                      <div className="diag-card-right">
                        <div className="sparkline-wrapper">
                          {renderDiagnosticSparkline(executionSparklineData, stats.recentExecutions > 0)}
                        </div>
                        <span className={`sparkline-indicator ${stats.recentExecutions > 0 ? "active" : "slow"}`}>
                          {stats.recentExecutions > 0 ? "▲ ACTIVE" : "▼ SLOW"}
                        </span>
                      </div>
                    </div>

                    <div className="diag-card glass-panel clickable" onClick={() => setActiveTab("chat")}>
                      <div className="diag-card-left">
                        <div className="card-top">
                          <MessageSquare size={18} className="diag-icon yellow" />
                          <span className="card-label">Global Messages</span>
                        </div>
                        <div className="card-val">{stats.totalMessages.toLocaleString()}</div>
                        <div className="card-footer-info">
                          <span className="subtext">Across all rooms</span>
                        </div>
                      </div>
                      <div className="diag-card-right">
                        <div className="sparkline-wrapper">
                          {renderDiagnosticSparkline(messageSparklineData, stats.recentExecutions > 0 || stats.onlineUsers > 0)}
                        </div>
                        <span className={`sparkline-indicator ${(stats.recentExecutions > 0 || stats.onlineUsers > 0) ? "active" : "slow"}`}>
                          {(stats.recentExecutions > 0 || stats.onlineUsers > 0) ? "▲ ACTIVE" : "▼ SLOW"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* HIGH-LEVEL SVG GRAPHS */}
                  <div className="admin-charts-grid">
                    <AdminSVGChart
                      data={mockRegistrationTrends}
                      label="Developer Registrations Growth"
                      colorClass="purple"
                      labels={getPastDates()}
                    />
                    <AdminSVGChart
                      data={mockExecutionTrends}
                      label="Code Executions Timelines"
                      colorClass="blue"
                      labels={getPastDates()}
                    />
                  </div>

                  {/* PLATFORM ACTIVITY HEATMAP + LANGUAGE BREAKDOWN */}
                  <div className="diag-analytics-suite">
                    <div className="diag-heatmap-card glass-panel">
                      <div className="diag-section-head">
                        <div>
                          <h4>Platform Activity Heatmap (12 Weeks)</h4>
                          <p className="diag-section-sub">
                            {totalHeatEvents.toLocaleString()} recorded logins, rooms, posts, and tickets in the last 84 days
                          </p>
                        </div>
                        <div className="diag-heat-legend">
                          <span>Less</span>
                          <span className="heat-box level-0" />
                          <span className="heat-box level-1" />
                          <span className="heat-box level-2" />
                          <span className="heat-box level-3" />
                          <span className="heat-box level-4" />
                          <span>More</span>
                        </div>
                      </div>

                      <div className="diag-heatmap-grid">
                        {heatWeeks.map((week, wIdx) => (
                          <div key={wIdx} className="diag-heat-col">
                            {week.map((day) => {
                              const ratio = day.count / maxHeatCount;
                              const level = day.count === 0 ? 0 : ratio <= 0.25 ? 1 : ratio <= 0.5 ? 2 : ratio <= 0.75 ? 3 : 4;
                              return (
                                <div
                                  key={day.key}
                                  className={`diag-heat-cell level-${level}`}
                                  onMouseEnter={() => setHoveredHeatCell(day)}
                                  onMouseLeave={() => setHoveredHeatCell(null)}
                                  title={`${day.label}: ${day.count} events`}
                                />
                              );
                            })}
                          </div>
                        ))}
                      </div>

                      <div className="diag-heatmap-footer">
                        <span>
                          {hoveredHeatCell
                            ? `${hoveredHeatCell.label} — ${hoveredHeatCell.count} platform event${hoveredHeatCell.count === 1 ? "" : "s"}`
                            : "Hover any cell to inspect daily platform activity"}
                        </span>
                        <span>Peak Day: {maxHeatCount} events</span>
                      </div>
                    </div>

                    <div className="diag-lang-card glass-panel">
                      <div className="diag-section-head">
                        <div>
                          <h4>Workspace Runtime Breakdown</h4>
                          <p className="diag-section-sub">Top languages across {rooms.length} workspaces</p>
                        </div>
                        <FileCode2 size={16} style={{ color: "var(--accent-strong)" }} />
                      </div>
                      {topLanguages.length === 0 ? (
                        <div className="diag-empty-mini">No workspace language telemetry yet.</div>
                      ) : (
                        <div className="diag-progress-list">
                          {topLanguages.map((item, idx) => {
                            const barColor = ["purple", "blue", "green", "amber", "rose"][idx % 5];
                            return (
                              <div key={item.lang} className="diag-progress-item">
                                <div className="diag-progress-meta">
                                  <span className="diag-lang-name">{item.lang}</span>
                                  <strong>{item.count} rooms ({item.pct}%)</strong>
                                </div>
                                <div className="diag-progress-track">
                                  <div className={`diag-progress-fill ${barColor}`} style={{ width: `${item.pct}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* INSTAGRAM-STYLE SOCIAL & FEED MANAGEMENT OVERVIEW */}
                  <div className="diag-feed-ops-section">
                    <div className="diag-section-head" style={{ marginBottom: "14px" }}>
                      <div>
                        <h4 style={{ fontSize: "1.02rem" }}>Social & Feed Management Overview</h4>
                        <p className="diag-section-sub">
                          Instagram-style creator activity, stories reach, and content moderation health
                        </p>
                      </div>
                      <div className="diag-highlight-actions">
                        <button
                          type="button"
                          className="diag-highlight-pill"
                          onClick={() => { setFeedSubTab("posts"); setActiveTab("feed"); }}
                        >
                          <FileText size={13} />
                          <span>Manage Posts</span>
                        </button>
                        <button
                          type="button"
                          className="diag-highlight-pill"
                          onClick={() => { setFeedSubTab("stories"); setActiveTab("feed"); }}
                        >
                          <Sparkles size={13} />
                          <span>Manage Stories</span>
                        </button>
                        <button
                          type="button"
                          className={`diag-highlight-pill ${flaggedFeedPosts > 0 ? "warn" : ""}`}
                          onClick={() => setActiveTab("reports")}
                        >
                          <AlertTriangle size={13} />
                          <span>Moderation Queue</span>
                        </button>
                      </div>
                    </div>

                    <div className="diag-stats-grid">
                      <div className="diag-card glass-panel clickable" onClick={() => { setFeedSubTab("posts"); setActiveTab("feed"); }}>
                        <div className="diag-card-left">
                          <div className="card-top">
                            <FileText size={18} className="diag-icon blue" />
                            <span className="card-label">Feed Posts</span>
                          </div>
                          <div className="card-val">{totalFeedPosts}</div>
                          <div className="card-footer-info">
                            <span className="subtext">{featuredFeedPosts} featured · {pinnedFeedPosts} pinned</span>
                          </div>
                        </div>
                      </div>

                      <div className="diag-card glass-panel clickable" onClick={() => { setFeedSubTab("stories"); setActiveTab("feed"); }}>
                        <div className="diag-card-left">
                          <div className="card-top">
                            <Sparkles size={18} className="diag-icon purple" />
                            <span className="card-label">Active Stories (24h)</span>
                          </div>
                          <div className="card-val">{totalFeedStories}</div>
                          <div className="card-footer-info">
                            <span className="subtext">{Math.max(0, totalFeedStories - hiddenFeedStories)} visible · {hiddenFeedStories} hidden</span>
                          </div>
                        </div>
                      </div>

                      <div className="diag-card glass-panel clickable" onClick={() => setActiveTab("reports")}>
                        <div className="diag-card-left">
                          <div className="card-top">
                            <AlertTriangle size={18} className="diag-icon yellow" />
                            <span className="card-label">Flagged & Reported</span>
                          </div>
                          <div className="card-val">{flaggedFeedPosts}</div>
                          <div className="card-footer-info">
                            <span className="subtext">{pendingReportsCount} pending user reports</span>
                          </div>
                        </div>
                      </div>

                      <div className="diag-card glass-panel clickable" onClick={() => { setFeedSubTab("posts"); setActiveTab("feed"); }}>
                        <div className="diag-card-left">
                          <div className="card-top">
                            <EyeOff size={18} className="diag-icon red" />
                            <span className="card-label">Hidden Content</span>
                          </div>
                          <div className="card-val">{hiddenFeedPosts + hiddenFeedStories}</div>
                          <div className="card-footer-info">
                            <span className="subtext">{hiddenFeedPosts} posts · {hiddenFeedStories} stories</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="diag-analytics-suite" style={{ marginTop: 0 }}>
                      <div className="diag-lang-card glass-panel">
                        <div className="diag-section-head">
                          <div>
                            <h4>Top Feed Creators</h4>
                            <p className="diag-section-sub">Most active developers posting to Network Feed</p>
                          </div>
                          <button
                            type="button"
                            className="diag-highlight-pill"
                            onClick={() => { setFeedSubTab("posts"); setActiveTab("feed"); }}
                          >
                            <span>View All</span>
                          </button>
                        </div>
                        {topFeedCreators.length === 0 ? (
                          <div className="diag-empty-mini">No feed creators loaded yet.</div>
                        ) : (
                          <div className="diag-creators-list">
                            {topFeedCreators.map((creator) => (
                              <div
                                key={creator.id || creator.username}
                                className="diag-creator-row"
                                onClick={() => { setFeedSubTab("posts"); setActiveTab("feed"); }}
                              >
                                <div className="diag-creator-left">
                                  {creator.avatar ? (
                                    <img src={creator.avatar} alt={creator.username} className="diag-creator-avatar" />
                                  ) : (
                                    <div className="diag-creator-avatar-fallback">
                                      {String(creator.username).substring(0, 2).toUpperCase()}
                                    </div>
                                  )}
                                  <div className="diag-creator-meta">
                                    <span className="diag-creator-name">@{creator.username}</span>
                                    <span className="diag-creator-sub">
                                      {creator.postsCount} posts · {creator.storiesCount} stories
                                    </span>
                                  </div>
                                </div>
                                <span className="diag-creator-eng">
                                  {creator.engagement} eng.
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="diag-progress-card glass-panel">
                        <div className="diag-section-head">
                          <div>
                            <h4>Feed Safety & Moderation Health</h4>
                            <p className="diag-section-sub">Live content visibility and safety metrics</p>
                          </div>
                          <Shield size={16} style={{ color: "var(--chart-green-color)" }} />
                        </div>
                        <div className="diag-progress-list">
                          <div className="diag-progress-item">
                            <div className="diag-progress-meta">
                              <span>Active Visible Posts</span>
                              <strong>{Math.max(0, totalFeedPosts - hiddenFeedPosts)} / {totalFeedPosts} ({activePostsPct}%)</strong>
                            </div>
                            <div className="diag-progress-track">
                              <div className="diag-progress-fill green" style={{ width: `${activePostsPct}%` }} />
                            </div>
                          </div>

                          <div className="diag-progress-item">
                            <div className="diag-progress-meta">
                              <span>Active 24h Stories</span>
                              <strong>{Math.max(0, totalFeedStories - hiddenFeedStories)} / {totalFeedStories} ({activeStoriesPct}%)</strong>
                            </div>
                            <div className="diag-progress-track">
                              <div className="diag-progress-fill purple" style={{ width: `${activeStoriesPct}%` }} />
                            </div>
                          </div>

                          <div className="diag-progress-item">
                            <div className="diag-progress-meta">
                              <span>Featured & Pinned Reach</span>
                              <strong>{featuredFeedPosts + pinnedFeedPosts} posts ({featuredSharePct}%)</strong>
                            </div>
                            <div className="diag-progress-track">
                              <div className="diag-progress-fill blue" style={{ width: `${featuredSharePct}%` }} />
                            </div>
                          </div>

                          <div className="diag-progress-item">
                            <div className="diag-progress-meta">
                              <span>Clean Content Safety Score</span>
                              <strong>{cleanFeedPct}%</strong>
                            </div>
                            <div className="diag-progress-track">
                              <div className="diag-progress-fill amber" style={{ width: `${cleanFeedPct}%` }} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* LIVE PRESENCE & TRACKING PANEL */}
                  <div className="live-presence-card glass-panel" style={{ marginTop: "20px", marginBottom: "20px" }}>
                    <div className="console-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--admin-border)", paddingBottom: "12px", marginBottom: "16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <span className="online-pulse-live" style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px #10b981" }}></span>
                        <h4 style={{ margin: "0", fontSize: "0.95rem", fontWeight: "750", color: "var(--admin-text-h)" }}>Live Presence & Session Tracking (Come & Go)</h4>
                      </div>
                      <span style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)", background: "rgba(16, 185, 129, 0.1)", padding: "2px 8px", borderRadius: "12px", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
                        {stats.onlineUsersList ? stats.onlineUsersList.length : 0} Developers Online
                      </span>
                    </div>

                    <div className="live-presence-body">
                      {(!stats.onlineUsersList || stats.onlineUsersList.length === 0) ? (
                        <div style={{ padding: "40px", textAlign: "center", color: "var(--admin-text-muted)", fontStyle: "italic" }}>
                          No developers are currently active on the platform.
                        </div>
                      ) : (
                        <div className="live-presence-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
                          {stats.onlineUsersList.map((onlineUser) => {
                            let activeSince = "Just now";
                            if (onlineUser.lastSeene) {
                              const diffMs = Date.now() - new Date(onlineUser.lastSeene);
                              const diffMins = Math.floor(diffMs / 60000);
                              if (diffMins > 60) {
                                const hours = Math.floor(diffMins / 60);
                                activeSince = `Active for ${hours}h ${diffMins % 60}m`;
                              } else if (diffMins > 0) {
                                activeSince = `Active for ${diffMins}m`;
                              } else {
                                activeSince = "Active for < 1m";
                              }
                            }
                            return (
                              <div
                                key={onlineUser.id}
                                onClick={() => handleViewUserLogs(onlineUser)}
                                title="Click to inspect session logs & profile"
                                className="live-user-session-card glass-panel"
                                style={{ display: "flex", gap: "12px", padding: "12px", background: "rgba(255,255,255,0.02)", border: "1px solid var(--admin-border-subtle)", borderRadius: "10px", cursor: "pointer", transition: "transform 0.2s ease, border-color 0.2s ease" }}
                              >
                                <div className="user-avatar-wrapper" style={{ width: "40px", height: "40px", position: "relative" }}>
                                  {onlineUser.avatar ? (
                                    <img src={onlineUser.avatar} alt={onlineUser.username} className="avatar-img" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                                  ) : (
                                    <div className="avatar-placeholder" style={{ width: "100%", height: "100%", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--admin-btn-active-bg)", color: "var(--accent)", fontWeight: "700" }}>{(onlineUser?.username || onlineUser?.email || "U").substring(0, 2).toUpperCase()}</div>
                                  )}
                                  <span style={{ position: "absolute", bottom: "0", right: "0", width: "10px", height: "10px", borderRadius: "50%", background: "#10b981", border: "2px solid var(--admin-panel-bg)" }}></span>
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "2px", overflow: "hidden" }}>
                                  <span style={{ fontWeight: "700", color: "var(--admin-text-h)", fontSize: "0.85rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{onlineUser.username}</span>
                                  <span style={{ fontSize: "0.72rem", color: "var(--admin-text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{onlineUser.email}</span>
                                  <div style={{ display: "flex", gap: "8px", alignItems: "center", marginTop: "4px" }}>
                                    <span style={{ fontSize: "0.7rem", fontFamily: "monospace", background: "var(--admin-btn-active-bg)", padding: "1px 6px", borderRadius: "4px", color: "var(--admin-text)" }}>{onlineUser.ipAddress}</span>
                                    <span style={{ fontSize: "0.68rem", color: "var(--chart-green-color, #10b981)" }}>{activeSince}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SYSTEM LOGS TERMINAL LOGGER */}
                  <div className="console-terminal-card glass-panel">
                    <div className="console-header">
                      <div className="console-indicators">
                        <span className="dot red"></span>
                        <span className="dot yellow"></span>
                        <span className="dot green"></span>
                      </div>
                      <span className="console-title">platform-logs-stream.sh</span>
                      <div className="console-filter-pills">
                        {["ALL", "INFO", "WARN", "ERROR"].map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => setLogLevelFilter(lvl)}
                            className={`console-filter-pill ${logLevelFilter === lvl ? "active" : ""}`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                      <button onClick={() => setTerminalLogs([])} className="btn-console-clear">
                        Clear Logs
                      </button>
                    </div>
                    <div className="console-body" ref={consoleBodyRef}>
                      {filteredTerminalLogs.length === 0 ? (
                        <div className="console-empty">
                          {terminalLogs.length === 0
                            ? "Logs buffer empty. Stream awaiting platform activities..."
                            : `No ${logLevelFilter} events in current log buffer.`}
                        </div>
                      ) : (
                        filteredTerminalLogs.map((log) => (
                          <div key={log.id} className="console-log-row">
                            <span className="log-time">[{log.time}]</span>
                            <span className={`log-type ${log.type.toLowerCase()}`}>[{log.type}]</span>
                            <span className="log-text">{log.text}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
            );
          })()}

          {/* TAB 2: DEVELOPERS ACCOUNTS */}
          {activeTab === "users" && (() => {
            const adminUsers = admins || [];
            const regularUsers = users || [];
            const allLoadedUsers = [...adminUsers, ...regularUsers];
            const onlineLoadedCount = allLoadedUsers.filter(u => u.isOnline).length;
            const bannedLoadedCount = allLoadedUsers.filter(u => u.isSuspended).length;

            const applyUserFilterAndSort = (list) => {
              const filtered = list.filter((u) => {
                if (userRoleFilter === "online") return !!u.isOnline;
                if (userRoleFilter === "banned") return !!u.isSuspended;
                if (userRoleFilter === "admins") return u.role === "admin";
                return true;
              });
              return [...filtered].sort((a, b) => {
                if (userSortBy === "runs") return (b.executionsCount || 0) - (a.executionsCount || 0);
                if (userSortBy === "name") {
                  return String(a.username || a.email || "").localeCompare(String(b.username || b.email || ""));
                }
                return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
              });
            };

            const filteredAdmins = applyUserFilterAndSort(adminUsers);
            const filteredRegulars = userRoleFilter === "admins" ? [] : applyUserFilterAndSort(regularUsers);

            const handleExportUsersCsv = () => {
              const exportList = [...filteredAdmins, ...filteredRegulars];
              if (exportList.length === 0) {
                addToast?.("No developer accounts to export for the current filter.", "info");
                return;
              }
              const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
              const headers = ["Username", "Email", "Role", "Rank", "Online", "Suspended", "Compiler Runs", "Registered"];
              const rows = exportList.map((u) => [
                u.username || "Pending User",
                u.email || "",
                u.role || "user",
                u.title || "Developer",
                u.isOnline ? "Online" : "Offline",
                u.isSuspended ? "Banned" : "Active",
                u.executionsCount || 0,
                u.createdAt ? new Date(u.createdAt).toISOString().split("T")[0] : ""
              ].map(esc).join(","));
              const csv = [headers.map(esc).join(","), ...rows].join("\n");
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.setAttribute("download", `codeexpo-developers-p${userPage}.csv`);
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              URL.revokeObjectURL(url);
              addToast?.(`Exported ${exportList.length} developer account(s) to CSV.`, "success");
            };

            const renderUserTable = (userList, emptyMessage) => (
              <div className="table-wrapper-responsive">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>Developer</th>
                      <th>Email</th>
                      <th>System Role</th>
                      <th>Developer Rank</th>
                      <th>Status</th>
                      <th>Compiler Runs</th>
                      <th>Registered</th>
                      <th className="actions-header">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userList.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="empty-table-row">
                          {emptyMessage}
                        </td>
                      </tr>
                    ) : (
                      userList.map((u) => {
                        const isSelf = String(u.id) === String(user?.id);
                        return (
                          <tr key={u.id} className={isSelf ? "self-row" : ""}>
                            <td className="user-details-cell clickable-cell" onClick={() => handleViewUserLogs(u)} style={{ cursor: "pointer" }} title="Click to view profile & authentication history">
                              <div className="user-avatar-wrapper">
                                {u.avatar ? (
                                  <img src={u.avatar} alt={u.username} className="avatar-img" />
                                ) : (
                                  <div className="avatar-placeholder">{(u.username || u.email || "U").substring(0, 2).toUpperCase()}</div>
                                )}
                              </div>
                              <span className="username-text">
                                {u.username || u.email || "Pending User"} {isSelf && <span className="self-tag">(You)</span>}
                              </span>
                            </td>
                            <td>
                              <div className="email-flex">
                                <Mail size={12} className="muted-icon" />
                                <span>{u.email}</span>
                              </div>
                            </td>
                            <td>
                              <span className={`role-badge ${u.role}`}>
                                {u.role === "admin" ? <Shield size={10} /> : <UserIcon size={10} />}
                                {(u.role || "user").toUpperCase()}
                              </span>
                              {u.isSuspended && <span className="role-badge suspended">BANNED</span>}
                            </td>
                            <td>
                              <select
                                value={u.title || "Developer"}
                                onChange={(e) => handleTitleChange(u.id, e.target.value, u.username)}
                                className="admin-title-select"
                                disabled={isSelf || (!isSuperAdmin && (u.role === "admin" || u.email === "adminsachin@gmail.com"))}
                              >
                                <option value="Developer">Developer</option>
                                <option value="Senior Developer">Senior Developer</option>
                                <option value="Elite Developer">Elite Developer</option>
                                <option value="Lead Architect">Lead Architect</option>
                                <option value="Legendary Developer">Legendary Developer</option>
                                <option value="System Admin">System Admin</option>
                              </select>
                            </td>
                            <td>
                              <span className={`status-badge-dot ${u.isOnline ? "online" : "offline"}`}>
                                <span className="dot"></span>
                                <span className="label">{u.isOnline ? "Online" : "Offline"}</span>
                              </span>
                            </td>
                            <td className="monospaced-text">{u.executionsCount} runs</td>
                            <td>
                              <div className="date-flex">
                                <Calendar size={12} className="muted-icon" />
                                <span>{new Date(u.createdAt).toLocaleDateString()}</span>
                              </div>
                            </td>
                            <td className="actions-cell">
                              <button
                                type="button"
                                onClick={() => handleViewUserLogs(u)}
                                className="btn-action-inspect"
                                title="Inspect Profile, Posts & Session Logs"
                              >
                                <Eye size={12} />
                                <span>Inspect</span>
                              </button>
                              {u.email !== "adminsachin@gmail.com" && (
                                <button
                                  onClick={() => handleRoleToggle(u.id, u.role, u.username)}
                                  className={`btn-action role-toggle ${u.role === "admin" ? "demote" : "promote"}`}
                                  disabled={isSelf || !isSuperAdmin}
                                  title={
                                    isSelf
                                      ? "You cannot modify your own role"
                                      : !isSuperAdmin
                                        ? "Only the super admin can modify roles"
                                        : ""
                                  }
                                >
                                  {u.role === "admin" ? "Make User" : "Make Admin"}
                                </button>
                              )}
                              <button
                                onClick={() => handleUserSuspensionToggle(u.id, u.isSuspended, u.username)}
                                className={`btn-action-suspend ${u.isSuspended ? "active" : ""}`}
                                disabled={isSelf || (!isSuperAdmin && (u.role === "admin" || u.email === "adminsachin@gmail.com"))}
                                title={
                                  isSelf
                                    ? "You cannot suspend your own account"
                                    : (!isSuperAdmin && (u.role === "admin" || u.email === "adminsachin@gmail.com"))
                                      ? "Only the super admin can suspend administrators"
                                      : u.isSuspended ? "Reactivate user account" : "Suspend user account"
                                }
                              >
                                <VolumeX size={12} />
                                <span>{u.isSuspended ? "Unban" : "Ban"}</span>
                              </button>
                              <button
                                onClick={() => handleDeleteUserClick(u.id, u.username)}
                                className="btn-action-delete"
                                disabled={isSelf || (!isSuperAdmin && (u.role === "admin" || u.email === "adminsachin@gmail.com"))}
                                title={
                                  isSelf
                                    ? "You cannot delete your own account"
                                    : (!isSuperAdmin && (u.role === "admin" || u.email === "adminsachin@gmail.com"))
                                      ? "Only the super admin can delete administrators"
                                      : "Delete User account permanently"
                                }
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            );

            return (
              <div className="tab-pane-developers-layout animate-fade-in">
                {/* Summary KPI Strip */}
                <div className="users-summary-grid">
                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${userRoleFilter === "all" ? "is-active" : ""}`}
                    onClick={() => setUserRoleFilter("all")}
                  >
                    <div className="users-kpi-top">
                      <Users size={15} className="diag-icon purple" />
                      <span>Total Developers</span>
                    </div>
                    <strong className="users-kpi-val">{userPagination.totalUsers || allLoadedUsers.length}</strong>
                    <span className="users-kpi-sub">Page {userPage} of {userPagination.totalPages || 1}</span>
                  </button>

                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${userRoleFilter === "admins" ? "is-active" : ""}`}
                    onClick={() => setUserRoleFilter(prev => prev === "admins" ? "all" : "admins")}
                  >
                    <div className="users-kpi-top">
                      <Shield size={15} className="diag-icon blue" />
                      <span>System Admins</span>
                    </div>
                    <strong className="users-kpi-val">{adminUsers.length}</strong>
                    <span className="users-kpi-sub">Privileged operators</span>
                  </button>

                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${userRoleFilter === "online" ? "is-active" : ""}`}
                    onClick={() => setUserRoleFilter(prev => prev === "online" ? "all" : "online")}
                  >
                    <div className="users-kpi-top">
                      <Activity size={15} className="diag-icon green" />
                      <span>Online Now</span>
                    </div>
                    <strong className="users-kpi-val">{onlineLoadedCount}</strong>
                    <span className="users-kpi-sub">Active on this page</span>
                  </button>

                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${userRoleFilter === "banned" ? "is-active" : ""}`}
                    onClick={() => setUserRoleFilter(prev => prev === "banned" ? "all" : "banned")}
                  >
                    <div className="users-kpi-top">
                      <VolumeX size={15} className="diag-icon red" />
                      <span>Banned Accounts</span>
                    </div>
                    <strong className="users-kpi-val">{bannedLoadedCount}</strong>
                    <span className="users-kpi-sub">Suspended access</span>
                  </button>
                </div>

                {/* Search, Filter & Export Toolbar */}
                <div className="users-toolbar-card glass-panel">
                  <div className="users-toolbar-search">
                    <Search size={14} className="search-icon" />
                    <input
                      type="search"
                      name="admin-users-search"
                      autoComplete="off"
                      placeholder="Search developers by name or email..."
                      value={userSearch}
                      onChange={(e) => {
                        setUserSearch(e.target.value);
                        setUserPage(1);
                      }}
                      className="table-search-input"
                    />
                    {userSearch && (
                      <button
                        type="button"
                        className="users-search-clear-btn"
                        onClick={() => {
                          setUserSearch("");
                          setUserPage(1);
                        }}
                        title="Clear search"
                      >
                        <X size={13} />
                      </button>
                    )}
                    {loadingUsers && <Loader className="spinner table-inline-loader" size={14} />}
                  </div>

                  <div className="users-toolbar-controls">
                    <div className="users-filter-pills">
                      {[
                        { id: "all", label: "All" },
                        { id: "online", label: "Online" },
                        { id: "banned", label: "Banned" },
                        { id: "admins", label: "Admins" }
                      ].map(f => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setUserRoleFilter(f.id)}
                          className={`users-filter-pill ${userRoleFilter === f.id ? "active" : ""}`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <select
                      value={userSortBy}
                      onChange={(e) => setUserSortBy(e.target.value)}
                      className="users-sort-select"
                      aria-label="Sort developers"
                    >
                      <option value="newest">Sort: Newest</option>
                      <option value="runs">Sort: Most Runs</option>
                      <option value="name">Sort: Name A–Z</option>
                    </select>

                    <button
                      type="button"
                      onClick={handleExportUsersCsv}
                      className="users-tool-btn"
                      title="Export visible accounts to CSV"
                    >
                      <Download size={13} />
                      <span>Export CSV</span>
                    </button>

                    <button
                      type="button"
                      onClick={fetchUsers}
                      className="users-tool-btn"
                      title="Refresh developer list"
                    >
                      <RefreshCw size={13} />
                    </button>
                  </div>
                </div>

                {/* Box 1: Administrators */}
                <div className="developer-box-section glass-panel" style={{ marginBottom: "20px" }}>
                  <div className="section-box-header">
                    <Shield size={18} className="purple-accent-glow" />
                    <h4>System Administrators ({filteredAdmins.length})</h4>
                  </div>
                  {renderUserTable(filteredAdmins, "No administrators match your current filter.")}
                </div>

                {/* Box 2: Regular Developers */}
                {userRoleFilter !== "admins" && (
                  <div className="developer-box-section glass-panel">
                    <div className="section-box-header">
                      <UserIcon size={18} className="blue-accent-glow" />
                      <h4>Registered Developers ({filteredRegulars.length})</h4>
                    </div>
                    {renderUserTable(filteredRegulars, "No regular developers match your current filter.")}
                  </div>
                )}

                {/* PAGINATION */}
                {userPagination.totalPages > 1 && (
                  <div className="table-pagination-row" style={{ marginTop: "24px" }}>
                    <button
                      disabled={userPage <= 1}
                      onClick={() => setUserPage((prev) => Math.max(1, prev - 1))}
                      className="btn-page-nav"
                    >
                      <ChevronLeft size={14} />
                      <span>Previous</span>
                    </button>
                    <span className="page-indicator">
                      Page <strong>{userPage}</strong> of <strong>{userPagination.totalPages}</strong> ({userPagination.totalUsers} developers)
                    </span>
                    <button
                      disabled={userPage >= userPagination.totalPages}
                      onClick={() => setUserPage((prev) => Math.min(userPagination.totalPages, prev + 1))}
                      className="btn-page-nav"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB: LOGIN/LOGOUT LOGS */}
          {activeTab === "loginLogs" && (() => {
            const totalAccountsLogged = loginLogPagination.totalLogs || loginLogs.length;
            const totalPageSessions = loginLogs.reduce((acc, dev) => acc + (dev.loginHistory?.length || 0), 0);
            const activeLiveSessions = loginLogs.reduce(
              (acc, dev) => acc + (dev.loginHistory || []).filter((l) => !l.logoutTime).length,
              0
            );
            const uniqueIpsOnPage = new Set(
              loginLogs.flatMap((dev) => (dev.loginHistory || []).map((l) => l.ipAddress).filter(Boolean))
            ).size;

            const filteredLoginLogs = loginLogs.filter((dev) => {
              if (loginLogFilter === "active") {
                return (dev.loginHistory || []).some((l) => !l.logoutTime);
              }
              if (loginLogFilter === "online") {
                return !!dev.isOnline;
              }
              return true;
            });

            const allExpanded =
              filteredLoginLogs.length > 0 &&
              filteredLoginLogs.every((dev) => !!expandedUserLogs[dev.id]);

            const handleToggleExpandAll = () => {
              if (allExpanded) {
                setExpandedUserLogs({});
              } else {
                const next = {};
                filteredLoginLogs.forEach((dev) => {
                  next[dev.id] = true;
                });
                setExpandedUserLogs(next);
              }
            };

            const handleExportLoginLogsCsv = () => {
              const rows = [["Developer", "Email", "Status", "Login Time", "Logout Time", "IP Address", "User Agent"]];
              filteredLoginLogs.forEach((dev) => {
                const history = dev.loginHistory || [];
                if (history.length === 0) {
                  rows.push([dev.username || "", dev.email || "", dev.isOnline ? "Online" : "Offline", "No sessions", "", "", ""]);
                } else {
                  history.forEach((log) => {
                    rows.push([
                      dev.username || "",
                      dev.email || "",
                      !log.logoutTime ? "Active Session" : "Ended",
                      new Date(log.loginTime).toISOString(),
                      log.logoutTime ? new Date(log.logoutTime).toISOString() : "Active",
                      log.ipAddress || "N/A",
                      (log.userAgent || "").replace(/"/g, "'")
                    ]);
                  });
                }
              });
              const csv = rows.map((r) => r.map((v) => `"${String(v)}"`).join(",")).join("\n");
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = `codeexpo-login-history-p${loginLogPage}.csv`;
              link.click();
              URL.revokeObjectURL(url);
              addToast("Login history exported to CSV", "success");
            };

            return (
              <div className="tab-pane-login-layout animate-fade-in">
                {/* 4-Tile Auth Telemetry KPI Strip */}
                <div className="users-summary-grid">
                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${loginLogFilter === "all" ? "is-active" : ""}`}
                    onClick={() => setLoginLogFilter("all")}
                  >
                    <div className="users-kpi-top">
                      <Users size={15} style={{ color: "var(--accent)" }} />
                      <span>Tracked Accounts</span>
                    </div>
                    <div className="users-kpi-val">{totalAccountsLogged}</div>
                    <div className="users-kpi-sub">Page {loginLogPage} of {loginLogPagination.totalPages || 1}</div>
                  </button>

                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${loginLogFilter === "active" ? "is-active" : ""}`}
                    onClick={() => setLoginLogFilter((prev) => (prev === "active" ? "all" : "active"))}
                  >
                    <div className="users-kpi-top">
                      <Activity size={15} style={{ color: "#10b981" }} />
                      <span>Active Live Sessions</span>
                    </div>
                    <div className="users-kpi-val">{activeLiveSessions}</div>
                    <div className="users-kpi-sub">Open auth tokens on page</div>
                  </button>

                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${loginLogFilter === "online" ? "is-active" : ""}`}
                    onClick={() => setLoginLogFilter((prev) => (prev === "online" ? "all" : "online"))}
                  >
                    <div className="users-kpi-top">
                      <Clock size={15} style={{ color: "#38bdf8" }} />
                      <span>Sessions (This Page)</span>
                    </div>
                    <div className="users-kpi-val">{totalPageSessions}</div>
                    <div className="users-kpi-sub">Recorded login events</div>
                  </button>

                  <div className="users-kpi-card glass-panel" style={{ cursor: "default" }}>
                    <div className="users-kpi-top">
                      <Globe size={15} style={{ color: "#f59e0b" }} />
                      <span>Unique IP Endpoints</span>
                    </div>
                    <div className="users-kpi-val">{uniqueIpsOnPage}</div>
                    <div className="users-kpi-sub">Distinct origins on page</div>
                  </div>
                </div>

                {/* Enterprise Search & Action Toolbar */}
                <div className="users-toolbar-card glass-panel">
                  <div className="users-toolbar-search">
                    <Search size={14} className="search-icon" />
                    <input
                      type="search"
                      name="admin-login-logs-search"
                      autoComplete="off"
                      placeholder="Search auth logs by developer name or email..."
                      value={loginLogSearch}
                      onChange={(e) => {
                        setLoginLogSearch(e.target.value);
                        setLoginLogPage(1);
                      }}
                      className="table-search-input"
                    />
                    {loginLogSearch && (
                      <button
                        type="button"
                        className="users-search-clear-btn"
                        onClick={() => {
                          setLoginLogSearch("");
                          setLoginLogPage(1);
                        }}
                        title="Clear search"
                      >
                        <X size={13} />
                      </button>
                    )}
                    {loadingLoginLogs && <Loader className="spinner table-inline-loader" size={14} />}
                  </div>

                  <div className="users-toolbar-controls">
                    <div className="users-filter-pills">
                      {[
                        { id: "all", label: "All" },
                        { id: "active", label: "Active Sessions" },
                        { id: "online", label: "Online Users" }
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className={`users-filter-pill ${loginLogFilter === f.id ? "active" : ""}`}
                          onClick={() => setLoginLogFilter(f.id)}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="users-tool-btn"
                      onClick={handleToggleExpandAll}
                      disabled={filteredLoginLogs.length === 0}
                    >
                      <span>{allExpanded ? "Collapse All" : "Expand All"}</span>
                    </button>

                    <button
                      type="button"
                      className="users-tool-btn"
                      onClick={handleExportLoginLogsCsv}
                      disabled={filteredLoginLogs.length === 0}
                    >
                      <Download size={13} />
                      <span>Export CSV</span>
                    </button>

                    <button
                      type="button"
                      className="users-tool-btn"
                      onClick={fetchLoginLogs}
                      title="Refresh Login Logs"
                    >
                      <RefreshCw size={13} className={loadingLoginLogs ? "spinner" : ""} />
                    </button>
                  </div>
                </div>

                {/* Main Auth History Table */}
                <div className="tab-pane-table glass-panel">
                  <div className="table-wrapper-responsive">
                    <table className="admin-data-table">
                      <thead>
                        <tr>
                          <th>Developer</th>
                          <th>Email</th>
                          <th>Latest Login &amp; IP</th>
                          <th>Sessions</th>
                          <th style={{ textAlign: "right", paddingRight: "20px" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredLoginLogs.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="empty-table-row">
                              {loadingLoginLogs ? "Loading session history..." : "No authentication logs match your filter."}
                            </td>
                          </tr>
                        ) : (
                          filteredLoginLogs.map((developer) => {
                            const isExpanded = !!expandedUserLogs[developer.id];
                            const history = developer.loginHistory || [];
                            const latestLog = history[0];
                            const activeCount = history.filter((l) => !l.logoutTime).length;

                            return (
                              <Fragment key={developer.id}>
                                <tr
                                  className={`developer-log-row ${isExpanded ? "row-expanded" : ""}`}
                                  onClick={() => {
                                    setExpandedUserLogs((prev) => ({
                                      ...prev,
                                      [developer.id]: !prev[developer.id]
                                    }));
                                  }}
                                >
                                  <td className="user-details-cell">
                                    <div className="user-avatar-wrapper">
                                      {developer.avatar ? (
                                        <img src={developer.avatar} alt={developer.username} className="avatar-img" />
                                      ) : (
                                        <div className="avatar-placeholder">{(developer?.username || developer?.email || "U").substring(0, 2).toUpperCase()}</div>
                                      )}
                                    </div>
                                    <div className="login-dev-name-col">
                                      <span className="username-text">{developer.username}</span>
                                      <span className="login-dev-rank">{developer.title || "Developer"}</span>
                                    </div>
                                    {developer.isOnline && <span className="online-badge-dot" />}
                                  </td>
                                  <td>
                                    <div className="email-flex">
                                      <Mail size={12} className="muted-icon" />
                                      <span>{developer.email}</span>
                                    </div>
                                  </td>
                                  <td>
                                    {latestLog ? (
                                      <div className="login-latest-meta">
                                        <span className="login-latest-time">
                                          {new Date(latestLog.loginTime).toLocaleString()}
                                        </span>
                                        <button
                                          type="button"
                                          className="login-ip-chip"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            navigator.clipboard?.writeText(latestLog.ipAddress || "");
                                            addToast("IP address copied", "success");
                                          }}
                                          title="Copy Latest IP"
                                        >
                                          <Globe size={11} />
                                          <span>{latestLog.ipAddress || "N/A"}</span>
                                        </button>
                                      </div>
                                    ) : (
                                      <span style={{ color: "var(--admin-text-muted)", fontSize: "0.75rem" }}>No recorded login</span>
                                    )}
                                  </td>
                                  <td>
                                    <div className="login-session-badges">
                                      <span className="session-count-badge">
                                        {history.length} Sessions
                                      </span>
                                      {activeCount > 0 && (
                                        <span className="login-live-pill">
                                          {activeCount} Live
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="expand-action-cell">
                                    <div className="login-row-actions">
                                      <button
                                        type="button"
                                        className="btn-action btn-action-inspect"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleViewUserLogs(developer);
                                        }}
                                        title="Open Developer Inspector"
                                      >
                                        <Eye size={12} />
                                        <span>Inspect</span>
                                      </button>
                                      <button
                                        type="button"
                                        className="btn-expand-logs"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setExpandedUserLogs((prev) => ({
                                            ...prev,
                                            [developer.id]: !prev[developer.id]
                                          }));
                                        }}
                                      >
                                        {isExpanded ? "Hide Logs" : "View Logs"}
                                      </button>
                                    </div>
                                  </td>
                                </tr>

                                {isExpanded && (
                                  <tr className="expanded-logs-subrow">
                                    <td colSpan="5">
                                      <div className="nested-logs-container animate-fade-in">
                                        <div className="nested-logs-header">
                                          <span>
                                            Auth Timeline for <strong>@{developer.username}</strong> ({history.length} entries)
                                          </span>
                                          {activeCount > 0 && (
                                            <span className="login-live-pill">{activeCount} Active Session</span>
                                          )}
                                        </div>
                                        <table className="admin-data-table nested-table">
                                          <thead>
                                            <tr>
                                              <th>Login Date/Time</th>
                                              <th>Logout Date/Time</th>
                                              <th>Duration</th>
                                              <th>IP Address</th>
                                              <th>Client Info</th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {history.length === 0 ? (
                                              <tr>
                                                <td colSpan="5" className="empty-nested-row">No history entries found.</td>
                                              </tr>
                                            ) : (
                                              history.map((log) => {
                                                let durationStr = "Running...";
                                                if (log.logoutTime) {
                                                  const durationMs = new Date(log.logoutTime) - new Date(log.loginTime);
                                                  if (durationMs > 0) {
                                                    const secs = Math.floor(durationMs / 1000);
                                                    const mins = Math.floor(secs / 60);
                                                    const hours = Math.floor(mins / 60);

                                                    if (hours > 0) durationStr = `${hours}h ${mins % 60}m`;
                                                    else if (mins > 0) durationStr = `${mins}m ${secs % 60}s`;
                                                    else durationStr = `${secs}s`;
                                                  } else {
                                                    durationStr = "0s";
                                                  }
                                                }

                                                let deviceStr = "Unknown Browser";
                                                const ua = log.userAgent;
                                                if (ua) {
                                                  if (ua.includes("Chrome") && !ua.includes("Edg")) deviceStr = "Google Chrome";
                                                  else if (ua.includes("Safari") && !ua.includes("Chrome")) deviceStr = "Safari";
                                                  else if (ua.includes("Firefox")) deviceStr = "Mozilla Firefox";
                                                  else if (ua.includes("Edg")) deviceStr = "Microsoft Edge";
                                                  else if (ua.includes("Postman")) deviceStr = "Postman Runtime";
                                                  else deviceStr = ua.split(" ")[0] || "Browser Client";

                                                  if (ua.includes("Windows")) deviceStr += " (Windows)";
                                                  else if (ua.includes("Macintosh")) deviceStr += " (macOS)";
                                                  else if (ua.includes("Linux")) deviceStr += " (Linux)";
                                                  else if (ua.includes("Android")) deviceStr += " (Android)";
                                                  else if (ua.includes("iPhone")) deviceStr += " (iPhone)";
                                                }

                                                return (
                                                  <tr key={log.id}>
                                                    <td>
                                                      <div className="date-flex">
                                                        <Calendar size={12} className="muted-icon" />
                                                        <span>{new Date(log.loginTime).toLocaleString()}</span>
                                                      </div>
                                                    </td>
                                                    <td>
                                                      {log.logoutTime ? (
                                                        <div className="date-flex">
                                                          <Calendar size={12} className="muted-icon" />
                                                          <span>{new Date(log.logoutTime).toLocaleString()}</span>
                                                        </div>
                                                      ) : (
                                                        <span className="status-badge-dot online">
                                                          <span className="dot"></span>
                                                          <span className="label">Active Session</span>
                                                        </span>
                                                      )}
                                                    </td>
                                                    <td className={`monospaced-text ${!log.logoutTime ? "active-session-duration" : ""}`}>
                                                      {durationStr}
                                                    </td>
                                                    <td>
                                                      <button
                                                        type="button"
                                                        className="login-ip-chip"
                                                        onClick={() => {
                                                          navigator.clipboard?.writeText(log.ipAddress || "");
                                                          addToast("IP address copied", "success");
                                                        }}
                                                        title="Copy IP Address"
                                                      >
                                                        <span>{log.ipAddress || "N/A"}</span>
                                                      </button>
                                                    </td>
                                                    <td className="client-info-cell" title={ua}>
                                                      {deviceStr}
                                                    </td>
                                                  </tr>
                                                );
                                              })
                                            )}
                                          </tbody>
                                        </table>
                                      </div>
                                    </td>
                                  </tr>
                                )}
                              </Fragment>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* PAGINATION */}
                  {loginLogPagination.totalPages > 1 && (
                    <div className="table-pagination-row" style={{ marginTop: "24px" }}>
                      <button
                        disabled={loginLogPage <= 1}
                        onClick={() => setLoginLogPage((prev) => Math.max(1, prev - 1))}
                        className="btn-page-nav"
                      >
                        <ChevronLeft size={14} />
                        <span>Previous</span>
                      </button>
                      <span className="page-indicator">
                        Page <strong>{loginLogPage}</strong> of <strong>{loginLogPagination.totalPages}</strong> ({loginLogPagination.totalLogs} logs)
                      </span>
                      <button
                        disabled={loginLogPage >= loginLogPagination.totalPages}
                        onClick={() => setLoginLogPage((prev) => Math.min(loginLogPagination.totalPages, prev + 1))}
                        className="btn-page-nav"
                      >
                        <span>Next</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* TAB 3: ROOM MODERATION */}
          {activeTab === "rooms" && (() => {
            const totalRoomsCount = roomPagination.totalRooms || rooms.length;
            const publicCount = rooms.filter((r) => !r.isPrivate).length;
            const privateCount = rooms.filter((r) => r.isPrivate).length;
            const totalMembersPage = rooms.reduce((acc, r) => acc + (r.participantsCount || 0), 0);
            const availableLanguages = Array.from(
              new Set(rooms.map((r) => (r.language || "javascript").toLowerCase()))
            ).sort();

            const filteredRooms = rooms
              .filter((r) => {
                if (roomPrivacyFilter === "public" && r.isPrivate) return false;
                if (roomPrivacyFilter === "private" && !r.isPrivate) return false;
                if (
                  roomLangFilter !== "all" &&
                  (r.language || "javascript").toLowerCase() !== roomLangFilter
                ) {
                  return false;
                }
                return true;
              })
              .sort((a, b) => {
                if (roomSortBy === "members") {
                  return (b.participantsCount || 0) - (a.participantsCount || 0);
                }
                if (roomSortBy === "title") {
                  return (a.title || "").localeCompare(b.title || "");
                }
                return new Date(b.lastActivity || b.createdAt) - new Date(a.lastActivity || a.createdAt);
              });

            const handleExportRoomsCsv = () => {
              const rows = [["Title", "Room ID", "Language", "Privacy", "Creator", "Members", "Likes", "Last Activity"]];
              filteredRooms.forEach((r) => {
                rows.push([
                  r.title || "",
                  r.roomId || "",
                  r.language || "",
                  r.isPrivate ? "Private" : "Public",
                  r.createdBy?.username || "Deleted User",
                  r.participantsCount || 0,
                  r.likesCount || 0,
                  new Date(r.lastActivity || r.createdAt).toISOString()
                ]);
              });
              const csv = rows.map((row) => row.map((v) => `"${String(row ? v : "").replace(/"/g, "'")}"`).join(",")).join("\n");
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = `codeexpo-rooms-p${roomPage}.csv`;
              link.click();
              URL.revokeObjectURL(url);
              addToast("Rooms list exported to CSV", "success");
            };

            return (
              <div className="tab-pane-rooms-layout animate-fade-in">
                {/* 4-Tile Room Telemetry KPI Strip */}
                <div className="users-summary-grid">
                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${roomPrivacyFilter === "all" ? "is-active" : ""}`}
                    onClick={() => setRoomPrivacyFilter("all")}
                  >
                    <div className="users-kpi-top">
                      <FolderCode size={15} style={{ color: "var(--accent)" }} />
                      <span>Total Workspaces</span>
                    </div>
                    <div className="users-kpi-val">{totalRoomsCount}</div>
                    <div className="users-kpi-sub">Page {roomPage} of {roomPagination.totalPages || 1}</div>
                  </button>

                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${roomPrivacyFilter === "public" ? "is-active" : ""}`}
                    onClick={() => setRoomPrivacyFilter((prev) => (prev === "public" ? "all" : "public"))}
                  >
                    <div className="users-kpi-top">
                      <Globe size={15} style={{ color: "#10b981" }} />
                      <span>Public Rooms</span>
                    </div>
                    <div className="users-kpi-val">{publicCount}</div>
                    <div className="users-kpi-sub">Open discovery on page</div>
                  </button>

                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${roomPrivacyFilter === "private" ? "is-active" : ""}`}
                    onClick={() => setRoomPrivacyFilter((prev) => (prev === "private" ? "all" : "private"))}
                  >
                    <div className="users-kpi-top">
                      <Lock size={15} style={{ color: "#f59e0b" }} />
                      <span>Private Rooms</span>
                    </div>
                    <div className="users-kpi-val">{privateCount}</div>
                    <div className="users-kpi-sub">Restricted access on page</div>
                  </button>

                  <div className="users-kpi-card glass-panel" style={{ cursor: "default" }}>
                    <div className="users-kpi-top">
                      <Users size={15} style={{ color: "#38bdf8" }} />
                      <span>Active Members</span>
                    </div>
                    <div className="users-kpi-val">{totalMembersPage}</div>
                    <div className="users-kpi-sub">Connected across page</div>
                  </div>
                </div>

                {/* Enterprise Search & Control Toolbar */}
                <div className="users-toolbar-card glass-panel">
                  <div className="users-toolbar-search">
                    <Search size={14} className="search-icon" />
                    <input
                      type="search"
                      name="admin-rooms-search"
                      autoComplete="off"
                      placeholder="Search rooms by title, ID, or language environment..."
                      value={roomSearch}
                      onChange={(e) => {
                        setRoomSearch(e.target.value);
                        setRoomPage(1);
                      }}
                      className="table-search-input"
                    />
                    {roomSearch && (
                      <button
                        type="button"
                        className="users-search-clear-btn"
                        onClick={() => {
                          setRoomSearch("");
                          setRoomPage(1);
                        }}
                        title="Clear search"
                      >
                        <X size={13} />
                      </button>
                    )}
                    {loadingRooms && <Loader className="spinner table-inline-loader" size={14} />}
                  </div>

                  <div className="users-toolbar-controls">
                    <div className="users-filter-pills">
                      {[
                        { id: "all", label: "All" },
                        { id: "public", label: "Public" },
                        { id: "private", label: "Private" }
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className={`users-filter-pill ${roomPrivacyFilter === f.id ? "active" : ""}`}
                          onClick={() => setRoomPrivacyFilter(f.id)}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <select
                      value={roomLangFilter}
                      onChange={(e) => setRoomLangFilter(e.target.value)}
                      className="users-sort-select"
                    >
                      <option value="all">All Languages</option>
                      {availableLanguages.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang.toUpperCase()}
                        </option>
                      ))}
                    </select>

                    <select
                      value={roomSortBy}
                      onChange={(e) => setRoomSortBy(e.target.value)}
                      className="users-sort-select"
                    >
                      <option value="newest">Sort: Recent</option>
                      <option value="members">Sort: Most Members</option>
                      <option value="title">Sort: Title A-Z</option>
                    </select>

                    <button
                      type="button"
                      className="users-tool-btn"
                      onClick={handleExportRoomsCsv}
                      disabled={filteredRooms.length === 0}
                    >
                      <Download size={13} />
                      <span>Export CSV</span>
                    </button>

                    <button
                      type="button"
                      className="users-tool-btn"
                      onClick={fetchRooms}
                      title="Refresh Rooms"
                    >
                      <RefreshCw size={13} className={loadingRooms ? "spinner" : ""} />
                    </button>
                  </div>
                </div>

                {/* Room Table */}
                <div className="tab-pane-table glass-panel">
                  <div className="table-wrapper-responsive">
                    <table className="admin-data-table">
                      <thead>
                        <tr>
                          <th>Room &amp; ID</th>
                          <th>Environment</th>
                          <th>Privacy</th>
                          <th>Creator</th>
                          <th>Members</th>
                          <th>Last Activity</th>
                          <th className="actions-header">Moderate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRooms.length === 0 ? (
                          <tr>
                            <td colSpan="7" className="empty-table-row">
                              {loadingRooms ? "Loading rooms..." : "No collaboration rooms match your filters."}
                            </td>
                          </tr>
                        ) : (
                          filteredRooms.map((r) => (
                            <tr key={r.id}>
                              <td className="room-title-cell">
                                <div className="room-title-row">
                                  <span className="room-title-text">{r.title}</span>
                                  <button
                                    type="button"
                                    className="login-ip-chip"
                                    onClick={() => {
                                      navigator.clipboard?.writeText(r.roomId || "");
                                      addToast("Room ID copied", "success");
                                    }}
                                    title="Copy Room ID"
                                  >
                                    #{r.roomId}
                                  </button>
                                </div>
                                {r.description && (
                                  <span className="room-desc-subtext" title={r.description}>
                                    {r.description}
                                  </span>
                                )}
                              </td>
                              <td>
                                <span className={`lang-pill ${(r.language || "javascript").toLowerCase()}`}>
                                  {(r.language || "javascript").toUpperCase()}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className={`privacy-badge room-privacy-toggle ${r.isPrivate ? "private" : "public"}`}
                                  onClick={() => handleQuickToggleRoomPrivacy(r)}
                                  title="Click to toggle Public / Private"
                                >
                                  {r.isPrivate ? <Lock size={11} /> : <Globe size={11} />}
                                  <span>{r.isPrivate ? "Private" : "Public"}</span>
                                </button>
                              </td>
                              <td>
                                <span className="creator-name">{r.createdBy?.username || "Deleted User"}</span>
                              </td>
                              <td className="monospaced-text">
                                {r.participantsCount || 0} connected
                              </td>
                              <td>{new Date(r.lastActivity || r.createdAt).toLocaleString()}</td>
                              <td className="actions-cell">
                                <button
                                  type="button"
                                  onClick={() => handleOpenRoomEditor(r)}
                                  className="btn-action btn-action-inspect"
                                  title="Inspect members & edit room settings"
                                >
                                  <Edit size={12} />
                                  <span>Manage</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteRoomClick(r.id, r.title)}
                                  className="btn-action-delete"
                                  title="Teardown collaboration room resources"
                                >
                                  <Trash2 size={13} />
                                  <span>Teardown</span>
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* PAGINATION */}
                  {roomPagination.totalPages > 1 && (
                    <div className="table-pagination-row">
                      <button
                        disabled={roomPage <= 1}
                        onClick={() => setRoomPage((prev) => Math.max(1, prev - 1))}
                        className="btn-page-nav"
                      >
                        <ChevronLeft size={14} />
                        <span>Previous</span>
                      </button>
                      <span className="page-indicator">
                        Page <strong>{roomPage}</strong> of <strong>{roomPagination.totalPages}</strong> ({roomPagination.totalRooms} rooms)
                      </span>
                      <button
                        disabled={roomPage >= roomPagination.totalPages}
                        onClick={() => setRoomPage((prev) => Math.min(roomPagination.totalPages, prev + 1))}
                        className="btn-page-nav"
                      >
                        <span>Next</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* TAB 4: CHAT MODERATION TIMELINE */}
          {activeTab === "chat" && (() => {
            const groupedRooms = {};
            messages.forEach(m => {
              if (!groupedRooms[m.roomId]) {
                groupedRooms[m.roomId] = {
                  roomId: m.roomId,
                  roomTitle: m.roomTitle,
                  messages: []
                };
              }
              groupedRooms[m.roomId].messages.push(m);
            });
            const groupedRoomsArray = Object.values(groupedRooms);

            return (
              <div className="tab-pane-chat-moderation animate-fade-in">
                <div className="table-search-row">
                  <div className="search-input-wrapper">
                    <Search size={14} className="search-icon" />
                    <input
                      type="text"
                      placeholder="Search chat message contents..."
                      value={messageSearch}
                      onChange={(e) => {
                        setMessageSearch(e.target.value);
                        setMessagePage(1);
                      }}
                      className="table-search-input"
                    />
                  </div>
                  {loadingMessages && <Loader className="spinner table-inline-loader" size={14} />}
                </div>

                <div className="chat-cabinets-grid">
                  {groupedRoomsArray.length === 0 ? (
                    <div className="empty-cabinets-state glass-panel">
                      {loadingMessages ? "Fetching chat logs..." : "No recent chat messages found."}
                    </div>
                  ) : (
                    groupedRoomsArray.map((room) => {
                      const isExpanded = !!expandedRooms[room.roomId] || !!messageSearch;
                      return (
                        <div key={room.roomId} className={`room-chat-cabinet glass-panel ${isExpanded ? "expanded" : ""}`}>
                          <div className="cabinet-header">
                            <div className="cabinet-room-info">
                              <span className="room-title-label">{room.roomTitle}</span>
                              <span className="room-id-subtext">{room.roomId}</span>
                            </div>
                            <div className="cabinet-actions">
                              <span className="message-count-indicator">
                                {room.messages.length} {room.messages.length === 1 ? "Message" : "Messages"}
                              </span>
                              <button
                                onClick={() => {
                                  setExpandedRooms(prev => ({
                                    ...prev,
                                    [room.roomId]: !prev[room.roomId]
                                  }));
                                }}
                                className="btn-toggle-cabinet"
                              >
                                {isExpanded ? "Hide Chats" : "View Chats"}
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="cabinet-content-wrapper animate-slide-down">
                              <div className="cabinet-messages-list">
                                {room.messages.map((m) => (
                                  <div key={m.id} className="cabinet-message-row animate-fade-in">
                                    <div className="message-bubble-header">
                                      <div className="sender-avatar-meta">
                                        {m.sender?.avatar ? (
                                          <img src={m.sender.avatar} alt={m.sender?.username} className="message-sender-avatar" />
                                        ) : (
                                          <div className="message-sender-placeholder">
                                            {(m.sender?.username || "U").substring(0, 2).toUpperCase()}
                                          </div>
                                        )}
                                        <span className="message-sender-name">{m.sender?.username || "System/Deleted"}</span>
                                      </div>
                                      <span className="message-time">
                                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                      </span>
                                    </div>
                                    <div className="message-bubble-body">
                                      <p className="message-text-content">"{m.content}"</p>
                                      <button
                                        onClick={() => handleDeleteMessageClick(m.id, m.sender?.username || "Someone")}
                                        className="btn-message-moderate"
                                        title="Delete and moderate chat message"
                                      >
                                        <Trash2 size={12} />
                                        <span>Moderate</span>
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* PAGINATION */}
                {messagePagination.totalPages > 1 && (
                  <div className="table-pagination-row">
                    <button
                      disabled={messagePage <= 1}
                      onClick={() => setMessagePage((prev) => Math.max(1, prev - 1))}
                      className="btn-page-nav"
                    >
                      <ChevronLeft size={14} />
                      <span>Previous</span>
                    </button>
                    <span className="page-indicator">
                      Page <strong>{messagePage}</strong> of <strong>{messagePagination.totalPages}</strong> ({messagePagination.totalMessages} messages)
                    </span>
                    <button
                      disabled={messagePage >= messagePagination.totalPages}
                      onClick={() => setMessagePage((prev) => Math.min(messagePagination.totalPages, prev + 1))}
                      className="btn-page-nav"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 5: FEEDBACK REVIEWS */}
          {activeTab === "ratings" && (
            <div className="tab-pane-reviews animate-fade-in">
              {loadingRatings ? (
                <div className="reviews-loader">
                  <Loader className="spinner" size={24} />
                  <span>Loading feedback timeline...</span>
                </div>
              ) : ratings.length === 0 ? (
                <div className="reviews-empty glass-panel">
                  <Star size={30} color="var(--border)" />
                  <p>No user reviews or comments submitted yet.</p>
                </div>
              ) : (
                <div className="reviews-timeline-grid">
                  {ratings.map((r) => (
                    <div key={r.id} className="review-timeline-card glass-panel">
                      <div className="card-top-row">
                        <div className="user-info-box">
                          <div className="user-avatar">
                            {r.user?.avatar ? (
                              <img src={r.user.avatar} alt={r.user.username} className="avatar-img" />
                            ) : (
                              <div className="avatar-placeholder">
                                {(r.user?.username || "U").substring(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div className="user-labels">
                            <span className="username">{r.user?.username || "Deleted User"}</span>
                            <span className="email">{r.user?.email || ""}</span>
                          </div>
                        </div>

                        <div className="delete-btn-box">
                          <button
                            onClick={() => handleDeleteRatingClick(r.id, r.user?.username || "Someone")}
                            className="btn-review-delete"
                            title="Delete review feedback"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      <div className="rating-metrics-row">
                        {renderStars(r.rating)}
                        <span className="score-num">{r.rating}.0 / 5</span>
                      </div>

                      <div className="review-comment-body">
                        {r.comment ? (
                          <p className="comment-text">"{r.comment}"</p>
                        ) : (
                          <p className="comment-text empty-comment">No written feedback comment provided.</p>
                        )}
                      </div>

                      <div className="review-date-footer">
                        <span>Submitted on {new Date(r.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4.5: NETWORK FEED MODERATION */}
          {activeTab === "feed" && (() => {
            const allLoadedPosts = feedUsers.flatMap((dev) =>
              (dev.posts || []).map((p) => ({ ...p, _creator: dev }))
            );
            const allLoadedStories = feedUsers.flatMap((dev) =>
              (dev.stories || []).map((s) => ({ ...s, _creator: dev }))
            );

            const matchPostFilter = (post) => {
              if (feedContentFilter === "active") return (post.status || "active") === "active";
              if (feedContentFilter === "hidden") return post.status === "hidden";
              if (feedContentFilter === "flagged") return post.status === "flagged" || (post.reportsCount || 0) > 0;
              if (feedContentFilter === "featured") return !!post.isFeatured || !!post.isPinned;
              return true;
            };

            const matchStoryFilter = (story) => {
              if (feedContentFilter === "active") return (story.status || "active") === "active";
              if (feedContentFilter === "hidden") return story.status === "hidden";
              if (feedContentFilter === "flagged") return story.status === "flagged";
              if (feedContentFilter === "featured") return !!story.isFeatured;
              return true;
            };

            const filteredGalleryPosts = allLoadedPosts.filter(matchPostFilter);
            const filteredGalleryStories = allLoadedStories.filter(matchStoryFilter);
            const filteredFeedUsers = feedUsers.filter((dev) => {
              if (feedContentFilter === "all") return true;
              return (dev.posts || []).some(matchPostFilter) || (dev.stories || []).some(matchStoryFilter);
            });

            const allCreatorsExpanded =
              filteredFeedUsers.length > 0 &&
              filteredFeedUsers.every((d) => !!expandedUserFeed[d.id]);

            const handleToggleExpandAllFeed = () => {
              if (allCreatorsExpanded) {
                setExpandedUserFeed({});
              } else {
                const next = {};
                filteredFeedUsers.forEach((d) => {
                  next[d.id] = true;
                });
                setExpandedUserFeed(next);
              }
            };

            const handleExportFeedCsv = () => {
              const rows = [["Creator", "Email", "Type", "Status", "Views", "Likes", "Comments", "Pinned", "Featured", "Created At", "Content"]];
              allLoadedPosts.filter(matchPostFilter).forEach((p) => {
                rows.push([
                  p._creator?.username || "",
                  p._creator?.email || "",
                  p.video ? "video" : p.images?.length ? "image" : "text",
                  p.status || "active",
                  p.viewsCount || 0,
                  p.likesCount || 0,
                  p.comments?.length || 0,
                  p.isPinned ? "Yes" : "No",
                  p.isFeatured ? "Yes" : "No",
                  new Date(p.createdAt).toISOString(),
                  (p.text || "").replace(/"/g, "'").slice(0, 120)
                ]);
              });
              const csv = rows.map((r) => r.map((v) => `"${String(v)}"`).join(",")).join("\n");
              const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = `codeexpo-network-feed-p${feedPage}.csv`;
              link.click();
              URL.revokeObjectURL(url);
              addToast("Network feed exported to CSV", "success");
            };

            const renderInstaPostCard = (post, developer) => {
              const postId = post.id || post._id;
              const postType = post.video ? "video" : post.images && post.images.length > 0 ? "image" : "text";
              return (
                <div key={postId} className={`admin-post-card-premium insta-mod-card glass-panel ${post.status || "active"}`}>
                  {/* Post Header */}
                  <div className="post-header-row">
                    <div className="post-author-info">
                      {developer.avatar ? (
                        <img src={developer.avatar} alt={developer.username} className="author-avatar" />
                      ) : (
                        <div className="author-avatar-placeholder">
                          {(developer?.username || developer?.email || "U").substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="author-meta">
                        <span className="author-name">{developer.username}</span>
                        <span className="post-date">{new Date(post.createdAt).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="post-badges">
                      {post.isPinned && <span className="badge badge-pinned"><Pin size={10} fill="#818cf8" /> Pinned</span>}
                      {post.isFeatured && <span className="badge badge-featured"><Sparkles size={10} fill="#c084fc" /> Featured</span>}
                      <span className="badge badge-type">{postType.toUpperCase()}</span>
                      <span className={`badge badge-status ${post.status || "active"}`}>{(post.status || "active").toUpperCase()}</span>
                    </div>
                  </div>

                  {/* Media */}
                  {(post.image || (post.images && post.images.length > 0) || post.video) && (
                    <div className="insta-mod-media-box">
                      {post.video ? (
                        <video src={post.video} controls className="insta-mod-media" muted />
                      ) : (
                        <img src={post.image || post.images[0]} alt="Post media" className="insta-mod-media" />
                      )}
                    </div>
                  )}

                  {/* Body */}
                  <div className="post-body-row">
                    {editingPostId === postId ? (
                      <div className="edit-post-inline">
                        <textarea
                          value={editingPostText}
                          onChange={(e) => setEditingPostText(e.target.value)}
                          className="edit-textarea"
                        />
                        <div className="edit-actions">
                          <button type="button" onClick={() => handleSaveEditedText(postId, editingPostText, post.status)} className="btn-save">Save</button>
                          <button type="button" onClick={() => setEditingPostId(null)} className="btn-cancel">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <div className="post-text-snippet">
                        {renderPostContent(post.text, addToast)}
                      </div>
                    )}
                    {post.techStack && post.techStack.length > 0 && (
                      <div className="post-tags">
                        {post.techStack.map((tech, idx) => (
                          <span key={idx} className="tech-tag">{tech}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="post-footer-row">
                    <div className="post-metrics">
                      <span className="metric-item" title="Views"><Eye size={12} /> {post.viewsCount || 0}</span>
                      <span className="metric-item" title="Likes"><Heart size={12} /> {post.likesCount || 0}</span>
                      <span className="metric-item" title="Comments"><MessageSquare size={12} /> {post.comments?.length || 0}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedPostReports({ post, developer })}
                        className={`post-report-pill ${(post.reportsCount || 0) > 0 ? "has-reports" : ""}`}
                        title="View user reports for this post"
                      >
                        <AlertTriangle size={11} />
                        <span>{post.reportsCount || 0} {(post.reportsCount || 0) === 1 ? "Report" : "Reports"}</span>
                      </button>
                    </div>
                    <div className="post-actions-group">
                      <button type="button" onClick={() => window.open(`/post/${postId}`, "_blank")} className="btn-post-action" title="Open Post"><Eye size={12} /></button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingPostId === postId) {
                            setEditingPostId(null);
                          } else {
                            setEditingPostId(postId);
                            setEditingPostText(post.text);
                          }
                        }}
                        className={`btn-post-action ${editingPostId === postId ? "is-active-edit" : ""}`}
                        title="Edit Text"
                      >
                        <Edit size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(postId, post.status === "hidden" ? "active" : "hidden")}
                        className={`btn-post-action ${post.status === "hidden" ? "is-active-hidden" : ""}`}
                        title={post.status === "hidden" ? "Hidden (Click to Unhide)" : "Hide Post"}
                      >
                        <EyeOff size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTogglePin(post)}
                        className={`btn-post-action ${post.isPinned ? "is-active-pinned" : ""}`}
                        title={post.isPinned ? "Pinned (Click to Unpin)" : "Pin Post"}
                      >
                        <Pin size={12} fill={post.isPinned ? "currentColor" : "none"} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFeature(post)}
                        className={`btn-post-action ${post.isFeatured ? "is-active-featured" : ""}`}
                        title={post.isFeatured ? "Featured (Click to Unfeature)" : "Feature Post"}
                      >
                        <Sparkles size={12} fill={post.isFeatured ? "currentColor" : "none"} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyPostLink(postId)}
                        className={`btn-post-action ${copiedPostLinkId === postId ? "is-active-copied" : ""}`}
                        title={copiedPostLinkId === postId ? "Link Copied!" : "Copy Link"}
                      >
                        <Link size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedPostAnalytics(post)}
                        className={`btn-post-action ${selectedPostAnalytics && (selectedPostAnalytics.id || selectedPostAnalytics._id) === postId ? "is-active-analytics" : ""}`}
                        title="Engagement Analytics"
                      >
                        <BarChart2 size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedPostReports({ post, developer })}
                        className={`btn-post-action ${(post.reportsCount || 0) > 0 ? "is-active-reported" : ""}`}
                        title={`View Reports (${post.reportsCount || 0})`}
                      >
                        <AlertTriangle size={12} />
                      </button>
                      <button type="button" onClick={() => handleDeletePostClick(postId, developer.username)} className="btn-post-action btn-delete" title="Delete Post"><Trash2 size={12} /></button>
                    </div>
                  </div>
                </div>
              );
            };

            const renderInstaStoryCard = (story, developer) => {
              const storyType = story.mediaUrl && (story.mediaUrl.match(/\.(mp4|mov|avi|webm)/i) || story.mediaUrl.includes("video")) ? "video" : story.mediaUrl ? "image" : "text";
              const expiryDate = new Date(new Date(story.createdAt).getTime() + 24 * 60 * 60 * 1000);
              const hoursRemaining = Math.max(0, Math.round((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60)));

              return (
                <div key={story.id} className={`admin-story-card-premium insta-story-card glass-panel ${story.status || "active"}`}>
                  <div className="story-card-header">
                    <div className="story-author-info">
                      {developer.avatar ? (
                        <img src={developer.avatar} alt={developer.username} className="story-avatar" />
                      ) : (
                        <div className="story-avatar-placeholder">
                          {(developer?.username || developer?.email || "U").substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="story-author-meta">
                        <span className="story-author-name">{developer.username}</span>
                        <span className="story-expiry-time">Expires in {hoursRemaining}h</span>
                      </div>
                    </div>
                    <div className="story-badges">
                      {story.isFeatured && <span className="badge badge-featured"><Sparkles size={8} fill="#c084fc" /> Featured</span>}
                      <span className="badge badge-type">{storyType.toUpperCase()}</span>
                      <span className={`badge badge-status ${story.status || "active"}`}>{(story.status || "active").toUpperCase()}</span>
                    </div>
                  </div>
                  <div className="story-card-body">
                    {story.text && <p className="story-text-preview">{story.text}</p>}
                    {story.mediaUrl && (
                      <div className="story-media-frame">
                        {storyType === "video" ? (
                          <video src={story.mediaUrl} controls className="story-media-thumb" />
                        ) : (
                          <img src={story.mediaUrl} alt="Story Media" className="story-media-thumb" />
                        )}
                      </div>
                    )}
                  </div>
                  <div className="story-card-footer">
                    <div className="story-metrics">
                      <span className="metric-item"><Eye size={10} /> {story.viewsCount || 0}</span>
                      <span className="metric-item"><Heart size={10} /> {story.likesCount || 0}</span>
                    </div>
                    <div className="story-actions">
                      <button
                        type="button"
                        onClick={() => handleToggleStoryHide(story.id, story.status)}
                        className={`btn-story-action ${story.status === "hidden" ? "is-active-hidden" : ""}`}
                        title={story.status === "hidden" ? "Hidden (Click to Unhide)" : "Hide Story"}
                      >
                        <EyeOff size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStoryFeature(story.id, story.isFeatured)}
                        className={`btn-story-action ${story.isFeatured ? "is-active-featured" : ""}`}
                        title={story.isFeatured ? "Featured (Click to Unfeature)" : "Feature Story"}
                      >
                        <Sparkles size={12} fill={story.isFeatured ? "currentColor" : "none"} />
                      </button>
                      <button type="button" onClick={() => handleDeleteStoryClick(story.id, developer.username)} className="btn-story-action btn-delete" title="Delete"><Trash2 size={12} /></button>
                    </div>
                  </div>
                </div>
              );
            };

            return (
              <div className="tab-pane-feed-moderation animate-fade-in">
                {/* 4-TILE ENTERPRISE FEED TELEMETRY KPI STRIP */}
                <div className="users-summary-grid">
                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${feedViewMode === "posts" && feedContentFilter === "all" ? "is-active" : ""}`}
                    onClick={() => { setFeedViewMode("posts"); setFeedContentFilter("all"); }}
                  >
                    <div className="users-kpi-top">
                      <FileText size={15} style={{ color: "var(--accent)" }} />
                      <span>Total Posts</span>
                    </div>
                    <div className="users-kpi-val">{feedStats.totalPosts}</div>
                    <div className="users-kpi-sub">{feedStats.pinnedPosts || 0} pinned · {feedStats.featuredPosts || 0} featured</div>
                  </button>

                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${feedViewMode === "stories" && feedContentFilter === "all" ? "is-active" : ""}`}
                    onClick={() => { setFeedViewMode("stories"); setFeedContentFilter("all"); }}
                  >
                    <div className="users-kpi-top">
                      <Sparkles size={15} style={{ color: "#38bdf8" }} />
                      <span>Total Stories</span>
                    </div>
                    <div className="users-kpi-val">{feedStats.totalStories || 0}</div>
                    <div className="users-kpi-sub">{feedStats.hiddenStories || 0} hidden stories</div>
                  </button>

                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${feedContentFilter === "hidden" ? "is-active" : ""}`}
                    onClick={() => { setFeedViewMode("posts"); setFeedContentFilter((prev) => (prev === "hidden" ? "all" : "hidden")); }}
                  >
                    <div className="users-kpi-top">
                      <EyeOff size={15} style={{ color: "#f59e0b" }} />
                      <span>Hidden Content</span>
                    </div>
                    <div className="users-kpi-val">{(feedStats.hiddenPosts || 0) + (feedStats.hiddenStories || 0)}</div>
                    <div className="users-kpi-sub">{feedStats.hiddenPosts || 0} posts · {feedStats.hiddenStories || 0} stories</div>
                  </button>

                  <button
                    type="button"
                    className={`users-kpi-card glass-panel ${feedContentFilter === "flagged" ? "is-active" : ""}`}
                    onClick={() => { setFeedViewMode("posts"); setFeedContentFilter((prev) => (prev === "flagged" ? "all" : "flagged")); }}
                  >
                    <div className="users-kpi-top">
                      <AlertTriangle size={15} style={{ color: "#ef4444" }} />
                      <span>Flagged &amp; Reports</span>
                    </div>
                    <div className="users-kpi-val">{(feedStats.reportedPostsCount || 0) + (feedStats.flaggedPosts || 0)}</div>
                    <div className="users-kpi-sub">{feedStats.reportedPostsCount || 0} user reports · {feedStats.flaggedPosts || 0} flagged</div>
                  </button>
                </div>

                {/* ENTERPRISE INSTAGRAM MODERATION TOOLBAR */}
                <div className="users-toolbar-card glass-panel">
                  <div className="users-toolbar-search">
                    <Search size={14} className="search-icon" />
                    <input
                      type="search"
                      name="admin-feed-search"
                      autoComplete="off"
                      placeholder="Search creators by username or email..."
                      value={feedSearch}
                      onChange={(e) => {
                        setFeedSearch(e.target.value);
                        setFeedPage(1);
                      }}
                      className="table-search-input"
                    />
                    {feedSearch && (
                      <button
                        type="button"
                        className="users-search-clear-btn"
                        onClick={() => {
                          setFeedSearch("");
                          setFeedPage(1);
                        }}
                        title="Clear search"
                      >
                        <X size={13} />
                      </button>
                    )}
                    {loadingPosts && <Loader className="spinner table-inline-loader" size={14} />}
                  </div>

                  <div className="users-toolbar-controls">
                    <div className="users-filter-pills">
                      {[
                        { id: "creators", label: "Creators" },
                        { id: "posts", label: `Posts (${allLoadedPosts.length})` },
                        { id: "stories", label: `Stories (${allLoadedStories.length})` }
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          className={`users-filter-pill ${feedViewMode === mode.id ? "active" : ""}`}
                          onClick={() => setFeedViewMode(mode.id)}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    <div className="users-filter-pills">
                      {[
                        { id: "all", label: "All" },
                        { id: "active", label: "Active" },
                        { id: "hidden", label: "Hidden" },
                        { id: "flagged", label: "Flagged" },
                        { id: "featured", label: "Featured" }
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className={`users-filter-pill ${feedContentFilter === f.id ? "active" : ""}`}
                          onClick={() => setFeedContentFilter(f.id)}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {feedViewMode === "creators" && (
                      <button
                        type="button"
                        className="users-tool-btn"
                        onClick={handleToggleExpandAllFeed}
                        disabled={filteredFeedUsers.length === 0}
                      >
                        <span>{allCreatorsExpanded ? "Collapse All" : "Expand All"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      className="users-tool-btn"
                      onClick={handleExportFeedCsv}
                      disabled={allLoadedPosts.length === 0}
                    >
                      <Download size={13} />
                      <span>Export CSV</span>
                    </button>

                    <button
                      type="button"
                      className="users-tool-btn"
                      onClick={fetchPosts}
                      title="Refresh Network Feed"
                    >
                      <RefreshCw size={13} className={loadingPosts ? "spinner" : ""} />
                    </button>
                  </div>
                </div>

                {/* VIEW 1: INSTAGRAM POSTS GALLERY */}
                {feedViewMode === "posts" && (
                  <div className="insta-gallery-container glass-panel">
                    {filteredGalleryPosts.length === 0 ? (
                      <div className="dev-empty-state">
                        <FileText size={24} />
                        <span>No posts match the current filter.</span>
                      </div>
                    ) : (
                      <div className="insta-posts-grid">
                        {filteredGalleryPosts.map((post) => renderInstaPostCard(post, post._creator))}
                      </div>
                    )}
                  </div>
                )}

                {/* VIEW 2: INSTAGRAM STORIES GALLERY */}
                {feedViewMode === "stories" && (
                  <div className="insta-gallery-container glass-panel">
                    {filteredGalleryStories.length === 0 ? (
                      <div className="dev-empty-state">
                        <Sparkles size={24} />
                        <span>No stories match the current filter.</span>
                      </div>
                    ) : (
                      <div className="insta-stories-grid">
                        {filteredGalleryStories.map((story) => renderInstaStoryCard(story, story._creator))}
                      </div>
                    )}
                  </div>
                )}

                {/* VIEW 3: CREATORS TABLE (EXPANDABLE) */}
                {feedViewMode === "creators" && (
                  <div className="tab-pane-table glass-panel">
                    <div className="table-wrapper-responsive">
                      <table className="admin-data-table">
                        <thead>
                          <tr>
                            <th>Creator</th>
                            <th>Email</th>
                            <th>Designation</th>
                            <th>Feed Content</th>
                            <th style={{ textAlign: "right", paddingRight: "20px" }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredFeedUsers.length === 0 ? (
                            <tr>
                              <td colSpan="5" className="empty-table-row">
                                {loadingPosts ? "Loading content creators..." : "No creators match your search or filter."}
                              </td>
                            </tr>
                          ) : (
                            filteredFeedUsers.map((developer) => {
                              const isExpanded = !!expandedUserFeed[developer.id];
                              const activeSubTab = expandedUserSubTab[developer.id] || "posts";
                              const devPosts = (developer.posts || []).filter(matchPostFilter);
                              const devStories = (developer.stories || []).filter(matchStoryFilter);

                              return (
                                <Fragment key={developer.id}>
                                  <tr
                                    className={`developer-log-row ${isExpanded ? "row-expanded" : ""}`}
                                    onClick={() => {
                                      setExpandedUserFeed((prev) => ({
                                        ...prev,
                                        [developer.id]: !prev[developer.id]
                                      }));
                                    }}
                                  >
                                    <td className="user-details-cell">
                                      <div className="user-avatar-wrapper">
                                        {developer.avatar ? (
                                          <img src={developer.avatar} alt={developer.username} className="avatar-img" />
                                        ) : (
                                          <div className="avatar-placeholder">{(developer?.username || developer?.email || "U").substring(0, 2).toUpperCase()}</div>
                                        )}
                                      </div>
                                      <span className="username-text">{developer.username}</span>
                                      {developer.isOnline && <span className="online-badge-dot" />}
                                    </td>
                                    <td>
                                      <div className="email-flex">
                                        <Mail size={12} className="muted-icon" />
                                        <span>{developer.email}</span>
                                      </div>
                                    </td>
                                    <td className="developer-designation-cell">
                                      {developer.title || "Developer"}
                                    </td>
                                    <td>
                                      <span className="session-count-badge">
                                        {developer.posts?.length || 0} Posts / {developer.stories?.length || 0} Stories
                                      </span>
                                    </td>
                                    <td className="expand-action-cell">
                                      <div className="login-row-actions">
                                        <button
                                          type="button"
                                          className="btn-action btn-action-inspect"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleViewUserLogs(developer);
                                          }}
                                          title="Open Developer Inspector"
                                        >
                                          <Eye size={12} />
                                          <span>Inspect</span>
                                        </button>
                                        <button
                                          type="button"
                                          className="btn-expand-logs"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setExpandedUserFeed((prev) => ({
                                              ...prev,
                                              [developer.id]: !prev[developer.id]
                                            }));
                                          }}
                                        >
                                          {isExpanded ? "Hide Feed" : "View Feed"}
                                        </button>
                                      </div>
                                    </td>
                                  </tr>

                                  {isExpanded && (
                                    <tr className="expanded-logs-subrow">
                                      <td colSpan="5">
                                        <div className="nested-logs-container animate-fade-in" style={{ padding: "18px" }}>
                                          <div className="dev-workspace-tabs" style={{ marginBottom: "16px" }}>
                                            <button
                                              type="button"
                                              onClick={() => setExpandedUserSubTab((prev) => ({ ...prev, [developer.id]: "posts" }))}
                                              className={`dev-tab-btn ${activeSubTab === "posts" ? "active" : ""}`}
                                            >
                                              <FileText size={14} />
                                              <span>Posts</span>
                                              <span className="dev-tab-count">{devPosts.length}</span>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setExpandedUserSubTab((prev) => ({ ...prev, [developer.id]: "stories" }))}
                                              className={`dev-tab-btn ${activeSubTab === "stories" ? "active" : ""}`}
                                            >
                                              <Sparkles size={14} />
                                              <span>Stories</span>
                                              <span className="dev-tab-count">{devStories.length}</span>
                                            </button>
                                          </div>

                                          {activeSubTab === "posts" ? (
                                            devPosts.length === 0 ? (
                                              <div className="dev-empty-state" style={{ padding: "24px" }}>
                                                No posts match the current filter for this creator.
                                              </div>
                                            ) : (
                                              <div className="insta-posts-grid">
                                                {devPosts.map((post) => renderInstaPostCard(post, developer))}
                                              </div>
                                            )
                                          ) : devStories.length === 0 ? (
                                            <div className="dev-empty-state" style={{ padding: "24px" }}>
                                              No stories match the current filter for this creator.
                                            </div>
                                          ) : (
                                            <div className="insta-stories-grid">
                                              {devStories.map((story) => renderInstaStoryCard(story, developer))}
                                            </div>
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  )}
                                </Fragment>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* PAGINATION PANEL */}
                {feedPagination.totalPages > 1 && (
                  <div className="table-pagination-row" style={{ marginTop: "18px" }}>
                    <button
                      disabled={feedPage <= 1}
                      onClick={() => setFeedPage((prev) => Math.max(1, prev - 1))}
                      className="btn-page-nav"
                    >
                      <ChevronLeft size={14} />
                      <span>Previous</span>
                    </button>
                    <span className="page-indicator">
                      Page <strong>{feedPage}</strong> of <strong>{feedPagination.totalPages}</strong> ({feedPagination.totalUsers} content creators)
                    </span>
                    <button
                      disabled={feedPage >= feedPagination.totalPages}
                      onClick={() => setFeedPage((prev) => Math.min(feedPagination.totalPages, prev + 1))}
                      className="btn-page-nav"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}

              </div>
            );
          })()}

          {/* TAB 6: SYSTEM LOCKS & RESOURCE CONFIGS */}
          {activeTab === "maintenance" && (
            <div className="tab-pane-maintenance animate-fade-in">
              <div className="maintenance-header-row">
                <div className="header-title-area">
                  <Sliders size={26} className="panel-accent-icon glow-accent-icon" />
                  <div>
                    <h4>System Lockout Configurations</h4>
                    <p>Configure platform maintenance status gates and resource thresholds.</p>
                  </div>
                </div>
                {/* Active user diagnostic indicator */}
                <div className="active-dev-indicator glass-pill">
                  <ShieldAlert size={14} className="shield-pulse-icon" />
                  <span>Session: <strong>{user?.username}</strong></span>
                  <span className="role-tag-sub">ADMIN</span>
                </div>
              </div>

              <div className="maintenance-grid-container">
                {/* Left Card: Lockout Control */}
                <div className={`maintenance-control-card glass-panel ${maintenanceMode ? "system-locked" : "system-open"}`}>
                  <div className="card-badge">GATE CONTROLLER</div>

                  <div className="pulse-indicator-wrapper">
                    <div className="pulse-ring"></div>
                    <div className="pulse-core"></div>
                  </div>

                  <div className="status-title-group">
                    <span className="status-label-text">Lockout Gate Status</span>
                    <h3 className="status-value-text">
                      {maintenanceMode ? "ACTIVE (LOCKED)" : "INACTIVE (OPEN)"}
                    </h3>
                  </div>

                  <p className="status-description-paragraph">
                    {maintenanceMode
                      ? "The system is currently locked. Standard developer accounts will see a maintenance lockout splash page upon loading the dashboard. Only administrator roles bypass this gate."
                      : "The system is open. All developer accounts can connect to active workspaces, compile code snippet files, and chat in real-time."}
                  </p>

                  <button
                    onClick={handleMaintenanceToggleClick}
                    className="btn-maintenance-glow-toggle"
                  >
                    {maintenanceMode ? <Unlock size={16} /> : <Lock size={16} />}
                    <span>{maintenanceMode ? "Disable Maintenance Mode" : "Enable Maintenance Mode"}</span>
                  </button>
                </div>

                {/* Right Card: Resource Limits */}
                <div className="resource-threshold-card glass-panel">
                  <div className="card-badge">RESOURCE LIMITS</div>

                  <div className="threshold-card-header">
                    <Server size={18} className="threshold-icon" />
                    <h4>Platform Constraints</h4>
                  </div>

                  <div className="sliders-container">
                    <div className="modern-slider-group">
                      <div className="slider-header-row">
                        <span className="slider-label">Max Collaboration Rooms / User</span>
                        <span className="slider-value-badge">{configMaxRooms} Rooms</span>
                      </div>
                      <div className="slider-track-wrapper">
                        <input
                          type="range"
                          min="1"
                          max="20"
                          value={configMaxRooms}
                          onChange={(e) => {
                            setConfigMaxRooms(e.target.value);
                            addToast(`Max collaboration rooms set to ${e.target.value}`, "success");
                          }}
                          className="modern-range-slider"
                        />
                      </div>
                    </div>

                    <div className="modern-slider-group">
                      <div className="slider-header-row">
                        <span className="slider-label">Max Compiler Execution Timeout</span>
                        <span className="slider-value-badge">{configTimeout}s</span>
                      </div>
                      <div className="slider-track-wrapper">
                        <input
                          type="range"
                          min="2"
                          max="30"
                          value={configTimeout}
                          onChange={(e) => {
                            setConfigTimeout(e.target.value);
                            addToast(`Code execution timeout limit set to ${e.target.value}s`, "success");
                          }}
                          className="modern-range-slider"
                        />
                      </div>
                    </div>

                    <div className="modern-slider-group">
                      <div className="slider-header-row">
                        <span className="slider-label">Websocket Pool Connection Limit</span>
                        <span className="slider-value-badge">{configPoolLimit} Connections</span>
                      </div>
                      <div className="slider-track-wrapper">
                        <input
                          type="range"
                          min="50"
                          max="500"
                          step="10"
                          value={configPoolLimit}
                          onChange={(e) => {
                            setConfigPoolLimit(e.target.value);
                            addToast(`Websocket capacity pool adjusted to ${e.target.value}`, "success");
                          }}
                          className="modern-range-slider"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: SYSTEM BROADCASTS & NEWS ALERTS */}
          {activeTab === "broadcasts" && (
            <div className="tab-pane-broadcasts animate-fade-in">
              <div className="broadcast-grid-layout">
                {/* Composing Center Form */}
                <div className="broadcast-composer-card glass-panel">
                  <div className="composer-header">
                    <Megaphone className="composer-icon" size={20} />
                    <h4>System Announcement Composer</h4>
                  </div>
                  <p className="composer-desc">
                    Publish platform-wide alert messages, updates, or maintenance notices visible to all developer dashboards.
                  </p>

                  <form onSubmit={handleCreateAnnouncement} className="composer-form">
                    <div className="form-group">
                      <label className="composer-label">Announcement Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Planned Database Migration"
                        value={annTitle}
                        onChange={(e) => setAnnTitle(e.target.value)}
                        className="composer-input"
                        required
                      />
                    </div>

                    <div className="form-group-row">
                      <div className="form-group half-width">
                        <label className="composer-label">Category Type</label>
                        <select
                          value={annType}
                          onChange={(e) => setAnnType(e.target.value)}
                          className="composer-select"
                        >
                          <option value="ANNOUNCEMENT">Announcement</option>
                          <option value="UPDATE">Update / News</option>
                          <option value="FEATURE">New Feature</option>
                          <option value="MAINTENANCE">Maintenance</option>
                        </select>
                      </div>

                      <div className="form-group half-width">
                        <label className="composer-label">Alert Severity / Color</label>
                        <select
                          value={annSeverity}
                          onChange={(e) => setAnnSeverity(e.target.value)}
                          className="composer-select"
                        >
                          <option value="INFO">Info (Blue Theme)</option>
                          <option value="SUCCESS">Success (Green Theme)</option>
                          <option value="WARNING">Warning (Yellow Theme)</option>
                          <option value="CRITICAL">Critical (Red Theme)</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="composer-label">Broadcast Message Body</label>
                      <textarea
                        placeholder="Write message content detail here..."
                        value={annContent}
                        onChange={(e) => setAnnContent(e.target.value)}
                        className="composer-textarea"
                        rows="4"
                        required
                      />
                    </div>

                    <button type="submit" className="btn-broadcast-submit" disabled={submittingAnnouncement}>
                      {submittingAnnouncement && <Loader className="spinner" size={14} style={{ marginRight: "8px" }} />}
                      <span>{submittingAnnouncement ? "Launching Broadcast..." : "Launch Broadcast Alert"}</span>
                    </button>
                  </form>
                </div>

                {/* Listing of Broadcasts Feed */}
                <div className="broadcasts-feed-card glass-panel">
                  <h4 className="feed-header-title">Active System Broadcasts</h4>
                  {loadingAnnouncements ? (
                    <div className="broadcasts-loader">
                      <Loader className="spinner" size={20} />
                      <span>Loading broadcasts...</span>
                    </div>
                  ) : announcements.length === 0 ? (
                    <div className="broadcasts-empty">
                      <Megaphone size={24} className="muted-icon" style={{ marginBottom: "10px" }} />
                      <p>No active announcements broadcasted yet.</p>
                    </div>
                  ) : (
                    <div className="broadcasts-timeline-list">
                      {announcements.map((ann) => (
                        <div key={ann._id} className={`broadcast-timeline-item border-${ann.severity.toLowerCase()}`}>
                          <div className="item-top-row">
                            <div className="item-badge-group">
                              <span className={`badge-type ${ann.type.toLowerCase()}`}>{ann.type}</span>
                              <span className={`badge-severity severity-${ann.severity.toLowerCase()}`}>
                                {ann.severity}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteAnnouncementClick(ann._id, ann.title)}
                              className="btn-broadcast-delete"
                              title="Delete Announcement"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          <h5 className="item-title">{ann.title}</h5>
                          <p className="item-content">{ann.content}</p>

                          <div className="item-footer">
                            <span>By: {ann.createdBy?.username || "Admin"}</span>
                            <span>{new Date(ann.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: AD MANAGER */}
          {activeTab === "ads" && (
            <div className="tab-pane-ads animate-fade-in">
              <div className="broadcast-grid-layout">
                {/* Ad Composer Form */}
                <div className="broadcast-composer-card glass-panel">
                  <div className="composer-header">
                    <AppWindow className="composer-icon" size={20} />
                    <h4>Ad Center Campaign Composer</h4>
                  </div>
                  <p className="composer-desc">
                    Deploy platform-wide advertisements and promotional banner campaigns. Upload high-res images and associate target links.
                  </p>

                  <form onSubmit={handleCreateAdSubmit} className="composer-form">
                    <div className="form-group">
                      <label className="composer-label">Ad Title / Headline</label>
                      <input
                        type="text"
                        placeholder="e.g. Join the Elite Python Bootcamp Today!"
                        value={adTitle}
                        onChange={(e) => setAdTitle(e.target.value)}
                        className="composer-input"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="composer-label">Destination Redirect URL</label>
                      <input
                        type="url"
                        placeholder="https://example.com/bootcamp"
                        value={adUrl}
                        onChange={(e) => setAdUrl(e.target.value)}
                        className="composer-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="composer-label">Ad Format / Display Location</label>
                      <select
                        value={adFormat}
                        onChange={(e) => setAdFormat(e.target.value)}
                        className="composer-select"
                      >
                        <option value="SIDEBAR">Sidebar (Sponsored Widget)</option>
                        <option value="POPUP">Pop-up (Dashboard Entry Modal)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="composer-label">Banner Image Upload</label>
                      <div className="ad-upload-dropzone" style={{ border: "2px dashed var(--admin-border)", padding: "20px", borderRadius: "8px", textAlign: "center", cursor: "pointer", background: "rgba(0,0,0,0.1)", position: "relative" }}>
                        <input
                          type="file"
                          accept="image/png, image/jpeg, image/jpg, image/webp, image/avif"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              setAdImageFile(file);
                              setAdImagePreview(URL.createObjectURL(file));
                            }
                          }}
                          className="ad-file-input"
                          id="ad-file-input"
                          required
                          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer" }}
                        />
                        <label htmlFor="ad-file-input" className="ad-file-label" style={{ cursor: "pointer" }}>
                          <span style={{ fontSize: "0.85rem", color: "var(--admin-text)" }}>
                            {adImageFile ? `Selected: ${adImageFile.name}` : "Click to select banner image (PNG/JPG/WEBP/AVIF)"}
                          </span>
                        </label>
                      </div>
                    </div>

                    {adImagePreview && (
                      <div className="form-group">
                        <label className="composer-label">Live Image Preview</label>
                        <div className="ad-preview-container-box" style={{ position: "relative", width: "100%", height: "140px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--admin-border)" }}>
                          <img src={adImagePreview} alt="Live Ad Preview" className="ad-composer-live-img" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          <span className="sponsored-tag-preview" style={{
                            position: "absolute",
                            top: "8px",
                            right: "8px",
                            background: "rgba(0, 0, 0, 0.75)",
                            color: "#f59e0b",
                            fontSize: "0.58rem",
                            fontWeight: "800",
                            padding: "2px 6px",
                            borderRadius: "4px",
                            letterSpacing: "1px"
                          }}>
                            SPONSORED
                          </span>
                        </div>
                      </div>
                    )}

                    <button type="submit" className="btn-broadcast-submit ad-btn" disabled={submittingAd}>
                      {submittingAd && <Loader className="spinner" size={14} style={{ marginRight: "8px" }} />}
                      <span>{submittingAd ? "Deploying & Broadcasting..." : "Deploy & Broadcast Ad Campaign"}</span>
                    </button>
                  </form>
                </div>

                {/* Ads Inventory / Listing */}
                <div className="broadcasts-feed-card glass-panel">
                  <h4 className="feed-header-title">Ad Inventory & Campaigns</h4>
                  {loadingAds ? (
                    <div className="broadcasts-loader">
                      <Loader className="spinner" size={20} />
                      <span>Loading active campaigns...</span>
                    </div>
                  ) : ads.length === 0 ? (
                    <div className="broadcasts-empty">
                      <AppWindow size={24} className="muted-icon" style={{ marginBottom: "10px" }} />
                      <p>No active ad campaigns initialized.</p>
                    </div>
                  ) : (
                    <div className="broadcasts-timeline-list">
                      {ads.map((ad) => (
                        <div key={ad._id} className={`broadcast-timeline-item border-${ad.isActive ? "success" : "warning"}`}>
                          <div className="item-top-row">
                            <div className="item-badge-group">
                              <span className={`badge-type ${ad.isActive ? "update" : "maintenance"}`}>
                                {ad.isActive ? "ACTIVE" : "PAUSED"}
                              </span>
                              <span className={`badge-severity severity-${ad.format === "POPUP" ? "warning" : "info"}`} style={{ textTransform: "uppercase" }}>
                                {ad.format === "POPUP" ? "POP-UP" : "SIDEBAR"}
                              </span>
                            </div>
                            <div className="ad-actions-top" style={{ display: "flex", alignItems: "center" }}>
                              <button
                                type="button"
                                onClick={() => handleToggleAdStatus(ad._id)}
                                className={`btn-ad-toggle ${ad.isActive ? "active" : "paused"}`}
                                title={ad.isActive ? "Pause Ad Campaign" : "Activate Ad Campaign"}
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: ad.isActive ? "#ef4444" : "#10b981",
                                  cursor: "pointer",
                                  marginRight: "10px",
                                  padding: "4px",
                                  display: "flex",
                                  alignItems: "center"
                                }}
                              >
                                {ad.isActive ? <Lock size={14} /> : <Unlock size={14} />}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteAdClick(ad._id, ad.title)}
                                className="btn-broadcast-delete"
                                title="Delete Ad Campaign"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>

                          <h5 className="item-title">{ad.title}</h5>
                          {ad.redirectUrl && (
                            <div className="item-ad-link" style={{ fontSize: "0.74rem", color: "var(--admin-accent)", wordBreak: "break-all", margin: "4px 0" }}>
                              🔗 <a href={ad.redirectUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--admin-accent)", textDecoration: "underline" }}>{ad.redirectUrl}</a>
                            </div>
                          )}

                          <div className="ad-banner-preview-frame" style={{ margin: "10px 0", borderRadius: "8px", overflow: "hidden", height: "100px", background: "rgba(0,0,0,0.3)" }}>
                            <img src={ad.imageUrl} alt={ad.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          </div>

                          <div className="item-footer">
                            <span>By: {ad.createdBy?.username || "Admin"}</span>
                            <span>{new Date(ad.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: HELP DESK */}
          {activeTab === "tickets" && (
            <div className="tab-pane-table glass-panel animate-fade-in">
              {selectedAdminTicket ? (
                <div className="admin-ticket-detail-view" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                  <div className="ticket-detail-header-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--admin-border)", paddingBottom: "16px", marginBottom: "16px" }}>
                    <button onClick={() => setSelectedAdminTicket(null)} className="btn-page-nav" style={{ padding: "6px 12px" }}>
                      <ChevronLeft size={14} /> <span>Back to Tickets</span>
                    </button>
                    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                      <span className="ticket-id-label" style={{ fontSize: "0.72rem", color: "var(--admin-text-muted)", fontFamily: "monospace" }}>ID: {selectedAdminTicket._id}</span>

                      {/* Assignee select */}
                      <select
                        value={selectedAdminTicket.assignedTo?._id || selectedAdminTicket.assignedTo || ""}
                        onChange={(e) => handleUpdateTicketStatus(selectedAdminTicket._id, selectedAdminTicket.status, e.target.value || null)}
                        className="admin-title-select"
                        style={{ padding: "6px 12px", fontSize: "0.78rem", background: "rgba(0,0,0,0.3)", color: "#fff", border: "1px solid var(--admin-border)", borderRadius: "4px" }}
                      >
                        <option value="">Unassigned Staff</option>
                        {admins.map(adm => (
                          <option key={adm._id || adm.id} value={adm._id || adm.id}>{adm.username}</option>
                        ))}
                      </select>

                      {/* Expanded Status select */}
                      <select
                        value={selectedAdminTicket.status}
                        onChange={(e) => handleUpdateTicketStatus(selectedAdminTicket._id, e.target.value, selectedAdminTicket.assignedTo?._id || selectedAdminTicket.assignedTo)}
                        className="admin-title-select"
                        style={{ padding: "6px 12px", fontSize: "0.78rem", background: "rgba(0,0,0,0.3)", color: "#fff", border: "1px solid var(--admin-border)", borderRadius: "4px" }}
                      >
                        <option value="open">Open</option>
                        <option value="under-review">Under Review</option>
                        <option value="waiting-for-user">Waiting for User</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  </div>

                  {loadingAdminTicketDetails ? (
                    <div className="helpdesk-details-loader" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", padding: "40px" }}>
                      <Loader className="spinner" size={24} />
                      <span>Loading ticket details...</span>
                    </div>
                  ) : (
                    <>
                      <div className="ticket-origin-info-box" style={{ background: "rgba(0,0,0,0.15)", border: "1px solid var(--admin-border)", borderRadius: "8px", padding: "16px", marginBottom: "20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                          <div className="user-avatar-wrapper" style={{ width: "32px", height: "32px" }}>
                            {selectedAdminTicket.user?.avatar ? (
                              <img src={selectedAdminTicket.user.avatar} alt={selectedAdminTicket.user.username} className="avatar-img" />
                            ) : (
                              <div className="avatar-placeholder">{(selectedAdminTicket.user?.username || "U").substring(0, 2).toUpperCase()}</div>
                            )}
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: "1.3" }}>
                            <strong style={{ color: "var(--admin-text-h)", fontSize: "0.86rem" }}>{selectedAdminTicket.user?.username}</strong>
                            <span style={{ fontSize: "0.72rem", color: "var(--admin-text-muted)" }}>{selectedAdminTicket.user?.email}</span>
                          </div>
                        </div>
                        <h3 style={{ margin: "0 0 8px 0", fontSize: "1.05rem", color: "var(--admin-text-h)", textAlign: "left" }}>{selectedAdminTicket.subject}</h3>
                        <p style={{ margin: "0", fontSize: "0.82rem", color: "var(--admin-text)", whiteSpace: "pre-wrap", wordBreak: "break-word", textAlign: "left" }}>{selectedAdminTicket.description}</p>
                      </div>

                      <div className="admin-chat-messages-log" style={{ height: "300px", overflowY: "auto", padding: "16px", background: "rgba(0,0,0,0.2)", border: "1px solid var(--admin-border)", borderRadius: "8px", marginBottom: "16px", display: "flex", flexDirection: "column", gap: "16px" }}>
                        {selectedAdminTicket.messages.length === 0 ? (
                          <div style={{ margin: "auto", fontSize: "0.78rem", color: "var(--admin-text-muted)", fontStyle: "italic" }}>No message logs yet. Send a response below to start conversation.</div>
                        ) : (
                          selectedAdminTicket.messages.map((m, idx) => {
                            const isUser = String(m.sender?._id || m.sender) === String(selectedAdminTicket.user?._id || selectedAdminTicket.user);
                            const isAdmin = m.sender?.role === "admin";
                            const senderName = m.sender?.username || (isUser ? "User" : "Admin");
                            const avatar = m.sender?.avatar;

                            return (
                              <div
                                key={m._id || idx}
                                style={{
                                  display: "flex",
                                  gap: "10px",
                                  maxWidth: "80%",
                                  alignSelf: isAdmin ? "flex-end" : "flex-start",
                                  flexDirection: isAdmin ? "row-reverse" : "row"
                                }}
                              >
                                <div className="user-avatar-wrapper" style={{ width: "24px", height: "24px", flexShrink: 0 }}>
                                  {avatar ? (
                                    <img src={avatar} alt={senderName} className="avatar-img" />
                                  ) : (
                                    <div className="avatar-placeholder" style={{ fontSize: "0.55rem" }}>{senderName.substring(0, 2).toUpperCase()}</div>
                                  )}
                                </div>
                                <div
                                  style={{
                                    padding: "10px 12px",
                                    borderRadius: "8px",
                                    background: isAdmin ? "var(--accent)" : "rgba(255,255,255,0.03)",
                                    border: isAdmin ? "none" : "1px solid var(--admin-border)",
                                    color: isAdmin ? "#fff" : "var(--admin-text)"
                                  }}
                                >
                                  <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.64rem", opacity: "0.8", marginBottom: "4px" }}>
                                    <strong>{senderName}</strong>
                                    {isAdmin && <span style={{ background: "rgba(255,255,255,0.2)", padding: "1px 4px", borderRadius: "3px", fontSize: "0.55rem" }}>SUPPORT</span>}
                                    <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                  <p style={{ margin: "0", fontSize: "0.78rem", whiteSpace: "pre-wrap", wordBreak: "break-all", textAlign: "left" }}>{m.message}</p>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>

                      <form onSubmit={handleAdminReplySubmit} style={{ display: "flex", gap: "12px", alignItems: "stretch" }}>
                        <textarea
                          placeholder="Type reply to user..."
                          value={adminReplyMessage}
                          onChange={(e) => setAdminReplyMessage(e.target.value)}
                          required
                          className="composer-textarea"
                          style={{ flex: 1, minHeight: "45px", height: "45px", resize: "none", background: "var(--admin-input-bg)", border: "1px solid var(--admin-border)", color: "var(--admin-text-h)", padding: "10px 12px", borderRadius: "8px", fontSize: "0.8rem", outline: "none" }}
                        />
                        <button
                          type="submit"
                          disabled={sendingAdminReply || !adminReplyMessage.trim()}
                          className="btn-broadcast-submit"
                          style={{ padding: "0 20px", height: "45px" }}
                        >
                          {sendingAdminReply ? <Loader className="spinner" size={14} /> : "Send Reply"}
                        </button>
                      </form>
                    </>
                  )}
                </div>
              ) : (
                <>
                  <div className="table-search-row">
                    <h4 style={{ margin: "0", fontSize: "0.95rem", fontWeight: "750", color: "var(--admin-text-h)" }}>Support Tickets</h4>
                    {loadingAdminTickets && <Loader className="spinner table-inline-loader" size={14} />}
                  </div>

                  <div className="table-wrapper-responsive">
                    <table className="admin-data-table">
                      <thead>
                        <tr>
                          <th>User</th>
                          <th>Subject</th>
                          <th>Status</th>
                          <th>Last Updated</th>
                          <th className="actions-header">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminTickets.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="empty-table-row">
                              {loadingAdminTickets ? "Loading system tickets..." : "No support tickets found."}
                            </td>
                          </tr>
                        ) : (
                          adminTickets.map((t) => (
                            <tr key={t._id}>
                              <td className="user-details-cell">
                                <div className="user-avatar-wrapper">
                                  {t.user?.avatar ? (
                                    <img src={t.user.avatar} alt={t.user.username} className="avatar-img" />
                                  ) : (
                                    <div className="avatar-placeholder">{(t.user?.username || "U").substring(0, 2).toUpperCase()}</div>
                                  )}
                                </div>
                                <span className="username-text">
                                  {t.user?.username || "Deleted User"}
                                </span>
                              </td>
                              <td>
                                <div style={{ fontWeight: "600", color: "var(--admin-text-h)", maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textAlign: "left" }}>{t.subject}</div>
                                <div style={{ fontSize: "0.68rem", color: "var(--admin-text-muted)", maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textAlign: "left" }}>{t.description}</div>
                              </td>
                              <td>
                                <span className={`role-badge ${t.status === "resolved" ? "user" : t.status === "in-progress" ? "demote" : "suspended"}`} style={{
                                  background: t.status === "resolved" ? "rgba(16, 185, 129, 0.1)" : t.status === "in-progress" ? "rgba(245, 158, 11, 0.1)" : "rgba(239, 68, 68, 0.1)",
                                  color: t.status === "resolved" ? "#10b981" : t.status === "in-progress" ? "#f59e0b" : "#ef4444",
                                  border: t.status === "resolved" ? "1px solid rgba(16, 185, 129, 0.2)" : t.status === "in-progress" ? "1px solid rgba(245, 158, 11, 0.2)" : "1px solid rgba(239, 68, 68, 0.2)"
                                }}>
                                  {t.status.toUpperCase()}
                                </span>
                              </td>
                              <td>{new Date(t.updatedAt).toLocaleString()}</td>
                              <td className="actions-cell">
                                <button
                                  onClick={() => handleSelectAdminTicket(t._id)}
                                  className="btn-action promote"
                                >
                                  Open Ticket
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "appeals" && (
            <div className="tab-pane-table glass-panel animate-fade-in">
              <div className="table-search-row">
                <h4 style={{ margin: "0", fontSize: "0.95rem", fontWeight: "750", color: "var(--admin-text-h)" }}>User Appeals Review</h4>
                {loadingAppeals && <Loader className="spinner table-inline-loader" size={14} />}
              </div>

              <div className="table-wrapper-responsive">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Violation / Action</th>
                      <th>Reason for Appeal</th>
                      <th>Status</th>
                      <th>Submitted Date</th>
                      <th className="actions-header">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appeals.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="empty-table-row">
                          {loadingAppeals ? "Loading appeals list..." : "No appeals found."}
                        </td>
                      </tr>
                    ) : (
                      appeals.map((app) => (
                        <tr key={app._id}>
                          <td className="user-details-cell">
                            <div className="user-avatar-wrapper">
                              {app.user?.avatar ? (
                                <img src={app.user.avatar} alt={app.user.username} className="avatar-img" />
                              ) : (
                                <div className="avatar-placeholder">{(app.user?.username || "U").substring(0, 2).toUpperCase()}</div>
                              )}
                            </div>
                            <span className="username-text">
                              {app.user?.username || "Deleted User"}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontWeight: "600", color: "var(--admin-text-h)" }}>
                              {app.moderationAction?.actionType}
                            </div>
                            <div style={{ fontSize: "0.68rem", color: "var(--admin-text-muted)" }}>
                              Original Reason: {app.moderationAction?.reason}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: "0.82rem", color: "var(--admin-text-h)", maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {app.reason}
                            </div>
                            {app.notes && (
                              <div style={{ fontSize: "0.7rem", color: "var(--admin-text-muted)" }}>
                                Notes: {app.notes}
                              </div>
                            )}
                            {app.attachment && (
                              <div style={{ marginTop: "4px" }}>
                                <a href={app.attachment} target="_blank" rel="noreferrer" style={{ fontSize: "0.68rem", color: "var(--admin-accent)", textDecoration: "underline" }}>View Attachment</a>
                              </div>
                            )}
                          </td>
                          <td>
                            <span
                              className={`role-badge ${app.status === "Approved" ? "user" : app.status === "Pending" ? "demote" : "suspended"}`}
                              style={{
                                background: app.status === "Approved" ? "rgba(16, 185, 129, 0.1)" : app.status === "Pending" ? "rgba(245, 158, 11, 0.1)" : "rgba(239, 68, 68, 0.1)",
                                color: app.status === "Approved" ? "#10b981" : app.status === "Pending" ? "#f59e0b" : "#ef4444",
                                border: app.status === "Approved" ? "1px solid rgba(16, 185, 129, 0.2)" : app.status === "Pending" ? "1px solid rgba(245, 158, 11, 0.2)" : "1px solid rgba(239, 68, 68, 0.2)"
                              }}
                            >
                              {app.status.toUpperCase()}
                            </span>
                          </td>
                          <td>{new Date(app.submittedDate || app.createdAt).toLocaleString()}</td>
                          <td className="actions-cell">
                            {app.status === "Pending" ? (
                              <button
                                onClick={() => setSelectedAppealForReview(app)}
                                className="btn-action promote"
                              >
                                Review Appeal
                              </button>
                            ) : (
                              <div style={{ fontSize: "0.72rem", color: "var(--admin-text-muted)", maxWidth: "150px", whiteSpace: "normal" }}>
                                <strong>Response:</strong> {app.adminResponse || "No comment."}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 12: REPORTED USERS AND SAFETY PATROL */}
          {activeTab === "reports" && (
            <div className="tab-pane-reports animate-fade-in" style={{ display: "flex", gap: "20px", height: "calc(100vh - 120px)" }}>
              {/* Left pane: list of reported developers */}
              <div className="reports-sidebar glass-panel" style={{ width: "320px", display: "flex", flexDirection: "column", padding: "16px", gap: "12px", background: "var(--admin-panel-bg)", border: "1px solid var(--admin-border)", borderRadius: "12px", height: "100%", overflowY: "auto" }}>
                <h4 style={{ margin: 0, color: "#fff", fontSize: "1rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
                  <ShieldAlert size={16} style={{ color: "#ef4444" }} /> Reported Developers
                </h4>

                <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "4px" }}>
                  <label style={{ fontSize: "0.68rem", color: "var(--admin-text-muted)" }}>Filter by Status</label>
                  <select
                    value={reportsStatusFilter}
                    onChange={(e) => {
                      setReportsStatusFilter(e.target.value);
                      setSelectedReportGroup(null);
                    }}
                    style={{ background: "rgba(0,0,0,0.3)", color: "#fff", border: "1px solid var(--admin-border)", borderRadius: "6px", padding: "6px 8px", fontSize: "0.75rem", outline: "none", cursor: "pointer" }}
                  >
                    <option value="pending">Pending Reports</option>
                    <option value="resolved">Resolved (Completed)</option>
                    <option value="dismissed">Dismissed (Completed)</option>
                  </select>
                </div>

                {loadingReports ? (
                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", flex: 1 }}>
                    <Loader className="spinner" size={24} />
                  </div>
                ) : reportGroups.length === 0 ? (
                  <div style={{ textAlign: "center", color: "var(--admin-text-muted)", fontSize: "0.85rem", padding: "40px 0" }}>
                    No {reportsStatusFilter} user reports found.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {reportGroups.map((group) => {
                      const isSelected = selectedReportGroup?.user?.id === group.user.id;
                      return (
                        <div
                          key={group.user.id}
                          onClick={() => {
                            setSelectedReportGroup(group);
                            setReportResolutionNotes("");
                            const uniqueReasons = group.reports.map(r => r.reason).filter((v, i, self) => self.indexOf(v) === i);
                            setAttachedReportReasons(uniqueReasons);
                          }}
                          style={{
                            padding: "12px",
                            borderRadius: "8px",
                            background: isSelected ? "rgba(239, 68, 68, 0.08)" : "rgba(255,255,255,0.02)",
                            border: isSelected ? "1px solid rgba(239, 68, 68, 0.3)" : "1px solid var(--admin-border)",
                            cursor: "pointer",
                            transition: "all 0.2s"
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                            {group.user.avatar ? (
                              <img src={group.user.avatar} alt={group.user.username} style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover" }} />
                            ) : (
                              <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "#ef4444", color: "#fff", display: "flex", justifyContent: "center", alignItems: "center", fontSize: "0.85rem", fontWeight: "700" }}>
                                {(group?.user?.username || group?.user?.email || "U").substring(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
                              <span style={{ color: "#fff", fontSize: "0.85rem", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                {group.user.username}
                              </span>
                              <span style={{ fontSize: "0.72rem", color: group.user.isSuspended ? "#ef4444" : "var(--admin-text-muted)" }}>
                                {group.user.isSuspended ? "Suspended / Banned" : group.user.accountStatus}
                              </span>
                            </div>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.74rem" }}>
                            <span style={{ color: "#ef4444", fontWeight: "600" }}>{group.count} reports</span>
                            <span style={{ color: "var(--admin-text-muted)" }}>Health: {group.user.accountHealth}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right pane: details of the selected reported developer */}
              <div className="reports-content glass-panel" style={{ flex: 1, display: "flex", flexDirection: "column", padding: "20px", gap: "20px", background: "var(--admin-panel-bg)", border: "1px solid var(--admin-border)", borderRadius: "12px", height: "100%", overflowY: "auto" }}>
                {selectedReportGroup ? (
                  <>
                    {/* Header info */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid var(--admin-border)", paddingBottom: "16px" }}>
                      <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                        {selectedReportGroup.user.avatar ? (
                          <img src={selectedReportGroup.user.avatar} alt={selectedReportGroup.user.username} style={{ width: "56px", height: "56px", borderRadius: "50%", objectFit: "cover" }} />
                        ) : (
                          <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "#ef4444", color: "#fff", display: "flex", justifyContent: "center", alignItems: "center", fontSize: "1.2rem", fontWeight: "700" }}>
                            {(selectedReportGroup?.user?.username || selectedReportGroup?.user?.email || "U").substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <h3 style={{ margin: 0, color: "#fff", fontSize: "1.2rem", fontWeight: "600" }}>
                            {selectedReportGroup.user.username}
                          </h3>
                          <span style={{ fontSize: "0.82rem", color: "var(--admin-text-muted)" }}>
                            {selectedReportGroup.user.email}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "10px" }}>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)" }}>Account Health</div>
                          <div style={{ fontSize: "1.2rem", fontWeight: "700", color: selectedReportGroup.user.accountHealth > 70 ? "#10b981" : selectedReportGroup.user.accountHealth > 40 ? "#f59e0b" : "#ef4444" }}>
                            {selectedReportGroup.user.accountHealth}%
                          </div>
                        </div>
                        <div style={{ textAlign: "right", borderLeft: "1px solid var(--admin-border)", paddingLeft: "12px" }}>
                          <div style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)" }}>Warnings / Violations</div>
                          <div style={{ fontSize: "1.1rem", fontWeight: "700", color: "#fff" }}>
                            {selectedReportGroup.user.totalWarnings || 0} / {selectedReportGroup.user.totalViolations || 0}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Login History / Diagnostics section */}
                    <div>
                      <h4 style={{ color: "#fff", fontSize: "0.95rem", margin: "0 0 10px 0" }}>Login Diagnostics & Session History</h4>
                      <div style={{ background: "rgba(0,0,0,0.15)", border: "1px solid var(--admin-border)", borderRadius: "8px", overflow: "hidden" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem", textAlign: "left" }}>
                          <thead>
                            <tr style={{ background: "rgba(255,255,255,0.02)", borderBottom: "1px solid var(--admin-border)" }}>
                              <th style={{ padding: "8px 12px", color: "var(--admin-text-h)" }}>Login Time</th>
                              <th style={{ padding: "8px 12px", color: "var(--admin-text-h)" }}>IP Address</th>
                              <th style={{ padding: "8px 12px", color: "var(--admin-text-h)" }}>Device / User Agent</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedReportGroup.user.loginHistory && selectedReportGroup.user.loginHistory.length > 0 ? (
                              selectedReportGroup.user.loginHistory.slice(0, 5).map((log, index) => (
                                <tr key={index} style={{ borderBottom: index < 4 ? "1px solid rgba(255,255,255,0.02)" : "none" }}>
                                  <td style={{ padding: "8px 12px", color: "var(--admin-text-muted)" }}>{new Date(log.loginTime).toLocaleString()}</td>
                                  <td style={{ padding: "8px 12px", color: "#fff", fontWeight: "600" }}>{log.ipAddress || "Unknown IP"}</td>
                                  <td style={{ padding: "8px 12px", color: "var(--admin-text-muted)", maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={log.userAgent}>
                                    {log.userAgent || "Unknown Device"}
                                  </td>
                                </tr>
                              ))
                            ) : (
                              <tr>
                                <td colSpan="3" style={{ padding: "12px", textAlign: "center", color: "var(--admin-text-muted)", fontStyle: "italic" }}>
                                  No session log history recorded for this developer.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Timeline of Reports */}
                    {/* Timeline of Reports */}
                    <div>
                      <h4 style={{ color: "#fff", fontSize: "0.95rem", margin: "0 0 10px 0" }}>
                        {reportsStatusFilter === "pending" ? "Pending" : reportsStatusFilter === "resolved" ? "Resolved" : "Dismissed"} Abuse Reports ({selectedReportGroup.reports.length})
                      </h4>
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        {selectedReportGroup.reports.map((report) => (
                          <div key={report.id} style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", padding: "12px", borderRadius: "8px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                              <span style={{ fontSize: "0.82rem", color: "var(--admin-text-h)" }}>
                                Reported by: <strong style={{ color: "var(--admin-accent)" }}>@{report.reporter?.username || "Deleted"}</strong>
                              </span>
                              <span style={{ fontSize: "0.72rem", color: "var(--admin-text-muted)" }}>
                                {new Date(report.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <div style={{ marginBottom: "6px" }}>
                              <span style={{ fontSize: "0.74rem", background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", padding: "2px 6px", borderRadius: "4px", fontWeight: "600", marginRight: "8px" }}>
                                {report.reason}
                              </span>
                              <span style={{ fontSize: "0.74rem", background: "rgba(255,255,255,0.05)", color: "#fff", padding: "2px 6px", borderRadius: "4px" }}>
                                Context: {report.evidenceType} {report.evidenceId && `(${report.evidenceId})`}
                              </span>
                            </div>
                            <p style={{ margin: "0 0 8px 0", fontSize: "0.8rem", color: "var(--admin-text-muted)", lineHeight: "1.4" }}>
                              <strong>Details:</strong> {report.details}
                            </p>

                            {/* Actual Reported Content Preview */}
                            {report.evidenceContent && (
                              <div style={{ marginTop: "10px", padding: "10px", background: "rgba(0,0,0,0.3)", borderLeft: "3px solid #8b5cf6", borderRadius: "4px" }}>
                                <div style={{ fontSize: "0.72rem", color: "var(--admin-text-muted)", marginBottom: "4px", fontWeight: "700", textTransform: "uppercase" }}>
                                  Reported Content Preview
                                </div>
                                {report.evidenceType === "POST" && (
                                  <div>
                                    <div style={{ fontSize: "0.8rem", fontWeight: "600", color: "#fff", marginBottom: "2px" }}>{report.evidenceContent.title}</div>
                                    <div style={{ fontSize: "0.78rem", color: "var(--admin-text-muted)", whiteSpace: "pre-wrap" }}>{report.evidenceContent.text}</div>
                                  </div>
                                )}
                                {report.evidenceType === "COMMENT" && (
                                  <div>
                                    <div style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)", marginBottom: "2px" }}>
                                      Comment by <strong>@{report.evidenceContent.author}</strong> on Post: <em>{report.evidenceContent.postTitle || "Post Title"}</em>
                                    </div>
                                    <div style={{ fontSize: "0.78rem", color: "#fff" }}>"{report.evidenceContent.text}"</div>
                                  </div>
                                )}
                                {report.evidenceType === "ROOM" && (
                                  <div>
                                    <div style={{ fontSize: "0.8rem", fontWeight: "600", color: "#fff" }}>Workspace Title: {report.evidenceContent.title}</div>
                                    <div style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)" }}>Language: {report.evidenceContent.language}</div>
                                  </div>
                                )}
                                {report.evidenceType === "MESSAGE" && (
                                  <div>
                                    <div style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)", marginBottom: "2px" }}>
                                      Message by <strong>@{report.evidenceContent.author || "User"}</strong>:
                                    </div>
                                    <div style={{ fontSize: "0.78rem", color: "#fff" }}>"{report.evidenceContent.text}"</div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Resolution Section for pending reports */}
                    {reportsStatusFilter === "pending" ? (
                      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--admin-border)", padding: "16px", borderRadius: "8px", marginTop: "auto" }}>
                        <h4 style={{ color: "#fff", fontSize: "0.9rem", margin: "0 0 10px 0" }}>Resolution & Moderation Panel</h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                          <div>
                            <label style={{ display: "block", color: "var(--admin-text-muted)", fontSize: "0.74rem", marginBottom: "6px" }}>
                              Attach Reported Violations to Warning:
                            </label>
                            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
                              {selectedReportGroup.reports
                                .map((r) => r.reason)
                                .filter((v, i, self) => self.indexOf(v) === i)
                                .map((reason) => (
                                  <label key={reason} style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.76rem", color: "#fff", cursor: "pointer", userSelect: "none" }}>
                                    <input
                                      type="checkbox"
                                      checked={attachedReportReasons.includes(reason)}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setAttachedReportReasons([...attachedReportReasons, reason]);
                                        } else {
                                          setAttachedReportReasons(attachedReportReasons.filter(r => r !== reason));
                                        }
                                      }}
                                    />
                                    <span style={{ background: "rgba(239, 68, 68, 0.12)", color: "#f87171", padding: "2px 6px", borderRadius: "4px", fontWeight: "600", fontSize: "0.72rem" }}>
                                      {reason}
                                    </span>
                                  </label>
                                ))}
                            </div>

                            <label style={{ display: "block", color: "var(--admin-text-muted)", fontSize: "0.74rem", marginBottom: "4px", marginTop: "10px" }}>
                              Moderator Decision Notes
                            </label>
                            <textarea
                              value={reportResolutionNotes}
                              onChange={(e) => setReportResolutionNotes(e.target.value)}
                              placeholder="Add compliance resolution findings or reasons for warnings/ban..."
                              rows={3}
                              style={{
                                width: "100%",
                                padding: "8px",
                                borderRadius: "6px",
                                border: "1px solid var(--admin-border)",
                                background: "rgba(0,0,0,0.2)",
                                color: "#fff",
                                fontSize: "0.8rem",
                                outline: "none",
                                resize: "none"
                              }}
                            />
                          </div>

                          <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
                            <div style={{ display: "flex", gap: "8px" }}>
                              {/* Warn developer button */}
                              <button
                                onClick={async () => {
                                  if (!reportResolutionNotes.trim()) {
                                    addToast("Please provide resolution notes explaining the warning", "error");
                                    return;
                                  }
                                  try {
                                    const combinedReason = attachedReportReasons.length > 0
                                      ? `Reported violation: ${attachedReportReasons.join(", ")}. Moderator decision notes: ${reportResolutionNotes}`
                                      : reportResolutionNotes;

                                    let firstPostId = null;
                                    const postReport = selectedReportGroup.reports.find(r => r.evidenceType === "POST");
                                    const commentReport = selectedReportGroup.reports.find(r => r.evidenceType === "COMMENT");
                                    if (postReport) {
                                      firstPostId = postReport.evidenceId;
                                    } else if (commentReport && commentReport.evidenceContent?.postId) {
                                      firstPostId = commentReport.evidenceContent.postId;
                                    }

                                    const res = await adminIssueUserAction(selectedReportGroup.user.id, "Warning Issued", combinedReason, firstPostId);
                                    if (res.success) {
                                      addToast(`Warning successfully issued to ${selectedReportGroup.user.username}`, "success");
                                      await handleResolveReports(selectedReportGroup.user.id, "resolve");
                                    }
                                  } catch (err) {
                                    addToast(err.response?.data?.message || err.message, "error");
                                  }
                                }}
                                className="btn-action promote"
                                style={{ padding: "8px 12px", fontSize: "0.78rem" }}
                              >
                                Warn Developer
                              </button>

                              {/* Suspend developer button */}
                              <button
                                onClick={async () => {
                                  if (!window.confirm(`Are you sure you want to ban/suspend ${selectedReportGroup.user.username}?`)) return;
                                  try {
                                    const res = await toggleUserSuspension(selectedReportGroup.user.id);
                                    if (res.success) {
                                      addToast(res.message, "success");
                                      await handleResolveReports(selectedReportGroup.user.id, "resolve");
                                    }
                                  } catch (err) {
                                    addToast(err.response?.data?.message || err.message, "error");
                                  }
                                }}
                                className="btn-action-delete"
                                style={{ padding: "8px 12px", fontSize: "0.78rem" }}
                              >
                                {selectedReportGroup.user.isSuspended ? "Unban Developer" : "Ban Developer"}
                              </button>
                            </div>

                            <div style={{ display: "flex", gap: "8px" }}>
                              {/* Dismiss Reports */}
                              <button
                                onClick={() => handleResolveReports(selectedReportGroup.user.id, "dismiss")}
                                className="btn-action"
                                style={{ padding: "8px 12px", fontSize: "0.78rem", border: "1px solid var(--admin-border)", background: "rgba(255,255,255,0.02)", color: "#fff" }}
                              >
                                Dismiss Reports
                              </button>

                              {/* Resolve Reports */}
                              <button
                                onClick={() => handleResolveReports(selectedReportGroup.user.id, "resolve")}
                                className="btn-action promote"
                                style={{ padding: "8px 12px", fontSize: "0.78rem", background: "#10b981", border: "none", color: "#fff" }}
                              >
                                Resolve Reports
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Read-only Resolution Summary for completed cases */
                      <div style={{ background: "rgba(16, 185, 129, 0.05)", border: "1px solid rgba(16, 185, 129, 0.2)", padding: "16px", borderRadius: "10px", marginTop: "auto" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                          <Shield size={18} style={{ color: reportsStatusFilter === "resolved" ? "#10b981" : "#9ca3af" }} />
                          <h4 style={{ color: "#fff", fontSize: "0.95rem", margin: 0, fontWeight: "600" }}>
                            Moderation Case: {reportsStatusFilter === "resolved" ? "Resolved & Completed" : "Dismissed & Closed"}
                          </h4>
                        </div>
                        <div style={{ fontSize: "0.8rem", color: "var(--admin-text-muted)", display: "flex", flexDirection: "column", gap: "6px" }}>
                          <div>
                            <strong>Decision:</strong> {reportsStatusFilter === "resolved" ? "Penalties Issued / Action Taken" : "Cleared / No Violations Found"}
                          </div>
                          {selectedReportGroup.reports[0]?.resolvedBy && (
                            <div>
                              <strong>Audited by:</strong> @{selectedReportGroup.reports[0].resolvedBy}
                            </div>
                          )}
                          {selectedReportGroup.reports[0]?.resolvedAt && (
                            <div>
                              <strong>Action Date:</strong> {new Date(selectedReportGroup.reports[0].resolvedAt).toLocaleString()}
                            </div>
                          )}
                          {selectedReportGroup.reports[0]?.resolutionNotes && (
                            <div style={{ marginTop: "8px", padding: "8px", background: "rgba(0,0,0,0.2)", borderRadius: "6px", borderLeft: "3px solid #10b981" }}>
                              <div style={{ fontSize: "0.68rem", color: "var(--admin-text-muted)", textTransform: "uppercase", fontWeight: "700" }}>Moderator Action Notes</div>
                              <div style={{ color: "#fff", fontSize: "0.78rem", fontStyle: "italic", marginTop: "2px" }}>
                                "{selectedReportGroup.reports[0].resolutionNotes}"
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", color: "var(--admin-text-muted)" }}>
                    <ShieldAlert size={48} style={{ marginBottom: "12px", opacity: 0.3 }} />
                    <p style={{ margin: 0 }}>Select a reported user from the sidebar to inspect diagnostic history and reports.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "subscriptions" && (
            <div className="admin-subscriptions-section" style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%", animation: "fadeIn 0.25s ease" }}>

              {/* Header metrics row */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                <div className="glass-panel" style={{ padding: "16px", borderRadius: "12px", background: "var(--admin-panel-bg)", border: "1px solid var(--admin-border)", textAlign: "left" }}>
                  <div style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)", textTransform: "uppercase", fontWeight: "600" }}>Monthly Recurring Revenue (MRR)</div>
                  <div style={{ fontSize: "1.6rem", fontWeight: "800", color: "#a855f7", marginTop: "4px" }}>
                    ${billingStats?.projectedMRR || "0.00"}
                  </div>
                </div>
                <div className="glass-panel" style={{ padding: "16px", borderRadius: "12px", background: "var(--admin-panel-bg)", border: "1px solid var(--admin-border)", textAlign: "left" }}>
                  <div style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)", textTransform: "uppercase", fontWeight: "600" }}>Total Billing Volume</div>
                  <div style={{ fontSize: "1.6rem", fontWeight: "800", color: "#10b981", marginTop: "4px" }}>
                    ${billingStats?.totalVolume || "0.00"}
                  </div>
                </div>
                <div className="glass-panel" style={{ padding: "16px", borderRadius: "12px", background: "var(--admin-panel-bg)", border: "1px solid var(--admin-border)", textAlign: "left" }}>
                  <div style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)", textTransform: "uppercase", fontWeight: "600" }}>Active Subscribers (Pro / Elite)</div>
                  <div style={{ fontSize: "1.6rem", fontWeight: "800", color: "#fff", marginTop: "4px" }}>
                    {billingStats?.developerProCount || 0} <span style={{ fontSize: "0.8rem", fontWeight: "500", color: "var(--admin-text-muted)" }}>Pro</span> / {billingStats?.eliteSponsorCount || 0} <span style={{ fontSize: "0.8rem", fontWeight: "500", color: "var(--admin-text-muted)" }}>Elite</span>
                  </div>
                </div>
                <div className="glass-panel" style={{ padding: "16px", borderRadius: "12px", background: "var(--admin-panel-bg)", border: "1px solid var(--admin-border)", textAlign: "left" }}>
                  <div style={{ fontSize: "0.74rem", color: "var(--admin-text-muted)", textTransform: "uppercase", fontWeight: "600" }}>Processed Invoices</div>
                  <div style={{ fontSize: "1.6rem", fontWeight: "800", color: "#f59e0b", marginTop: "4px" }}>
                    {billingStats?.totalTransactions || 0} txn
                  </div>
                </div>
              </div>

              {/* Pending Activations Section */}
              {(() => {
                const pendingTxns = (billingTransactions || []).filter(txn => txn.status === "pending");
                if (pendingTxns.length === 0) return null;
                return (
                  <div className="glass-panel" style={{ padding: "20px", borderRadius: "12px", background: "var(--admin-panel-bg)", border: "1px solid rgba(245, 158, 11, 0.35)", textAlign: "left" }}>
                    <h3 style={{ margin: "0 0 16px", fontSize: "1.05rem", color: "#fbbf24", fontWeight: "750", display: "flex", alignItems: "center", gap: "8px" }}>
                      ⏳ Pending Subscription Approvals ({pendingTxns.length})
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {pendingTxns.map((txn) => (
                        <div key={txn._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "8px", padding: "14px", flexWrap: "wrap", gap: "12px" }}>
                          <div>
                            <div style={{ fontWeight: "700", color: "#fff", fontSize: "0.85rem" }}>
                              @{txn.user?.username || "Unknown"} <span style={{ fontWeight: "400", color: "var(--admin-text-muted)", fontSize: "0.74rem" }}>({txn.user?.email || "N/A"})</span>
                            </div>
                            <div style={{ fontSize: "0.76rem", color: "var(--admin-text-muted)", marginTop: "4px" }}>
                              Tier: <strong style={{ color: txn.plan === "Elite Sponsor" ? "#f59e0b" : "#8b5cf6" }}>{txn.plan}</strong> | Amount: <strong>${txn.amount}</strong>
                            </div>
                            <div style={{ fontSize: "0.72rem", color: "var(--admin-text-muted)", marginTop: "2px" }}>
                              Method: <span>{txn.paymentMethodType === "upi" ? `UPI: ${txn.upiId}` : `${txn.cardBrand} Ending in ${txn.cardLast4}`}</span> | Transaction ID: <span style={{ fontFamily: "monospace", color: "#8b5cf6", fontWeight: "600" }}>{txn.transactionId}</span>
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              onClick={() => handleResolveSubscription(txn.transactionId, "approve")}
                              style={{ padding: "8px 14px", background: "#10b981", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "700", fontSize: "0.75rem", cursor: "pointer", transition: "opacity 0.2s" }}
                            >
                              Approve & Activate
                            </button>
                            <button
                              onClick={() => handleResolveSubscription(txn.transactionId, "reject")}
                              style={{ padding: "8px 14px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "700", fontSize: "0.75rem", cursor: "pointer", transition: "opacity 0.2s" }}
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Main content split panel */}
              <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>

                {/* Left: User subscription overrides panel */}
                <div className="glass-panel" style={{ flex: "1 1 300px", padding: "20px", borderRadius: "12px", background: "var(--admin-panel-bg)", border: "1px solid var(--admin-border)", textAlign: "left" }}>
                  <h3 style={{ margin: "0 0 16px", fontSize: "1.05rem", color: "#fff", fontWeight: "700" }}>
                    👑 Manual Subscription Standing Control
                  </h3>
                  <form onSubmit={handleAdminUpdateUserSubscription} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <label style={{ fontSize: "0.72rem", color: "var(--admin-text-muted)", fontWeight: "600" }}>Target User Database ID *</label>
                      <input
                        type="text"
                        required
                        value={adminSelectedUserId}
                        onChange={(e) => setAdminSelectedUserId(e.target.value)}
                        placeholder="e.g. 642e12480f49cbba5102ff4b"
                        style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--admin-border)", background: "rgba(0,0,0,0.2)", color: "#fff", fontSize: "0.82rem", outline: "none" }}
                      />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <label style={{ fontSize: "0.72rem", color: "var(--admin-text-muted)", fontWeight: "600" }}>Upgrade Subscription Tier</label>
                      <select
                        value={adminUpdatePlan}
                        onChange={(e) => setAdminUpdatePlan(e.target.value)}
                        style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--admin-border)", background: "rgba(0,0,0,0.2)", color: "#fff", fontSize: "0.82rem", outline: "none", cursor: "pointer" }}
                      >
                        <option value="Free">Developer Free (Bypass/Deactivate)</option>
                        <option value="Developer Pro">Developer Pro (Green Tick Badge)</option>
                        <option value="Elite Sponsor">Elite Sponsor (Orange Tick Badge)</option>
                      </select>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <label style={{ fontSize: "0.72rem", color: "var(--admin-text-muted)", fontWeight: "600" }}>Standing Status</label>
                      <select
                        value={adminUpdateStatus}
                        onChange={(e) => setAdminUpdateStatus(e.target.value)}
                        style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--admin-border)", background: "rgba(0,0,0,0.2)", color: "#fff", fontSize: "0.82rem", outline: "none", cursor: "pointer" }}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive / Expired</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={adminIsSubmittingPlan}
                      style={{ padding: "10px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "700", fontSize: "0.82rem", cursor: "pointer", display: "flex", justifyContent: "center", alignItems: "center", gap: "6px", marginTop: "6px" }}
                    >
                      {adminIsSubmittingPlan ? <Loader className="spinner" size={14} /> : null}
                      Save Subscription Override
                    </button>
                  </form>
                </div>

                {/* Right: Transactions list ledger */}
                <div className="glass-panel" style={{ flex: "2 2 500px", padding: "20px", borderRadius: "12px", background: "var(--admin-panel-bg)", border: "1px solid var(--admin-border)", textAlign: "left", display: "flex", flexDirection: "column", gap: "14px" }}>
                  <h3 style={{ margin: 0, fontSize: "1.05rem", color: "#fff", fontWeight: "700" }}>
                    📜 Global Invoices & Transaction Ledger
                  </h3>

                  <div style={{ overflowX: "auto", width: "100%" }}>
                    <table className="admin-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
                      <thead>
                        <tr style={{ borderBottom: "1px solid var(--admin-border)" }}>
                          <th style={{ padding: "8px", color: "var(--admin-text-muted)", textAlign: "left" }}>User</th>
                          <th style={{ padding: "8px", color: "var(--admin-text-muted)", textAlign: "left" }}>Invoice Code</th>
                          <th style={{ padding: "8px", color: "var(--admin-text-muted)", textAlign: "left" }}>Plan</th>
                          <th style={{ padding: "8px", color: "var(--admin-text-muted)", textAlign: "left" }}>Paid</th>
                          <th style={{ padding: "8px", color: "var(--admin-text-muted)", textAlign: "left" }}>Payment Method</th>
                          <th style={{ padding: "8px", color: "var(--admin-text-muted)", textAlign: "left" }}>Date</th>
                          <th style={{ padding: "8px", color: "var(--admin-text-muted)", textAlign: "left" }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {billingLoading ? (
                          <tr>
                            <td colSpan="7" style={{ textAlign: "center", padding: "20px" }}>
                              <Loader className="spinner" size={24} />
                            </td>
                          </tr>
                        ) : billingTransactions.length > 0 ? (
                          billingTransactions.map((txn) => (
                            <tr key={txn._id} style={{ borderBottom: "1px solid rgba(255,255,255,0.02)" }}>
                              <td style={{ padding: "8px" }}>
                                <div style={{ fontWeight: "700", color: "#fff" }}>@{txn.user?.username || "Unknown"}</div>
                                <div style={{ fontSize: "0.65rem", color: "var(--admin-text-muted)" }}>ID: {txn.user?._id || "N/A"}</div>
                              </td>
                              <td style={{ padding: "8px", fontFamily: "monospace", color: "#8b5cf6", fontWeight: "600" }}>{txn.transactionId}</td>
                              <td style={{ padding: "8px" }}>
                                <span style={{ fontWeight: "600", color: txn.plan === "Elite Sponsor" ? "#f59e0b" : "#8b5cf6" }}>{txn.plan}</span>
                              </td>
                              <td style={{ padding: "8px", fontWeight: "700" }}>${txn.amount.toFixed(2)}</td>
                              <td style={{ padding: "8px", color: "var(--admin-text-muted)" }}>
                                {txn.paymentMethodType === "upi" ? `UPI: ${txn.upiId}` : `${txn.cardBrand} **${txn.cardLast4}`}
                              </td>
                              <td style={{ padding: "8px" }}>{new Date(txn.createdAt).toLocaleDateString()}</td>
                              <td style={{ padding: "8px" }}>
                                <span style={{ background: "rgba(16, 185, 129, 0.08)", color: "#10b981", padding: "2px 6px", borderRadius: "4px", fontSize: "0.68rem", fontWeight: "700" }}>
                                  {txn.status.toUpperCase()}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="7" style={{ textAlign: "center", padding: "20px", color: "var(--admin-text-muted)", fontStyle: "italic" }}>
                              No transactions recorded in system database.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>
      </main>

      {/* Quick Post Text Editor Modal */}
      {editingPostId && (
        <div className="ce-modal-overlay" onClick={() => setEditingPostId(null)} style={{ zIndex: 10000000, display: "flex", alignItems: "center", justifyContent: "center", position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "500px",
              background: "#0d0d15",
              border: "1px solid var(--admin-border)",
              borderRadius: "12px",
              padding: "20px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
              display: "flex",
              flexDirection: "column",
              gap: "16px"
            }}
          >
            <h4 style={{ margin: 0, color: "#fff", fontSize: "1.1rem" }}>Edit Post Content</h4>
            <textarea
              value={editingPostText}
              onChange={(e) => setEditingPostText(e.target.value)}
              style={{
                width: "100%",
                height: "150px",
                background: "#06060a",
                border: "1px solid var(--admin-border)",
                borderRadius: "8px",
                padding: "10px",
                color: "#e2e8f0",
                fontSize: "0.85rem",
                fontFamily: "inherit",
                resize: "none"
              }}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                onClick={() => setEditingPostId(null)}
                style={{ padding: "6px 14px", background: "none", border: "1px solid var(--admin-border)", color: "#fff", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem" }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const targetPost = posts.find(p => p.id === editingPostId || p._id === editingPostId);
                  handleSaveEditedText(editingPostId, editingPostText, targetPost?.status);
                }}
                style={{ padding: "6px 14px", background: "var(--accent)", border: "none", color: "#fff", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", fontWeight: "600" }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Appeal Review Decision Modal */}
      {selectedAppealForReview && (
        <div className="ce-modal-overlay" onClick={() => setSelectedAppealForReview(null)} style={{ zIndex: 10000000, display: "flex", alignItems: "center", justifyContent: "center", position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}>
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "500px",
              background: "#0d0d15",
              border: "1px solid var(--admin-border)",
              borderRadius: "12px",
              padding: "20px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
              display: "flex",
              flexDirection: "column",
              gap: "16px"
            }}
          >
            <h4 style={{ margin: 0, color: "#fff", fontSize: "1.1rem" }}>Review Compliance Appeal</h4>
            <div style={{ background: "rgba(255,255,255,0.02)", padding: "10px", borderRadius: "8px", fontSize: "0.75rem", color: "var(--admin-text-muted)", display: "flex", flexDirection: "column", gap: "4px", textAlign: "left" }}>
              <span><strong>User:</strong> {selectedAppealForReview.user?.username}</span>
              <span><strong>Action:</strong> {selectedAppealForReview.moderationAction?.actionType}</span>
              <span><strong>User Reason:</strong> {selectedAppealForReview.reason}</span>
              {selectedAppealForReview.notes && <span><strong>Notes:</strong> {selectedAppealForReview.notes}</span>}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "left" }}>
              <label style={{ fontSize: "0.75rem", color: "var(--admin-text-muted)" }}>Administrative Explanation Response Notes *</label>
              <textarea
                value={appealAdminNotes}
                onChange={(e) => setAppealAdminNotes(e.target.value)}
                required
                placeholder="Explain the approval/rejection justification decision..."
                style={{
                  width: "100%",
                  height: "100px",
                  background: "#06060a",
                  border: "1px solid var(--admin-border)",
                  borderRadius: "8px",
                  padding: "10px",
                  color: "#e2e8f0",
                  fontSize: "0.85rem",
                  resize: "none"
                }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button
                onClick={() => setSelectedAppealForReview(null)}
                style={{ padding: "6px 14px", background: "none", border: "1px solid var(--admin-border)", color: "#fff", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem" }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleResolveAppealDecision(selectedAppealForReview._id, "Rejected")}
                disabled={resolvingAppeal}
                style={{ padding: "6px 14px", background: "#ef4444", border: "none", color: "#fff", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", fontWeight: "600" }}
              >
                Reject Appeal
              </button>
              <button
                onClick={() => handleResolveAppealDecision(selectedAppealForReview._id, "Approved")}
                disabled={resolvingAppeal}
                style={{ padding: "6px 14px", background: "#10b981", border: "none", color: "#fff", borderRadius: "6px", cursor: "pointer", fontSize: "0.8rem", fontWeight: "600" }}
              >
                Approve & Reverse
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
