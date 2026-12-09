import React, { useState, useEffect, useRef, startTransition } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { logoutUser } from "../services/authService";
import {
  LayoutDashboard, Code2, DoorOpen, History, User, Settings,
  Pin, Search, Bell, Sun, Moon, LogOut, Terminal, Palette,
  Hash, Copy, Check, Share2, UserPlus, Layers, ArrowLeft, ChevronDown, ChevronRight, Menu, X,
  FolderOpen, BookOpen, Activity, Phone, Video, Star, Shield, HelpCircle, ShieldAlert,
  Globe, Bookmark, UserCheck, Trophy, Award, MessageSquare, Mail, Radio, CreditCard,
  Gem, Sparkles, FolderKanban, NotebookPen, PanelRightOpen, PanelRightClose, Edit3, Lock, GitPullRequest,
  Newspaper, Rss, Compass, Home, Plus, BarChart3, LayoutGrid, MessageCircle
} from "lucide-react";
import socket from "../socket/socket";
import * as workspaceService from "../services/workspaceService";
import * as messageService from "../services/messageService";
import * as roomService from "../services/roomService";
import * as socialService from "../services/socialService";
import * as dmService from "../services/directMessageService";
import { submitWebsiteRating, getWebsiteRatingInfo } from "../services/websiteRatingService";
import "./MainLayout.css";
import Logo from "../components/shared/Logo";
import WorkspaceActionsDropdown from "../components/WorkspaceActionsDropdown";
import { getAvatarColor, getAvatarInitial } from "../utils/avatarUtils";

const SquareCode = (props) => {
  const { className, size = 18, ...rest } = props;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...rest}
    >
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
      <polyline points="10 9 7 12 10 15" />
      <polyline points="14 9 17 12 14 15" />
    </svg>
  );
};

const FeedIcon = (props) => {
  const { className, size = 18, ...rest } = props;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...rest}
    >
      <rect x="3" y="3" width="18" height="18" rx="4" ry="4" />
      <line x1="7" y1="8" x2="17" y2="8" />
      <line x1="7" y1="12" x2="17" y2="12" />
      <line x1="7" y1="16" x2="14" y2="16" />
    </svg>
  );
};

const getPostSnippet = (targetPost) => {
  if (!targetPost) return "post";
  const postText = targetPost.text || "";
  let plainText = postText.replace(/```[\s\S]*?```/g, "").replace(/\n/g, " ").trim();
  if (!plainText) plainText = postText;
  if (plainText.length > 30) {
    return plainText.slice(0, 30) + "...";
  }
  return plainText || "post";
};

const notificationAudio = new Audio("/code-Expo_notification_sound.mp3");
notificationAudio.preload = "none";

const dmReceiveAudio = new Audio("/send_message_notification.mp3");
dmReceiveAudio.preload = "none";

export default function MainLayout({
  children,
  activeTab,
  roomId,
  roomTitle,
  socketConnected,
  uniqueUsers = [],
  joinRequests = [],
  copyRoomId,
  copiedId,
  notifications = [],
  clearNotifications,
  onSearchSelect,
  inCall = false,
  callType = null,
  onJoinCall = null,
  onLeaveCall = null,
  onOpenInvite = null,
  userXP = 0,
  userRank = "Junior Coder",
  activeCallUsers = [],
  onTasksClick = null,
  layoutMode = null,
  currentUserRole = null,
  onToggleRightSidebar = null,
  rightSidebarCollapsed = false,
  onExitRoom = null,
  onDeleteRoom = null,
  isOwner = false,
  isPrivate = undefined,
  onEditRoom = null,
  tabs = []
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useAuth();

  const displayXP = userXP !== undefined && userXP !== 0 ? userXP : (user?.executionsCount || 0);
  const displayLevel = Math.floor(displayXP / 100) + 1;
  const displayRank = userRank !== "Junior Coder" ? userRank : (user?.title || "Developer");

  const handleConfirmNavigate = async (path) => {
    const currentFull = `${location.pathname}${location.search}`;
    if (path === currentFull) return;
    if (location.pathname.startsWith("/editor/")) {
      if (path !== location.pathname && !path.startsWith(location.pathname + "?") && !path.startsWith(location.pathname + "#")) {
        const confirmExit = await window.showConfirm(
          "Are you sure you want to exit this workspace? Any unsaved edits will be lost.",
          "Exit Workspace",
          "exit-workspace"
        );
        if (!confirmExit) return;
      }
    }
    if (typeof window !== "undefined" && window.innerWidth <= 768) {
      navigate(path);
      return;
    }
    startTransition(() => {
      navigate(path);
    });
  };
  const isRoomActive = roomId && roomId !== "default";

  // Sidebar state
  const [isPinned, setIsPinned] = useState(
    localStorage.getItem("ceSidebarPinned") === "true"
  );
  const [isHovered, setIsHovered] = useState(false);
  const { theme, setTheme } = useTheme();
  const [activeDropdownView, setActiveDropdownView] = useState("main");
  const [participantsDropdownOpen, setParticipantsDropdownOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  useEffect(() => {
    if (!profileDropdownOpen) {
      setActiveDropdownView("main");
    }
  }, [profileDropdownOpen]);

  const [isFullscreen, setIsFullscreen] = useState(false);

  const [dbNotifications, setDbNotifications] = useState([]);
  const [localNotifs, setLocalNotifs] = useState([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);

  const fetchDbNotifications = async () => {
    try {
      const res = await socialService.getNotifications(1, 20);
      if (res && res.success) {
        const clearedAtStr = localStorage.getItem("ce_dropdown_cleared_at");
        const clearedAt = clearedAtStr ? new Date(clearedAtStr) : null;

        const filteredNotifications = (res.notifications || []).filter(n => {
          if (!clearedAt) return true;
          return new Date(n.createdAt) > clearedAt;
        });

        const unreadCountFiltered = filteredNotifications.filter(n => !n.isRead).length;
        setUnreadNotifCount(unreadCountFiltered);

        const formatted = filteredNotifications.map(n => ({
          id: n._id,
          message: n.message || `${n.sender?.username || "Someone"} ${n.type === "FOLLOW" ? "followed you" :
            n.type === "LIKE" ? (n.targetPost ? `liked your post "${getPostSnippet(n.targetPost)}"` : `liked room "${n.targetRoom?.title || "workspace"}"`) :
              n.type === "BOOKMARK" ? `bookmarked room "${n.targetRoom?.title || "workspace"}"` :
                n.type === "JOIN" ? `wants to join "${n.targetRoom?.title || "workspace"}"` :
                  n.type === "INVITE" ? `invited you to join workspace "${n.targetRoom?.title || "workspace"}"` :
                    n.type === "COMMENT" ? `commented on your post "${getPostSnippet(n.targetPost)}"` :
                      "sent you a notification"
            }`,
          time: n.createdAt,
          type: n.type,
          roomId: n.targetRoom?.roomId
        }));
        setDbNotifications(formatted);
      }
    } catch (err) {
      console.error("Error fetching notifications in MainLayout:", err);
    }
  };

  const fetchUnreadMessageCount = async () => {
    try {
      const res = await dmService.getConversations();
      if (res && res.success) {
        const count = (res.conversations || []).reduce((acc, conv) => {
          return acc + (conv.unreadCount || 0);
        }, 0);
        setUnreadMessageCount(count);
      }
    } catch (err) {
      console.error("Error fetching conversations in MainLayout:", err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDbNotifications();
      fetchUnreadMessageCount();
    }
  }, [user?.id, user?._id]);

  useEffect(() => {
    const userId = user?.id || user?._id;
    if (!userId) return;

    const handleIncomingMessage = (msg) => {
      let currentUserId = userId;
      try {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          const parsed = JSON.parse(storedUser);
          currentUserId = parsed?.id || parsed?._id || currentUserId;
        }
      } catch (err) { }

      const senderId = msg.sender?._id || msg.sender?.id || msg.sender;
      const isMyMessage = senderId && currentUserId && String(senderId) === String(currentUserId);

      if (!isMyMessage) {
        setUnreadMessageCount(c => c + 1);
        const senderName = msg.sender?.username || "New Message";
        const previewText = typeof msg.message === "string" && msg.message.trim()
          ? msg.message.trim()
          : (typeof msg.text === "string" && msg.text.trim() ? msg.text.trim() : "Sent an attachment");
        if (window.AndroidNotifications?.notify) {
          window.AndroidNotifications.notify(`@${senderName}`, previewText);
        } else if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
          try { new Notification(`@${senderName}`, { body: previewText }); } catch { }
        }
      }

      const isCallLog =
        msg.fileType === "call" ||
        (typeof msg.message === "string" && msg.message.trim().startsWith('{"callType"')) ||
        (typeof msg.text === "string" && msg.text.trim().startsWith('{"callType"'));

      const dmTonesEnabled = localStorage.getItem("send_message_notification") !== "false";
      if (dmTonesEnabled && !isCallLog) {
        dmReceiveAudio.currentTime = 0;
        dmReceiveAudio.play().catch(() => { });
      }
    };

    const handleUnreadMessagesUpdate = () => {
      fetchUnreadMessageCount();
    };

    const handleUnreadNotificationsUpdate = () => {
      fetchDbNotifications();
    };

    socket.on("dm:receive", handleIncomingMessage);
    window.addEventListener("ce-unread-messages-update", handleUnreadMessagesUpdate);
    window.addEventListener("ce-unread-notifications-update", handleUnreadNotificationsUpdate);

    return () => {
      socket.off("dm:receive", handleIncomingMessage);
      window.removeEventListener("ce-unread-messages-update", handleUnreadMessagesUpdate);
      window.removeEventListener("ce-unread-notifications-update", handleUnreadNotificationsUpdate);
    };
  }, [user?.id, user?._id]);

  useEffect(() => {
    const userId = user?.id || user?._id;
    if (!userId) return;

    socket.emit("register-user", userId);

    const handleRealtimeNotif = (notif) => {
      const formatted = {
        id: notif._id,
        message: `${notif.sender?.username || "Someone"} ${notif.type === "FOLLOW" ? "followed you" :
          notif.type === "LIKE" ? (notif.targetPost ? `liked your post "${getPostSnippet(notif.targetPost)}"` : `liked room "${notif.targetRoom?.title || "workspace"}"`) :
            notif.type === "BOOKMARK" ? `bookmarked room "${notif.targetRoom?.title || "workspace"}"` :
              notif.type === "JOIN" ? `wants to join "${notif.targetRoom?.title || "workspace"}"` :
                notif.type === "INVITE" ? `invited you to join workspace "${notif.targetRoom?.title || "workspace"}"` :
                  notif.type === "COMMENT" ? `commented on your post "${getPostSnippet(notif.targetPost)}"` :
                    "sent you a notification"
          }`,
        time: notif.createdAt,
        type: notif.type,
        roomId: notif.targetRoom?.roomId
      };

      setDbNotifications(prev => {
        if (prev.some(n => n.id === formatted.id)) return prev;
        setUnreadNotifCount(c => c + 1);
        if (window.AndroidNotifications?.notify) {
          window.AndroidNotifications.notify("CodeExpo", formatted.message);
        } else if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
          try { new Notification("CodeExpo", { body: formatted.message }); } catch { }
        }
        return [formatted, ...prev];
      });

      // Play sound if in editor and sound is enabled
      const soundEnabled = localStorage.getItem("notif_soundEnabled") !== "false";
      if (soundEnabled && roomId && roomId !== "default") {
        notificationAudio.currentTime = 0;
        notificationAudio.play().catch(() => { });
      }
    };

    const handleSessionDisconnected = (data) => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login?expired=true&reason=suspended";
    };

    socket.on("notification-received", handleRealtimeNotif);
    socket.on("session-disconnected", handleSessionDisconnected);
    return () => {
      socket.off("notification-received", handleRealtimeNotif);
      socket.off("session-disconnected", handleSessionDisconnected);
    };
  }, [user, roomId]);

  useEffect(() => {
    const merged = [...(notifications || [])];
    dbNotifications.forEach(dbN => {
      if (!merged.some(m => m.id === dbN.id)) {
        merged.push(dbN);
      }
    });
    // Sort descending by time
    merged.sort((a, b) => new Date(b.time) - new Date(a.time));
    setLocalNotifs(merged);
  }, [notifications, dbNotifications]);

  const handleAcceptInvite = async (targetRoomId, notifId) => {
    const confirm = await window.showConfirm(
      "Are you sure you want to accept this invitation and enter the workspace?",
      "Join Workspace",
      "info"
    );
    if (!confirm) return;
    try {
      await roomService.acceptWorkspaceInvite(targetRoomId);
      await socialService.markNotificationsRead(notifId);
      setDbNotifications(prev => prev.filter(n => n.id !== notifId));
      setLocalNotifs(prev => prev.filter(n => n.id !== notifId));
      setUnreadNotifCount(c => Math.max(0, c - 1));
      handleConfirmNavigate(`/editor/${targetRoomId}`);
    } catch (err) {
      console.error("Failed to accept workspace invite:", err);
    }
  };

  const handleIgnoreInvite = async (notifId) => {
    try {
      await socialService.markNotificationsRead(notifId);
      setDbNotifications(prev => prev.filter(n => n.id !== notifId));
      setLocalNotifs(prev => prev.filter(n => n.id !== notifId));
      setUnreadNotifCount(c => Math.max(0, c - 1));
    } catch (err) {
      console.error("Failed to ignore workspace invite:", err);
    }
  };

  const handleClearAll = async () => {
    try {
      if (clearNotifications) {
        await clearNotifications();
      } else {
        await socialService.markNotificationsRead();
      }
      localStorage.setItem("ce_dropdown_cleared_at", new Date().toISOString());
      setDbNotifications([]);
      setLocalNotifs([]);
      setUnreadNotifCount(0);
      window.dispatchEvent(new CustomEvent("ce-unread-notifications-update"));
    } catch (err) {
      console.error("Failed to clear notifications:", err);
    }
  };

  // Live stats ticker
  const [tickerIndex, setTickerIndex] = useState(0);
  const tickerStats = [
    { label: "12,453 Developers Online", icon: "🌍" },
    { label: "8,923 Active Rooms", icon: "💻" },
    { label: "1.2M Code Executions", icon: "⚡" }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % tickerStats.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      );
      setIsFullscreen(isCurrentlyFullscreen);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("mozfullscreenchange", handleFullscreenChange);
    document.addEventListener("MSFullscreenChange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
      document.removeEventListener("mozfullscreenchange", handleFullscreenChange);
      document.removeEventListener("MSFullscreenChange", handleFullscreenChange);
    };
  }, []);

  // Website Rating States
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratingComment, setRatingComment] = useState("");
  const [ratingsList, setRatingsList] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingsCount, setRatingsCount] = useState(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const fetchWebsiteRatingInfo = async () => {
    try {
      const data = await getWebsiteRatingInfo();
      if (data.success) {
        setAverageRating(data.averageRating || 0);
        setRatingsCount(data.ratingsCount || 0);
        setUserRating(data.userRating || 0);
        setRatingComment(data.userComment || "");
        setRatingsList(data.reviews || []);
      }
    } catch (err) {
      console.error("Error fetching website rating info:", err);
    }
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (userRating < 1 || userRating > 5) {
      alert("Please select a star rating between 1 and 5.");
      return;
    }
    setIsSubmittingRating(true);
    try {
      const data = await submitWebsiteRating(userRating, ratingComment);
      if (data.success) {
        setAverageRating(data.averageRating);
        setRatingsCount(data.ratingsCount);
        showToast("Website review submitted! Thank you!");
        await fetchWebsiteRatingInfo();
        setIsRatingModalOpen(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit rating.");
    } finally {
      setIsSubmittingRating(false);
    }
  };

  useEffect(() => {
    const userId = user?.id || user?._id;
    if (userId) {
      fetchWebsiteRatingInfo();
    }
  }, [user?.id, user?._id]);

  // --- GLOBAL SEARCH / COMMAND PALETTE STATE ---
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [workspaceFiles, setWorkspaceFiles] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [dashboardRooms, setDashboardRooms] = useState([]);
  const [loadingSearchData, setLoadingSearchData] = useState(false);
  const [searchedUsers, setSearchedUsers] = useState([]);

  const searchInputRef = useRef(null);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
        setIsSearchFocused(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (searchQuery.trim() && (!roomId || roomId === "default")) {
        try {
          const res = await socialService.searchUsers(searchQuery);
          if (res.success) {
            setSearchedUsers(res.users || []);
          }
        } catch (err) {
          console.error("Search users error:", err);
        }
      } else {
        setSearchedUsers([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, roomId]);

  const fetchSearchData = async () => {
    if (loadingSearchData) return;
    setLoadingSearchData(true);
    try {
      if (roomId && roomId !== "default") {
        const [treeData, messagesData] = await Promise.all([
          workspaceService.getWorkspaceTree(roomId).catch(() => ({ items: [] })),
          messageService.getMessage(roomId).catch(() => [])
        ]);
        setWorkspaceFiles(treeData.items || []);
        const msgs = messagesData.message || (Array.isArray(messagesData) ? messagesData : []);
        setChatMessages(msgs);
      } else {
        const [historyData, liveData] = await Promise.all([
          roomService.getUserRoomsHistory().catch(() => ({ rooms: [] })),
          roomService.getLiveRooms().catch(() => ({ rooms: [] }))
        ]);
        const historyList = historyData.rooms || [];
        const liveList = liveData.rooms || [];
        const combined = [...historyList];
        const combinedIds = new Set(combined.map(r => r.roomId));
        liveList.forEach(r => {
          if (!combinedIds.has(r.roomId)) {
            combined.push(r);
          }
        });
        setDashboardRooms(combined);
      }
    } catch (err) {
      console.error("Error fetching search data:", err);
    } finally {
      setLoadingSearchData(false);
    }
  };

  useEffect(() => {
    if (isSearchFocused) {
      fetchSearchData();
    }
  }, [isSearchFocused, roomId]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (roomId && roomId !== "default") return;
      // Ctrl + K focus search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      // Escape blur search
      if (e.key === "Escape") {
        searchInputRef.current?.blur();
        setIsSearchFocused(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [roomId]);

  const getFilteredItems = () => {
    const q = searchQuery.toLowerCase().trim();
    const sections = [];

    if (roomId && roomId !== "default") {
      // --- IN ROOM ---
      // 1. Files
      if (q) {
        const matchingFiles = workspaceFiles
          .filter(f => f.type === "file" && f.name.toLowerCase().includes(q))
          .slice(0, 5)
          .map(f => ({
            id: `file-${f._id}`,
            title: f.name,
            subtitle: `In workspace ${f.isEntryPoint ? '[Entry Point]' : ''}`,
            icon: Code2,
            action: { type: "file", fileId: f._id }
          }));
        if (matchingFiles.length > 0) {
          sections.push({ title: "Workspace Files", items: matchingFiles });
        }
      }

      // 2. Room Commands (Filterable)
      const commands = [
        { label: "Run Compiler", action: { type: "action", action: "run-code" }, icon: Code2 },
        { label: "Copy Room invite ID", action: { type: "action", action: "copy-room-id" }, icon: Copy },
        { label: "Toggle Whiteboard split", action: { type: "action", action: "toggle-whiteboard" }, icon: Palette },
        { label: "Toggle Left Sidebar collapse", action: { type: "action", action: "toggle-sidebar" }, icon: Pin },
        { label: "Open Explorer tab", action: { type: "action", action: "switch-tab", tab: "files" }, icon: FolderOpen },
        { label: "Open Notes tab", action: { type: "action", action: "switch-tab", tab: "notes" }, icon: BookOpen },
        { label: "Open Activity tab", action: { type: "action", action: "switch-tab", tab: "activity" }, icon: Activity },
        { label: "Open Settings tab", action: { type: "action", action: "switch-tab", tab: "settings" }, icon: Settings },
        { label: "Exit Workspace", action: { type: "action", action: "leave-room" }, icon: DoorOpen }
      ];
      const matchedCommands = commands
        .filter(c => !q || c.label.toLowerCase().includes(q))
        .map(c => ({
          id: `cmd-${c.action.action}-${c.action.tab || ''}`,
          title: c.label,
          subtitle: "Quick Room Action",
          icon: c.icon,
          action: c.action
        }));
      if (matchedCommands.length > 0) {
        sections.push({ title: "Room Actions", items: matchedCommands });
      }

      // 3. Online Members
      const matchedUsers = uniqueUsers
        .filter(u => !q || u.username.toLowerCase().includes(q))
        .map(u => ({
          id: `user-${u.socketId}`,
          title: u.username,
          subtitle: "Collaborator (Online)",
          avatar: u.avatar,
          icon: User,
          action: { type: "user", username: u.username }
        }));
      if (matchedUsers.length > 0) {
        sections.push({ title: "Online Participants", items: matchedUsers });
      }

      // 4. Chat Messages
      if (q) {
        const matchedMsgs = chatMessages
          .filter(m => m.message && m.message.toLowerCase().includes(q))
          .slice(0, 4)
          .map(m => ({
            id: `msg-${m._id || Math.random()}`,
            title: m.message,
            subtitle: `Sent by ${m.username || 'Collaborator'}`,
            icon: Bell,
            action: { type: "chat", text: m.message }
          }));
        if (matchedMsgs.length > 0) {
          sections.push({ title: "Matching Messages", items: matchedMsgs });
        }
      }

    } else {
      // --- IN DASHBOARD ---
      // 1. Rooms
      const matchedRooms = dashboardRooms
        .filter(r => !q || r.title.toLowerCase().includes(q) || r.roomId.toLowerCase().includes(q))
        .slice(0, 6)
        .map(r => ({
          id: `room-${r.roomId}`,
          title: r.title,
          subtitle: `Room ID: ${r.roomId} • Language: ${r.language}`,
          icon: DoorOpen,
          badge: r.language,
          action: { type: "room", roomId: r.roomId }
        }));
      if (matchedRooms.length > 0) {
        sections.push({ title: "Rooms & Workspaces", items: matchedRooms });
      }

      // 2. Developers
      const matchedDevs = searchedUsers.map(u => ({
        id: `user-${u._id}`,
        title: u.username,
        subtitle: u.bio || "No bio yet",
        avatar: u.avatar,
        icon: User,
        action: { type: "view-profile", userId: u._id }
      }));
      if (matchedDevs.length > 0) {
        sections.push({ title: "Developers", items: matchedDevs });
      }

      // 3. Sandbox Shortcuts
      const sandboxes = [
        { lang: "javascript", label: "Create JavaScript Sandbox" },
        { lang: "python", label: "Create Python Sandbox" },
        { lang: "cpp", label: "Create C++ Sandbox" },
        { lang: "java", label: "Create Java Sandbox" }
      ];
      const matchedSandboxes = sandboxes
        .filter(s => !q || s.label.toLowerCase().includes(q))
        .map(s => ({
          id: `sandbox-${s.lang}`,
          title: s.label,
          subtitle: `Quick ${s.lang} workspace`,
          icon: Code2,
          action: { type: "sandbox", language: s.lang }
        }));
      if (matchedSandboxes.length > 0) {
        sections.push({ title: "Sandboxes", items: matchedSandboxes });
      }

      const navs = [
        { label: "Go to Dashboard", path: "/dashboard", tab: "dashboard", icon: LayoutDashboard },
        { label: "Go to Rooms", path: "/dashboard/rooms", tab: "rooms", icon: DoorOpen },
        { label: "Go to History", path: "/dashboard/history", tab: "history", icon: History },
        { label: "Go to Whiteboards", path: "/dashboard/whiteboards", tab: "whiteboards", icon: Palette },
        { label: "Go to Notifications", path: "/dashboard/notifications", tab: "notifications", icon: Bell },
        { label: "Go to Profile", path: user?.username ? `/u/${user.username}` : "/dashboard/profile", tab: "profile", icon: User },
        { label: "Go to Settings", path: "/dashboard/settings", tab: "settings", icon: Settings },
        { label: "Go to Help Desk", path: "/dashboard/helpdesk", tab: "helpdesk", icon: HelpCircle }
      ];
      const matchedNavs = navs
        .filter(n => !q || n.label.toLowerCase().includes(q))
        .map(n => ({
          id: `nav-${n.tab}`,
          title: n.label,
          subtitle: "Navigation Shortcut",
          icon: n.icon,
          action: { type: "nav", path: n.path, tab: n.tab }
        }));
      if (matchedNavs.length > 0) {
        sections.push({ title: "Navigation Shortcuts", items: matchedNavs });
      }
    }

    const flatItems = [];
    sections.forEach(sec => {
      sec.items.forEach(item => {
        flatItems.push({
          ...item,
          sectionTitle: sec.title
        });
      });
    });

    return { sections, flatItems };
  };

  const handleSearchKeyDown = (e) => {
    const { flatItems } = getFilteredItems();
    if (flatItems.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % flatItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selectedItem = flatItems[selectedIndex];
      if (selectedItem) {
        handleItemClick(selectedItem);
      }
    }
  };

  const handleItemClick = async (item) => {
    setSearchQuery("");
    setIsSearchFocused(false);
    searchInputRef.current?.blur();

    if (item.action.type === "nav") {
      handleConfirmNavigate(item.action.path);
    } else if (item.action.type === "room") {
      if (onSearchSelect) {
        onSearchSelect(item.action);
      } else {
        const confirm = await window.showConfirm(
          `Are you sure you want to join the workspace "${item.label || "Workspace"}"?`,
          "Join Workspace",
          "info"
        );
        if (confirm) {
          handleConfirmNavigate(`/editor/${item.action.roomId}`);
        }
      }
    } else {
      if (onSearchSelect) {
        onSearchSelect(item.action);
      }
    }
  };

  const { sections, flatItems } = getFilteredItems();



  // Sync last active room ID
  useEffect(() => {
    if (roomId && roomId !== "default") {
      localStorage.setItem("ceLastActiveRoomId", roomId);
    }
  }, [roomId]);

  const handlePinToggle = (e) => {
    e.stopPropagation();
    const nextPinned = !isPinned;
    setIsPinned(nextPinned);
    localStorage.setItem("ceSidebarPinned", String(nextPinned));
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
    logoutUser().catch(err => console.error("Logout error:", err));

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

  const lastRoomId = localStorage.getItem("ceLastActiveRoomId") || "default";

  const [roomsExpanded, setRoomsExpanded] = useState(true);

  const handleCreateClick = () => {
    setIsDrawerOpen(false);
    if (location.pathname.startsWith("/editor/")) {
      navigate("/dashboard?create=true");
    } else {
      window.dispatchEvent(new CustomEvent("ce:open-create-room"));
    }
  };

  const primaryNavItems = [
    { id: "home", label: "Home", icon: Home, path: "/dashboard" },
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: "/dashboard/progress" },
    { id: "explore", label: "Explore", icon: Compass, path: "/dashboard/following" },
  ];

  const roomsNavItems = [
    { id: "rooms", label: "Explore Rooms", icon: Globe, path: "/dashboard/rooms" },
    { id: "myrooms", label: "My Rooms", icon: DoorOpen, path: "/dashboard/my-rooms" },
    { id: "liverooms", label: "Live Now", icon: Radio, path: "/dashboard/live-rooms" },
    { id: "room-requests", label: "Requests", icon: GitPullRequest, path: "/dashboard/room-requests" },
  ];

  const networkNavItems = [
    { id: "messages", label: "Messages", icon: MessageSquare, path: "/dashboard/messages" },
    { id: "notifications", label: "Notifications", icon: Bell, path: "/dashboard/notifications" },
  ];

  const secondaryNavItems = [
    { id: "settings", label: "Settings", icon: Settings, path: "/dashboard/settings" },
  ];

  if (user && user.role === "admin") {
    secondaryNavItems.push({ id: "admin", label: "Admin Panel", icon: Shield, path: "/admin" });
  }

  const menuItems = [
    ...primaryNavItems,
    ...roomsNavItems,
    ...networkNavItems,
    ...secondaryNavItems
  ];

  const [localActiveItem, setLocalActiveItem] = useState(null);
  const lastNavFetchAtRef = useRef({ messages: 0, notifications: 0 });

  useEffect(() => {
    setLocalActiveItem(null);
  }, [location]);

  // Hide mobile bottom nav while software keyboard is open so it never floats above keyboard
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    const isTextInputElement = (el) => {
      if (!el || !(el instanceof Element)) return false;
      const tag = el.tagName;
      if (tag === "TEXTAREA") return true;
      if (tag === "INPUT") {
        const type = (el.getAttribute("type") || "text").toLowerCase();
        return !["checkbox", "radio", "button", "submit", "reset", "file", "range", "color"].includes(type);
      }
      return el.getAttribute("contenteditable") === "true";
    };

    const syncKeyboardClass = () => {
      if (window.innerWidth > 768) {
        document.body.classList.remove("ce-keyboard-open");
        return;
      }
      const activeEl = document.activeElement;
      const activeVisibleInput =
        isTextInputElement(activeEl) && !activeEl.closest(".ce-mobile-tab-pane.is-hidden");
      const vv = window.visualViewport;
      const viewportShrunk = vv ? window.innerHeight - vv.height > 140 : false;
      if (activeVisibleInput || viewportShrunk) {
        document.body.classList.add("ce-keyboard-open");
      } else {
        document.body.classList.remove("ce-keyboard-open");
      }
    };

    const handleFocusIn = (e) => {
      if (isTextInputElement(e.target)) {
        syncKeyboardClass();
      }
    };

    const handleFocusOut = () => {
      setTimeout(() => {
        syncKeyboardClass();
      }, 60);
    };

    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    window.visualViewport?.addEventListener("resize", syncKeyboardClass);
    window.addEventListener("resize", syncKeyboardClass);

    return () => {
      document.body.classList.remove("ce-keyboard-open");
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
      window.visualViewport?.removeEventListener("resize", syncKeyboardClass);
      window.removeEventListener("resize", syncKeyboardClass);
    };
  }, []);

  // Ensure hidden keep-alive tab inputs or route transitions never leave ce-keyboard-open stuck
  useEffect(() => {
    const activeEl = document.activeElement;
    if (activeEl instanceof HTMLElement && activeEl.closest(".ce-mobile-tab-pane.is-hidden")) {
      activeEl.blur();
    }
    const vv = window.visualViewport;
    const viewportShrunk = vv ? window.innerHeight - vv.height > 140 : false;
    if (!viewportShrunk) {
      document.body.classList.remove("ce-keyboard-open");
    }
  }, [location.pathname]);

  const handleMenuClick = (item) => {
    const isMobileViewport = typeof window !== "undefined" && window.innerWidth <= 768;
    const isAlreadyActive =
      item.isActive &&
      (location.pathname === item.path ||
        (item.id === "home" && (location.pathname === "/dashboard" || location.pathname === "/dashboard/feed")));

    if (isMobileViewport && isAlreadyActive) {
      window.dispatchEvent(new CustomEvent("ce:mobile-tab-reselect", { detail: { id: item.id, path: item.path } }));
      return;
    }

    if (isMobileViewport && document.activeElement instanceof HTMLElement && document.activeElement.closest(".ce-main-content")) {
      document.activeElement.blur();
      document.body.classList.remove("ce-keyboard-open");
    }

    setLocalActiveItem(item.id);
    const now = Date.now();
    if (item.id === "messages" && now - lastNavFetchAtRef.current.messages > 15000) {
      lastNavFetchAtRef.current.messages = now;
      fetchUnreadMessageCount();
    } else if (item.id === "notifications" && now - lastNavFetchAtRef.current.notifications > 15000) {
      lastNavFetchAtRef.current.notifications = now;
      fetchDbNotifications();
    }
    handleConfirmNavigate(item.path);
  };

  const getActiveItem = () => {
    const path = location.pathname;
    const searchParams = new URLSearchParams(location.search);
    const rawTab = activeTab || searchParams.get("tab") || "";

    if (path.startsWith("/u/") || path.startsWith("/profile") || rawTab === "profile") {
      return "profile";
    }
    if (path.startsWith("/editor")) {
      return "workspace";
    }
    if (path === "/admin") {
      return "admin";
    }

    // Check paths under /dashboard/
    if (path.startsWith("/dashboard/")) {
      const section = path.substring("/dashboard/".length);
      if (section === "feed" || !section) return "home";
      if (section === "progress" || section === "dashboard") return "dashboard";
      if (section === "following" || section === "explore") return "explore";
      if (section === "my-rooms" || section === "myrooms") return "myrooms";
      if (section === "rooms") return "rooms";
      if (section === "live-rooms") return "liverooms";
      if (section === "room-requests") return "room-requests";
      if (section === "messages") return "messages";
      if (section === "notifications") return "notifications";
      if (section === "settings") return "settings";
      if (section === "profile") return "profile";
      if (section === "cp") return "cp";
      if (section === "trust-safety" || section === "feed-action") return "trust-safety";
      if (section === "history" || section === "whiteboards" || section === "bookmarks") return section;
      if (section === "leaderboard") return "leaderboard";
      if (section === "achievements") return "achievements";
      if (section === "helpdesk") return "helpdesk";
      if (section === "planner") return "planner";
      return section;
    }

    if (rawTab) {
      if (rawTab === "feed") return "home";
      if (rawTab === "dashboard" || rawTab === "progress") return "dashboard";
      if (rawTab === "following" || rawTab === "explore") return "explore";
      if (rawTab === "myrooms") return "myrooms";
      if (rawTab === "rooms" || rawTab === "explore-rooms") return "rooms";
      if (rawTab === "liverooms" || rawTab === "live-rooms") return "liverooms";
      if (rawTab === "room-requests") return "room-requests";
      if (rawTab === "messages") return "messages";
      if (rawTab === "notifications") return "notifications";
      if (rawTab === "settings") return "settings";
      return rawTab;
    }

    if (path === "/dashboard") {
      return "home";
    }

    return "home";
  };

  const activeItem = localActiveItem || getActiveItem();
  const sidebarExpanded = isPinned || isHovered;

  useEffect(() => {
    if (["myrooms", "rooms", "liverooms", "room-requests"].includes(activeItem)) {
      setRoomsExpanded(true);
    }
  }, [activeItem]);

  const formatTime = (timeVal) => {
    if (!timeVal) return "";
    const date = new Date(timeVal);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getCursorColor = (name) => {
    const colors = ["#58A6FF", "#38bdf8", "#4ade80", "#fb923c", "#c084fc", "#f87171", "#fbbf24"];
    if (!name) return colors[0];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  // Onboarding app guide tour steps
  useEffect(() => {
    const onOpenRating = () => setIsRatingModalOpen(true);
    const onOpenGuide = () => triggerTourManual();
    const onTriggerLogout = () => handleLogout();
    window.addEventListener("ce-open-rating-modal", onOpenRating);
    window.addEventListener("ce-open-app-guide", onOpenGuide);
    window.addEventListener("ce-trigger-logout", onTriggerLogout);
    return () => {
      window.removeEventListener("ce-open-rating-modal", onOpenRating);
      window.removeEventListener("ce-open-app-guide", onOpenGuide);
      window.removeEventListener("ce-trigger-logout", onTriggerLogout);
    };
  }, []);

  const tourSteps = [
    {
      selector: ".topnav-brand-container",
      title: "🎨 Welcome to CodeExpo!",
      content: "This is your unified brand and workspace logo. Click here at any time to return to your main dashboard page.",
      position: "bottom"
    },
    {
      selector: ".ce-sidebar",
      title: "🧭 Navigational Sidebar",
      content: "Easily jump between active views: Dashboard, Network Feed, Explore Rooms, and Direct Messages. Hover to expand!",
      position: "right"
    },
    {
      selector: ".search-box",
      title: "🔍 Command Search Bar",
      content: "Find specific workspaces, users, or articles instantly. You can also open this by pressing Ctrl + K.",
      position: "bottom"
    },
    {
      selector: 'button[title="Notifications"]',
      title: "🔔 Real-time Notifications",
      content: "Stay updated on follower requests, workspace join invitations, likes, and comments from the developer feed.",
      position: "left"
    },
    {
      selector: ".user-profile-trigger",
      title: "⚡ Developer Profile Hub",
      content: "View your coding XP and rank level, check your earned badges, change UI themes, or sign out.",
      position: "left"
    }
  ];

  const roomTourSteps = [
    {
      selector: ".ce-room-info",
      title: "🏢 Live Collaborative Workspace",
      content: "You are now inside an active collaborative room! Here you can check the workspace title and copy the unique Room ID to share with teammates.",
      position: "bottom"
    },
    {
      selector: ".ce-nav-avatar-group",
      title: "👥 Active Collaborators",
      content: "See who else is active in this room. You can click the arrow to view profile details and check active developer presence.",
      position: "bottom"
    },
    {
      selector: ".ce-call-dropdown-wrapper, .active-call",
      title: "📞 Workspace Calls",
      content: "Instantly start or join high-quality audio or video calls with active participants right inside this workspace for quick meetings.",
      position: "bottom"
    },
    {
      selector: 'button[title="Share Room Invite"]',
      title: "🔗 Share Workspace Invite",
      content: "Click this to instantly copy a direct invite link to send to teammates for quick collaboration.",
      position: "bottom"
    },
    {
      selector: ".sidebar-tabs",
      title: "🧭 Sidebar Module Selector",
      content: "Toggle different sidebar utility panels here: File Explorer, Live Room Chat, Workspace Task Planner, or Workspace Settings.",
      position: "right"
    },
    {
      selector: ".ce-left-sidebar",
      title: "📁 Workspace File Explorer",
      content: "Browse project folder structures, open files, or right-click to add, rename, or delete items.",
      position: "right",
      triggerTab: "Explorer (Files)"
    },
    {
      selector: ".ce-left-sidebar",
      title: "📝 Workspace Markdown Notes",
      content: "Create and read shared documentation, notes, and guidelines written in Markdown for this workspace.",
      position: "right",
      triggerTab: "Notes"
    },
    {
      selector: ".ce-left-sidebar",
      title: "📈 Workspace Live Activity Feed",
      content: "View real-time notifications of changes, edits, and file updates made by teammates in the workspace.",
      position: "right",
      triggerTab: "Activity Feed"
    },
    {
      selector: ".ce-left-sidebar",
      title: "🕒 File Version History Timeline",
      content: "Access complete version history for files. Replay edit histories or compare differences side-by-side.",
      position: "right",
      triggerTab: "Version Timeline"
    },
    {
      selector: ".ce-left-sidebar",
      title: "⚙️ Workspace Settings",
      content: "Configure collaborative permissions, manage roles, mute status, or check details about this workspace room.",
      position: "right",
      triggerTab: "Settings"
    },
    {
      selector: ".monaco-pane",
      title: "💻 Real-time Code Editor",
      content: "Write code collaboratively with live cursor tracking, conflict-free sync (Yjs), and multi-file editing capabilities.",
      position: "right",
      triggerTab: "Explorer (Files)"
    },
    {
      selector: ".floating-whiteboard-btn",
      title: "🎨 Collaborative Whiteboard",
      content: "Click this floating button to toggle the collaborative canvas whiteboard! Draw shapes, type notes, and sketch diagrams with your team.",
      position: "left"
    },
    {
      selector: ".ce-btn-run",
      title: "⚡ Multi-Language Compiler",
      content: "Click here to run your program! The execution logs, standard inputs/outputs, and compilation details will show in the interactive console below.",
      position: "top"
    }
  ];

  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [tourMode, setTourMode] = useState("dashboard"); // "dashboard" or "room"
  const [highlightStyle, setHighlightStyle] = useState(null);
  const [cardStyle, setCardStyle] = useState({ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)" });

  useEffect(() => {
    if (user && (user.id || user._id)) {
      const userId = user.id || user._id;
      const isRoom = roomId && roomId !== "default";

      if (isRoom) {
        const roomTourSeen = localStorage.getItem(`ce_room_tour_seen_${userId}`);
        if (!roomTourSeen) {
          const timer = setTimeout(() => {
            setTourMode("room");
            setTourStep(0);
            setShowTour(true);
          }, 2000); // 2 second delay to let room view initialize
          return () => clearTimeout(timer);
        }
      } else {
        const tourSeen = localStorage.getItem(`ce_tour_seen_${userId}`);
        if (!tourSeen) {
          const timer = setTimeout(() => {
            setTourMode("dashboard");
            setTourStep(0);
            setShowTour(true);
          }, 1500);
          return () => clearTimeout(timer);
        }
      }
    }
  }, [user, roomId]);

  useEffect(() => {
    if (!showTour) return;

    // Trigger tab clicks programmatically when the tour step changes
    const currentSteps = tourMode === "room" ? roomTourSteps : tourSteps;
    const safeStepIdx = Math.min(tourStep, currentSteps.length - 1);
    const step = currentSteps[safeStepIdx];

    if (step && step.triggerTab) {
      const btn = document.querySelector(`button[title="${step.triggerTab}"]`);
      if (btn && !btn.classList.contains("active")) {
        btn.click();
      }
    }

    const updatePosition = () => {
      const currentStepsUpdate = tourMode === "room" ? roomTourSteps : tourSteps;
      const safeStepIdxUpdate = Math.min(tourStep, currentStepsUpdate.length - 1);
      const stepUpdate = currentStepsUpdate[safeStepIdxUpdate];
      if (!stepUpdate) return;

      const target = document.querySelector(stepUpdate.selector);
      if (target && target.getBoundingClientRect().width > 0) {
        const rect = target.getBoundingClientRect();

        // Update highlight box style
        setHighlightStyle({
          top: rect.top - 8,
          left: rect.left - 8,
          width: rect.width + 16,
          height: rect.height + 16,
          borderRadius: "12px",
          display: "block"
        });

        // Calculate card position
        const cardWidth = 320;
        const cardHeight = 180;
        let top = 0;
        let left = 0;

        if (stepUpdate.position === "bottom") {
          top = rect.bottom + 16;
          left = rect.left + rect.width / 2 - cardWidth / 2;
        } else if (stepUpdate.position === "right") {
          top = rect.top + rect.height / 2 - cardHeight / 2;
          left = rect.right + 16;
        } else if (stepUpdate.position === "left") {
          top = rect.top + rect.height / 2 - cardHeight / 2;
          left = rect.left - cardWidth - 16;
        } else {
          top = rect.top - cardHeight - 16;
          left = rect.left + rect.width / 2 - cardWidth / 2;
        }

        // Clamp inside viewport limits
        const margin = 16;
        left = Math.max(margin, Math.min(window.innerWidth - cardWidth - margin, left));
        top = Math.max(margin, Math.min(window.innerHeight - cardHeight - margin, top));

        setCardStyle({
          position: "fixed",
          top: `${top}px`,
          left: `${left}px`,
          transform: "none",
          width: `${cardWidth}px`
        });
      } else {
        // Fallback: Center card if selector not found or hidden
        setHighlightStyle({ display: "none" });
        setCardStyle({
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "340px"
        });
      }
    };

    // Delay updates by 150ms to allow tab opening transition to complete, ensuring precise positioning
    const timer = setTimeout(updatePosition, 150);

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition);
    };
  }, [showTour, tourStep, tourMode]);

  const handleNextStep = () => {
    const currentSteps = tourMode === "room" ? roomTourSteps : tourSteps;
    if (tourStep < currentSteps.length - 1) {
      setTourStep(prev => prev + 1);
    } else {
      completeTour();
    }
  };

  const handlePrevStep = () => {
    if (tourStep > 0) {
      setTourStep(prev => prev - 1);
    }
  };

  const skipTour = () => {
    completeTour();
  };

  const completeTour = () => {
    setShowTour(false);
    if (user) {
      const userId = user.id || user._id;
      const storageKey = tourMode === "room" ? `ce_room_tour_seen_${userId}` : `ce_tour_seen_${userId}`;
      localStorage.setItem(storageKey, "true");
    }
    // Restore Explorer tab as active when tour is closed/skipped
    if (tourMode === "room") {
      const explorerBtn = document.querySelector('button[title="Explorer (Files)"]');
      if (explorerBtn && !explorerBtn.classList.contains("active")) {
        explorerBtn.click();
      }
    }
  };

  const triggerTourManual = () => {
    setTourMode(roomId && roomId !== "default" ? "room" : "dashboard");
    setTourStep(0);
    setShowTour(true);
  };

  const renderNavBtn = (item, isSubItem = false) => {
    const Icon = item.icon;
    const isActive = activeItem === item.id;

    let badgeCount = 0;
    if (item.id === "messages") {
      badgeCount = unreadMessageCount;
    } else if (item.id === "notifications") {
      badgeCount = unreadNotifCount;
    } else if (item.id === "room-requests") {
      badgeCount = joinRequests.length;
    }

    const displayCount = badgeCount > 99 ? "99+" : badgeCount;

    return (
      <button
        key={item.id}
        onClick={() => handleMenuClick(item)}
        className={`sidebar-nav-btn ${isSubItem ? "sidebar-nav-sub-btn" : ""} ${isActive ? "active" : ""}`}
        data-tooltip={badgeCount > 0 ? `${item.label} (${badgeCount})` : item.label}
        title={!sidebarExpanded ? item.label : undefined}
      >
        <div className="sidebar-nav-icon-wrapper">
          <Icon size={isSubItem ? 17 : 18} className="sidebar-nav-icon-inner" />
          {!sidebarExpanded && badgeCount > 0 && (
            <span className="sidebar-icon-badge" aria-label={`${badgeCount} unread`}>
              {displayCount}
            </span>
          )}
        </div>
        <span className="btn-label">{item.label}</span>
        {sidebarExpanded && badgeCount > 0 && (
          <span className="sidebar-nav-row-badge" aria-label={`${badgeCount} unread`}>
            {displayCount}
          </span>
        )}
      </button>
    );
  };

  const renderDrawerNavBtn = (item, isSubItem = false) => {
    const Icon = item.icon;
    const isActive = activeItem === item.id;

    let badgeCount = 0;
    if (item.id === "messages") {
      badgeCount = unreadMessageCount;
    } else if (item.id === "notifications") {
      badgeCount = unreadNotifCount;
    } else if (item.id === "room-requests") {
      badgeCount = joinRequests.length;
    }

    const displayCount = badgeCount > 99 ? "99+" : badgeCount;

    return (
      <button
        key={item.id}
        onClick={() => {
          handleMenuClick(item);
        }}
        className={`drawer-nav-btn ${isSubItem ? "drawer-nav-sub-btn" : ""} ${isActive ? "active" : ""}`}
      >
        <div className="drawer-nav-icon-wrapper">
          <Icon size={isSubItem ? 17 : 18} />
          {badgeCount > 0 && (
            <span className="sidebar-icon-badge drawer-icon-badge" aria-label={`${badgeCount} unread`}>
              {displayCount}
            </span>
          )}
        </div>
        <span className="btn-label">{item.label}</span>
      </button>
    );
  };

  return (
    <div className={`ce-layout-wrapper ${theme} ${isFullscreen && roomId && roomId !== "default" ? "fullscreen-mode" : ""}`}>
      {/* TOP NAVIGATION BAR */}
      <header className={`ce-topnav ${roomId && roomId !== "default" ? "ce-topnav-room" : ""}`}>
        <div className="topnav-left">
          <button className="drawer-hamburger-btn" onClick={() => setIsDrawerOpen(!isDrawerOpen)} title="Open navigation">
            <Menu size={18} />
          </button>

          {(!roomId || roomId === "default") && (
            <div className="topnav-brand-container" onClick={() => handleConfirmNavigate("/dashboard")} style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", marginRight: "16px" }}>
              <Logo size={28} showText={true} />
            </div>
          )}

          {roomId && roomId !== "default" && (
            <div className="ce-room-info">
              <span className="ce-room-title">{roomTitle || "Workspace"}</span>
              {isPrivate !== undefined && (
                <span className={`ce-privacy-pill ce-room-meta-desktop ${isPrivate ? "private" : "public"}`} title={isPrivate ? "Private Room" : "Public Room"}>
                  {isPrivate ? <Lock size={11} /> : <Globe size={11} />}
                  <span>{isPrivate ? "Private" : "Public"}</span>
                </span>
              )}
              {isOwner && onEditRoom && (
                <button
                  type="button"
                  className="ce-edit-room-header-btn ce-room-meta-desktop"
                  onClick={onEditRoom}
                  title="Edit Workspace Title & Privacy"
                >
                  <Edit3 size={12} />
                  <span>Edit</span>
                </button>
              )}
              <div className="ce-nav-badge ce-room-meta-desktop" onClick={copyRoomId} title="Copy Room ID">
                <Hash size={12} />
                <span>{roomId}</span>
                {copiedId ? <Check size={12} className="text-success" style={{ marginLeft: "4px" }} /> : <Copy size={12} style={{ marginLeft: "4px" }} />}
              </div>
            </div>
          )}
        </div>

        <div className="topnav-center"></div>

        <div className="topnav-right">
          {roomId && roomId !== "default" && (
            <>
              <div className="ce-nav-status">
                <span className={`status-dot ${socketConnected ? "connected" : "disconnected"}`} />
                <span className="status-label">
                  {socketConnected ? "Live" : "Offline"}
                </span>
              </div>

              {(() => {
                const displayUsers = (uniqueUsers || []).filter(
                  (u) => u && u.username && u.username !== "User" && u.username !== "Browser Previewer" && !u.isPreview && u.isOnline !== false
                );
                const onlineCount = displayUsers.length;

                return (
                  <div
                    className="ce-nav-avatar-group"
                    style={{ position: "relative", cursor: "pointer" }}
                    onClick={() => setParticipantsDropdownOpen(!participantsDropdownOpen)}
                    title="Click to view online workspace participants"
                  >
                    <div className="ce-avatar-stack">
                      {displayUsers.slice(0, 3).map((u) => (
                        <div
                          key={u.socketId || u.userId || Math.random()}
                          className="ce-stacked-avatar"
                          style={{ backgroundColor: u?.avatar ? "transparent" : getCursorColor(u?.username || "User") }}
                          title={`${u?.username || "User"} (${u.isOnline !== false ? "Online" : "Offline"})`}
                        >
                          {u?.avatar ? (
                            <img src={u.avatar} alt={u.username || "User"} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                          ) : (
                            (u?.username || "U").charAt(0).toUpperCase()
                          )}
                          <span className={`avatar-online-dot ${u.isOnline !== false ? "online" : "offline"}`} />
                        </div>
                      ))}
                      {displayUsers.length > 3 && (
                        <div className="ce-stacked-avatar more-count">
                          +{displayUsers.length - 3}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="ce-avatar-arrow-btn"
                    >
                      <ChevronDown size={14} style={{ transform: participantsDropdownOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
                    </button>

                    {participantsDropdownOpen && (
                      <div className="ce-participants-dropdown" onClick={(e) => e.stopPropagation()}>
                        <div className="dropdown-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span>Participants</span>
                          <span className="online-count-badge">{onlineCount} Online</span>
                        </div>
                        <div className="dropdown-body" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                          {displayUsers.map((u) => (
                            <div key={u.socketId || u.userId || Math.random()} className="dropdown-user-item">
                              <div className="user-avatar-small" style={{ backgroundColor: u?.avatar ? "transparent" : getCursorColor(u?.username || "User"), position: "relative" }}>
                                {u?.avatar ? (
                                  <img src={u.avatar} alt={u.username || "User"} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                                ) : (
                                  (u?.username || "U").charAt(0).toUpperCase()
                                )}
                                <span className={`avatar-online-dot ${u.isOnline !== false ? "online" : "offline"}`} />
                              </div>
                              <span className="user-name" style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: "var(--ce-text)" }}>
                                {u?.username || "User"} {String(u?.userId) === String(user?.id || user?._id) ? "(you)" : ""}
                              </span>
                              <span className={`user-online-label ${u.isOnline !== false ? "online" : "offline"}`}>
                                {u.isOnline !== false ? "Online" : "Offline"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="ce-room-controls-row">
              {onJoinCall && (
                inCall ? (
                  <button
                    className="ce-nav-action-btn meeting-nav-btn active-call"
                    onClick={onLeaveCall}
                    title="In Meeting - Click to Open / Leave"
                  >
                    <span className="active-call-pulse-dot" />
                    <Video size={13} />
                    <span>In Meeting</span>
                  </button>
                ) : (
                  <button
                    className={`ce-nav-action-btn meeting-nav-btn ${activeCallUsers && activeCallUsers.length > 0 ? "call-in-progress" : ""}`}
                    onClick={() => onJoinCall("video")}
                    title="Google Meet Room - Join Workspace Meeting"
                  >
                    <Video size={13} />
                    <span>
                      {activeCallUsers && activeCallUsers.length > 0
                        ? `Join Meeting (${activeCallUsers.length})`
                        : "Meeting"}
                    </span>
                  </button>
                )
              )}

              <button
                type="button"
                className="ce-nav-action-btn invite-btn"
                onClick={onOpenInvite || copyRoomId}
                title="Invite Followers to Workspace"
              >
                <UserPlus size={13} />
                <span>Invite</span>
              </button>

              {/* WORKSPACE ACTIONS DROPDOWN (IMMEDIATELY TO THE RIGHT OF INVITE BUTTON) */}
              <WorkspaceActionsDropdown
                roomId={roomId}
                isOwner={isOwner}
                currentUserRole={currentUserRole}
                onCopyId={copyRoomId}
                onExitRoom={onExitRoom}
                onDeleteRoom={onDeleteRoom}
                tabs={tabs}
              />

              <div className="ce-room-meta-mobile">
                {isPrivate !== undefined && (
                  <span className={`ce-privacy-pill ${isPrivate ? "private" : "public"}`} title={isPrivate ? "Private Room" : "Public Room"}>
                    {isPrivate ? <Lock size={11} /> : <Globe size={11} />}
                    <span>{isPrivate ? "Private" : "Public"}</span>
                  </span>
                )}
                {isOwner && onEditRoom && (
                  <button
                    type="button"
                    className="ce-edit-room-header-btn"
                    onClick={onEditRoom}
                    title="Edit Workspace Title & Privacy"
                  >
                    <Edit3 size={12} />
                    <span>Edit</span>
                  </button>
                )}
                <div className="ce-nav-badge" onClick={copyRoomId} title="Copy Room ID">
                  <Hash size={12} />
                  <span>{roomId}</span>
                  {copiedId ? <Check size={12} className="text-success" style={{ marginLeft: "4px" }} /> : <Copy size={12} style={{ marginLeft: "4px" }} />}
                </div>
              </div>

              {onToggleRightSidebar && (
                <button
                  type="button"
                  className={`ce-nav-action-btn sidebar-toggle-nav-btn ${rightSidebarCollapsed ? "collapsed" : ""}`}
                  onClick={onToggleRightSidebar}
                  title={rightSidebarCollapsed ? "Show Chat & Participants Panel" : "Hide Chat & Participants Panel"}
                >
                  {rightSidebarCollapsed ? <PanelRightOpen size={14} /> : <PanelRightClose size={14} />}
                </button>
              )}

              {joinRequests.length > 0 && (
                <div className="topnav-btn warning-glow" title="Join Requests Pending" style={{ color: "var(--ce-danger)" }}>
                  <Layers size={15} />
                  <span className="notification-dot" />
                </div>
              )}
              </div>
            </>
          )}

          {/* TASK PLANNER BUTTON */}
          {!isRoomActive && (
            <button
              className={`topnav-btn topnav-planner-btn ${activeItem === "planner" ? "active" : ""}`}
              onClick={() => handleConfirmNavigate("/dashboard?tab=planner")}
              title="Task Planner"
              style={activeItem === "planner" ? { color: "var(--ce-primary)", backgroundColor: "var(--ce-hover)" } : {}}
            >
              <NotebookPen size={25} />
            </button>
          )}

          {/* SEARCH BOX */}
          {!isRoomActive && (
            <div ref={searchBoxRef} className="search-box">
              <Search size={14} className="search-icon" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onFocus={() => setIsSearchFocused(true)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search..."
              />
              <span className="search-shortcut-hint">
                Ctrl + K
              </span>

              {isSearchFocused && (
                <>
                  <div className="search-dropdown-overlay" onClick={() => setIsSearchFocused(false)} />
                  <div className="search-dropdown-panel">
                    {loadingSearchData ? (
                      <div className="dropdown-empty">Loading search items...</div>
                    ) : sections.length === 0 ? (
                      <div className="dropdown-empty">No results found for "{searchQuery}"</div>
                    ) : (
                      sections.map((section, secIdx) => (
                        <div key={secIdx} className="search-section">
                          <div className="search-section-header">{section.title}</div>
                          {section.items.map((item) => {
                            const Icon = item.icon || Code2;
                            const flatIndex = flatItems.findIndex(fi => fi.id === item.id);
                            const isSelected = flatIndex === selectedIndex;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                className={`search-result-item ${isSelected ? "selected" : ""}`}
                                onClick={() => handleItemClick(item)}
                                onMouseEnter={() => setSelectedIndex(flatIndex)}
                              >
                                {item.avatar !== undefined ? (
                                  <div className="user-avatar-small" style={{ backgroundColor: item.avatar ? "transparent" : getCursorColor(item.title), flexShrink: 0 }}>
                                    {item.avatar ? (
                                      <img src={item.avatar} alt={item.title} style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                                    ) : (
                                      item.title.charAt(0).toUpperCase()
                                    )}
                                  </div>
                                ) : (
                                  <span className="item-icon">
                                    <Icon size={14} />
                                  </span>
                                )}
                                <div className="item-content">
                                  <span className="item-title">{item.title}</span>
                                  <span className="item-subtitle">{item.subtitle}</span>
                                </div>
                                {item.badge && <span className="item-badge">{item.badge}</span>}
                              </button>
                            );
                          })}
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          <div
            className="topnav-bell-wrapper"
            onMouseEnter={() => setNotifDropdownOpen(true)}
            onMouseLeave={() => setNotifDropdownOpen(false)}
            style={{ position: "relative" }}
          >
            <button
              className="topnav-btn"
              onClick={() => {
                if (!roomId || roomId === "default") {
                  handleConfirmNavigate("/dashboard?tab=notifications");
                } else {
                  setNotifDropdownOpen(!notifDropdownOpen);
                }
              }}
              title="Notifications"
            >
              <Bell size={15} />
              {localNotifs.length > 0 && <span className="notification-dot"></span>}
            </button>

            {notifDropdownOpen && (
              <div className="ce-notifications-dropdown">
                <div className="dropdown-header">
                  <span>Recent Notifications</span>
                  {localNotifs.length > 0 && (
                    <button className="clear-all-btn" onClick={handleClearAll}>Clear</button>
                  )}
                </div>
                <div className="dropdown-body">
                  {localNotifs.length > 0 ? (
                    localNotifs.map((n) => (
                      <div key={n.id} className="dropdown-notif-item" style={{ flexDirection: "column", alignItems: "flex-start", gap: "6px" }}>
                        <div style={{ display: "flex", gap: "8px", width: "100%" }}>
                          <div className="notif-bullet" style={{ marginTop: "6px" }} />
                          <div className="notif-content" style={{ flex: 1 }}>
                            <p className="notif-text">{n.message}</p>
                            <span className="notif-time">{formatTime(n.time)}</span>
                          </div>
                        </div>
                        {n.type === "INVITE" && n.roomId && (
                          <div className="notif-invite-actions" style={{ display: "flex", gap: "8px", marginLeft: "14px", marginTop: "4px" }}>
                            <button
                              type="button"
                              className="ce-btn-invite-accept"
                              onClick={() => handleAcceptInvite(n.roomId, n.id)}
                              style={{
                                background: "var(--ce-success)",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "4px",
                                padding: "4px 8px",
                                fontSize: "0.68rem",
                                fontWeight: "700",
                                cursor: "pointer"
                              }}
                            >
                              Join Workspace
                            </button>
                            <button
                              type="button"
                              className="ce-btn-invite-ignore"
                              onClick={() => handleIgnoreInvite(n.id)}
                              style={{
                                background: "rgba(255, 255, 255, 0.08)",
                                border: "1px solid var(--ce-border)",
                                color: "var(--ce-text-muted)",
                                borderRadius: "4px",
                                padding: "4px 8px",
                                fontSize: "0.68rem",
                                fontWeight: "600",
                                cursor: "pointer"
                              }}
                            >
                              Ignore
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="dropdown-notif-empty">
                      <Bell size={18} className="empty-bell-icon" />
                      <span>No new notifications</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="user-dropdown" ref={profileDropdownRef}>
            <button
              type="button"
              className="user-profile-trigger"
              onClick={() => setProfileDropdownOpen(prev => !prev)}
              title={user?.username || "Developer"}
              aria-label="Toggle user profile menu"
              aria-haspopup="true"
              aria-expanded={profileDropdownOpen}
              style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
            >
              {user?.avatar ? (
                <img src={user.avatar} className="user-avatar-img" alt={user.username} />
              ) : (
                <span
                  className="user-avatar-initial"
                  style={{ backgroundColor: getAvatarColor(user?.username) }}
                >
                  {getAvatarInitial(user?.username)}
                </span>
              )}
            </button>
            {profileDropdownOpen && (
              <div className="dropdown-menu premium-menu">
                <div
                  className="dropdown-profile-header"
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    handleConfirmNavigate(user?.username ? `/u/${user.username}` : "/dashboard?tab=profile");
                  }}
                  title="View Profile"
                >
                  <div className="profile-header-top">
                    <div className="dropdown-avatar-wrapper" style={{ backgroundColor: user?.avatar ? "transparent" : getAvatarColor(user?.username) }}>
                      {user?.avatar ? (
                        <img src={user.avatar} alt={user.username} className="dropdown-avatar-img" />
                      ) : (
                        getAvatarInitial(user?.username)
                      )}
                    </div>
                    <div className="profile-header-info">
                      <span className="profile-header-username">@{user?.username || "developer"}</span>
                      <span className="profile-header-rank">{displayRank}</span>
                    </div>
                  </div>

                  {/* Slim Premium Progress Bar */}
                  <div className="dropdown-xp-progress">
                    <div className="dropdown-xp-bar-container">
                      <div className="dropdown-xp-bar" style={{ width: `${(displayXP % 100)}%` }} />
                    </div>
                    <div className="dropdown-xp-labels">
                      <span>Lvl {displayLevel}</span>
                      <span>{displayXP} XP</span>
                    </div>
                  </div>
                </div>

                <div className="dropdown-grid-menu">
                  <button onClick={() => { setProfileDropdownOpen(false); handleConfirmNavigate("/dashboard?tab=leaderboard"); }} className="grid-menu-item">
                    <div className="custom-leaderboard-graphic">
                      <Trophy size={20} className="trophy-main-icon" />
                      <div className="podium-container">
                        <div className="podium-bar bar-2">2</div>
                        <div className="podium-bar bar-1">1</div>
                        <div className="podium-bar bar-3">3</div>
                      </div>
                    </div>
                    <span className="grid-item-label">Leaderboard</span>
                  </button>

                  <button onClick={() => { setProfileDropdownOpen(false); handleConfirmNavigate("/dashboard?tab=achievements"); }} className="grid-menu-item">
                    <div className="custom-achievements-graphic">
                      <Award size={20} className="award-main-icon" />
                      <div className="progress-lines-container">
                        <div className="progress-line-row">
                          <span className="progress-badge badge-blue" />
                          <div className="progress-track"><div className="progress-fill fill-blue" style={{ width: "65%" }} /></div>
                        </div>
                        <div className="progress-line-row">
                          <span className="progress-badge badge-yellow" />
                          <div className="progress-track"><div className="progress-fill fill-yellow" style={{ width: "80%" }} /></div>
                        </div>
                      </div>
                    </div>
                    <span className="grid-item-label">Badges</span>
                  </button>

                  <button onClick={() => { setProfileDropdownOpen(false); handleConfirmNavigate("/dashboard?tab=subscription"); }} className="grid-menu-item">
                    <div className="custom-subscription-graphic">
                      <Gem size={20} className="gem-main-icon" />
                      <div className="premium-glow-container">
                        <span className="premium-badge-tag">PRO</span>
                      </div>
                    </div>
                    <span className="grid-item-label">Premium</span>
                  </button>
                </div>

                <div className="dropdown-list-menu">
                  <button onClick={() => { setProfileDropdownOpen(false); handleConfirmNavigate("/dashboard?tab=settings"); }} className="list-menu-item">
                    <Settings size={15} />
                    <span>Settings</span>
                  </button>

                  <button onClick={() => { setProfileDropdownOpen(false); handleConfirmNavigate("/dashboard?tab=helpdesk"); }} className="list-menu-item">
                    <HelpCircle size={15} />
                    <span>Help Desk</span>
                  </button>

                  <button onClick={() => { setProfileDropdownOpen(false); handleConfirmNavigate("/dashboard?tab=feed-action"); }} className="list-menu-item">
                    <ShieldAlert size={15} />
                    <span>Feed Action</span>
                  </button>

                  <div className="list-menu-item appearance-trigger">
                    {theme === "dark" ? <Moon size={15} /> : (theme === "light" ? <Sun size={15} /> : <Palette size={15} />)}
                    <span style={{ flex: 1 }}>Appearance: {theme === "system" ? "System" : (theme === "dark" ? "Dark" : "Light")}</span>
                    <ChevronDown size={12} style={{ transform: "rotate(-90deg)", color: "var(--ce-text-muted)", marginLeft: "auto" }} />

                    <div className="appearance-hover-submenu">
                      <button
                        onClick={(e) => { e.stopPropagation(); setTheme("system"); }}
                        className={`submenu-item ${theme === "system" ? "active" : ""}`}
                      >
                        <span className="item-label">System Default</span>
                        {theme === "system" && <Check size={14} className="active-check-icon" />}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setTheme("light"); }}
                        className={`submenu-item ${theme === "light" ? "active" : ""}`}
                      >
                        <span className="item-label">Light</span>
                        {theme === "light" && <Check size={14} className="active-check-icon" />}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setTheme("dark"); }}
                        className={`submenu-item ${theme === "dark" ? "active" : ""}`}
                      >
                        <span className="item-label">Dark</span>
                        {theme === "dark" && <Check size={14} className="active-check-icon" />}
                      </button>
                    </div>
                  </div>

                  <button onClick={() => { setProfileDropdownOpen(false); setIsRatingModalOpen(true); }} className="list-menu-item rating-btn">
                    <Star size={15} fill={userRating > 0 ? "currentColor" : "transparent"} style={{ color: "#f59e0b" }} />
                    <span>Rate Us</span>
                  </button>

                  <button onClick={() => { setProfileDropdownOpen(false); triggerTourManual(); }} className="list-menu-item">
                    <BookOpen size={15} style={{ color: "var(--ce-primary)" }} />
                    <span>App Guide</span>
                  </button>

                  <button onClick={() => { setProfileDropdownOpen(false); handleLogout(); }} className="list-menu-item logout-btn">
                    <LogOut size={15} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* CORE BODY AREA */}
      <div className="ce-layout-body">
        {/* COLLAPSIBLE SIDEBAR */}
        <aside
          className={`ce-sidebar ${isRoomActive ? "room-active" : (sidebarExpanded ? "expanded" : "collapsed")} ${isPinned ? "is-pinned" : "is-unpinned"}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Top Actions Row: + Create & Pin Button in one row */}
          <div className="sidebar-top-action-row">
            <button
              type="button"
              className="sidebar-create-btn"
              onClick={handleCreateClick}
              title="Create Workspace / Room"
              data-tooltip="Create Room"
            >
              <Plus size={15} strokeWidth={2.2} className="create-icon" />
              <span className="btn-label">Create</span>
            </button>
            <button
              className={`pin-btn ${isPinned ? "pinned" : ""}`}
              onClick={handlePinToggle}
              title={isPinned ? "Unpin Sidebar" : "Pin Sidebar"}
              aria-label={isPinned ? "Unpin Sidebar" : "Pin Sidebar"}
              aria-pressed={isPinned}
            >
              <Pin size={14} className="pin-icon" />
            </button>
          </div>

          {/* Scrollable Navigation Menu */}
          <nav className="sidebar-nav-menu">
            {/* PRIMARY: Home, Explore */}
            <div className="sidebar-nav-section">
              {primaryNavItems.map(item => renderNavBtn(item))}
            </div>

            {/* ROOMS GROUP */}
            <div className="sidebar-nav-section sidebar-nav-group">
              {sidebarExpanded ? (
                <div className="sidebar-group-header static">
                  <span className="sidebar-group-title">ROOMS</span>
                </div>
              ) : (
                <div className="sidebar-group-collapsed-divider" />
              )}
              <div className="sidebar-group-items">
                {roomsNavItems.map(item => renderNavBtn(item))}
              </div>
            </div>

            {/* NETWORK GROUP */}
            <div className="sidebar-nav-section sidebar-nav-group">
              {sidebarExpanded ? (
                <div className="sidebar-group-header static">
                  <span className="sidebar-group-title">NETWORK</span>
                </div>
              ) : (
                <div className="sidebar-group-collapsed-divider" />
              )}
              <div className="sidebar-group-items">
                {networkNavItems.map(item => renderNavBtn(item))}
              </div>
            </div>

            {/* DIVIDER */}
            <div className="sidebar-nav-divider" />

            {/* ACCOUNT & UTILITY: Profile, Settings, Admin */}
            <div className="sidebar-nav-section">
              {secondaryNavItems.map(item => renderNavBtn(item))}
            </div>
          </nav>

          {/* Custom MyVerse Square Box at the very bottom */}
          <div className="sidebar-footer-myverse-box">
            <button
              onClick={() => handleConfirmNavigate("/dashboard/cp")}
              className={`myverse-sidebar-card-btn ${activeItem === "cp" ? "active" : ""}`}
              data-tooltip="MyVerse"
            >
              <div className="myverse-card-icon-wrapper">
                <SquareCode size={18} />
              </div>
              <div className="myverse-card-info">
                <span className="btn-label myverse-title">MyVerse</span>
                <span className="btn-label myverse-subtitle">Workspace</span>
              </div>
              <ChevronRight size={15} className="myverse-card-chevron" />
            </button>
          </div>
        </aside>

        {/* PAGE CONTENT CONTAINER */}
        <main className={`ce-main-content ${isRoomActive ? "room-active" : (isPinned ? "sidebar-expanded" : "sidebar-collapsed")}`}>
          {children}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        className={`ce-mobile-bottom-nav ${isRoomActive ? "room-active" : ""}`}
        aria-label="Mobile navigation"
      >
        {[
          { id: "home", label: "Home", icon: Home, path: "/dashboard", isActive: activeItem === "home" },
          { id: "explore", label: "Explore", icon: Compass, path: "/dashboard/following", isActive: activeItem === "explore" },
          {
            id: "rooms",
            label: "Rooms",
            icon: LayoutGrid,
            path: "/dashboard/rooms",
            isActive: ["rooms", "myrooms", "liverooms", "room-requests"].includes(activeItem),
          },
          {
            id: "messages",
            label: "Messages",
            icon: MessageCircle,
            path: "/dashboard/messages",
            isActive: activeItem === "messages",
            badge: unreadMessageCount,
          },
          { id: "profile", label: "Profile", icon: User, path: "/dashboard/profile", isActive: activeItem === "profile" },
        ].map((item) => {
          const Icon = item.icon;
          const badgeCount = item.badge || 0;
          const displayBadge = badgeCount > 99 ? "99+" : badgeCount;
          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-btn ${item.isActive ? "active" : ""}`}
              aria-current={item.isActive ? "page" : undefined}
              onClick={() => handleMenuClick(item)}
            >
              <span className="mobile-nav-indicator" aria-hidden="true" />
              <span className="mobile-nav-icon-wrap">
                {item.id === "profile" && user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.username || "Profile"}
                    className={`mobile-nav-profile-avatar ${item.isActive ? "active" : ""}`}
                    decoding="async"
                  />
                ) : (
                  <Icon
                    size={20}
                    strokeWidth={item.isActive ? 2.25 : 1.85}
                    fill="none"
                  />
                )}
                {badgeCount > 0 && (
                  <span className="mobile-nav-badge" aria-label={`${badgeCount} unread`}>
                    {displayBadge}
                  </span>
                )}
              </span>
              <span className="mobile-nav-label">{item.label}</span>
            </button>
          );
        })}
      </nav>


      {/* TABLET/MOBILE SIDE DRAWER OVERLAY */}
      {isDrawerOpen && (
        <div className="ce-drawer-overlay" onClick={() => setIsDrawerOpen(false)} />
      )}

      {/* TABLET/MOBILE SIDE DRAWER OVERLAY & SIDEBAR */}
      <div className={`ce-drawer-overlay ${isDrawerOpen ? "open" : ""}`} onClick={() => setIsDrawerOpen(false)} />
      <aside className={`ce-drawer-sidebar ${isDrawerOpen ? "open" : ""}`}>
        <div className="drawer-header-menu">
          <Logo size={28} showText={true} className="ce-brand" />
          <button
            className="drawer-close-menu-btn"
            onClick={() => setIsDrawerOpen(false)}
            title="Close navigation"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {/* + Create in Drawer */}
        <div className="drawer-create-container" style={{ padding: "12px 12px 4px 12px" }}>
          <button
            type="button"
            className="drawer-create-btn"
            onClick={handleCreateClick}
          >
            <Plus size={18} />
            <span>Create</span>
          </button>
        </div>

        <nav className="drawer-nav-menu">
          {/* Primary */}
          <div className="drawer-nav-section">
            {primaryNavItems.map(item => renderDrawerNavBtn(item))}
          </div>

          {/* Rooms Group */}
          <div className="drawer-nav-section drawer-nav-group">
            <div className="drawer-group-header static" style={{ padding: "10px 16px 4px 16px" }}>
              <span className="drawer-group-title" style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--ce-text-muted)", letterSpacing: "0.08em" }}>ROOMS</span>
            </div>
            <div className="drawer-group-items">
              {roomsNavItems.map(item => renderDrawerNavBtn(item))}
            </div>
          </div>

          {/* Network Group */}
          <div className="drawer-nav-section drawer-nav-group">
            <div className="drawer-group-header static" style={{ padding: "10px 16px 4px 16px" }}>
              <span className="drawer-group-title" style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--ce-text-muted)", letterSpacing: "0.08em" }}>NETWORK</span>
            </div>
            <div className="drawer-group-items">
              {networkNavItems.map(item => renderDrawerNavBtn(item))}
            </div>
          </div>

          {/* Divider */}
          <div className="drawer-nav-divider" style={{ height: "1px", background: "var(--ce-border)", margin: "6px 12px" }} />

          {/* Account & Settings */}
          <div className="drawer-nav-section">
            {secondaryNavItems.map(item => renderDrawerNavBtn(item))}
            <button
              onClick={() => {
                handleConfirmNavigate("/dashboard/cp");
              }}
              className={`drawer-nav-btn ${activeItem === "cp" ? "active" : ""}`}
            >
              <div className="drawer-nav-icon-wrapper">
                <SquareCode size={18} />
              </div>
              <span className="btn-label">MyVerse</span>
            </button>
          </div>
        </nav>

        <div className="drawer-footer" style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <button
            className="drawer-nav-btn"
            onClick={() => {
              setIsDrawerOpen(false);
              setIsRatingModalOpen(true);
            }}
            style={{ color: "#f59e0b" }}
          >
            <div className="drawer-nav-icon-wrapper">
              <Star size={18} fill={userRating > 0 ? "#f59e0b" : "transparent"} />
            </div>
            <span className="btn-label" style={{ fontWeight: 600 }}>Rate Us ★</span>
          </button>
          <button className="drawer-nav-btn" onClick={() => {
            setIsDrawerOpen(false);
            handleLogout();
          }}>
            <div className="drawer-nav-icon-wrapper">
              <LogOut size={18} />
            </div>
            <span className="btn-label">Logout</span>
          </button>
        </div>
      </aside>

      {/* Website Rating & Review Modal */}
      {isRatingModalOpen && (
        <div
          className="ce-modal-overlay ce-rating-modal-overlay"
          style={{ zIndex: 99999 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsRatingModalOpen(false);
          }}
        >
          <div className="ce-modal-card ce-rating-modal-card" style={{ maxWidth: "500px", width: "90%", maxHeight: "85vh", display: "flex", flexDirection: "column", background: "var(--ce-bg-card)", border: "1px solid var(--ce-border)", color: "var(--ce-text)" }}>
            <div className="ce-rating-modal-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--ce-border)", paddingBottom: "12px", marginBottom: "16px" }}>
              <button
                type="button"
                className="ce-rating-mobile-back"
                onClick={() => setIsRatingModalOpen(false)}
                aria-label="Go back"
              >
                <ArrowLeft size={16} />
                <span>Back</span>
              </button>
              <h2 className="ce-rating-modal-title" style={{ fontSize: "1.2rem", fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: "8px", color: "var(--ce-text)" }}>
                <Star size={16} style={{ color: "#f59e0b" }} fill="#f59e0b" />
                <span>Rate CodeExpo Platform</span>
              </h2>
              <button
                type="button"
                className="ce-rating-desktop-close"
                onClick={() => setIsRatingModalOpen(false)}
                style={{ background: "transparent", border: "none", color: "var(--ce-text-muted)", cursor: "pointer", display: "flex", alignItems: "center" }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="rating-modal-scroll-body" style={{ overflowY: "auto", flex: 1, paddingRight: "4px" }}>
              {/* Average Score Header */}
              <div className="ce-rating-summary-card" style={{ display: "flex", alignItems: "center", gap: "16px", backgroundColor: "rgba(255, 255, 255, 0.03)", padding: "12px 16px", borderRadius: "8px", marginBottom: "20px", border: "1px solid var(--ce-border)" }}>
                <div className="ce-rating-score-value" style={{ fontSize: "2rem", fontWeight: 800, color: "#f59e0b", lineHeight: 1 }}>
                  {averageRating > 0 ? averageRating : "N/A"}
                </div>
                <div className="ce-rating-summary-meta">
                  <div className="ce-rating-summary-stars" style={{ display: "flex", gap: "2px", marginBottom: "2px" }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} style={{ color: star <= Math.round(averageRating) ? "#f59e0b" : "var(--ce-text-muted)", fontSize: "1.1rem" }}>
                        ★
                      </span>
                    ))}
                  </div>
                  <div className="ce-rating-summary-count" style={{ fontSize: "0.75rem", color: "var(--ce-text-muted)" }}>
                    Overall rating ({ratingsCount} review{ratingsCount === 1 ? "" : "s"})
                  </div>
                </div>
              </div>

              {/* Submitting form */}
              <form className="ce-rating-form-card" onSubmit={handleSubmitRating} style={{ marginBottom: "24px", paddingBottom: "20px", borderBottom: "1px solid var(--ce-border)" }}>
                <h3 className="ce-rating-section-heading" style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "8px", color: "var(--ce-text)" }}>Your Review</h3>

                {/* Stars select */}
                <div className="ce-rating-stars-row" style={{ display: "flex", gap: "6px", marginBottom: "16px", alignItems: "center" }}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const fillStar = hoverRating ? star <= hoverRating : star <= userRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        className={`ce-rating-star-btn ${fillStar ? "filled" : ""}`}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setUserRating(star)}
                        aria-label={`Rate ${star} star${star === 1 ? "" : "s"}`}
                        style={{
                          background: "transparent",
                          border: "none",
                          fontSize: "1.75rem",
                          cursor: "pointer",
                          padding: 0,
                          color: fillStar ? "#f59e0b" : "var(--ce-text-muted)",
                          transition: "transform 0.1s, color 0.1s"
                        }}
                      >
                        ★
                      </button>
                    );
                  })}
                  {userRating > 0 && (
                    <span className="ce-rating-selected-text" style={{ fontSize: "0.8rem", color: "var(--ce-text-muted)", marginLeft: "8px" }}>
                      ({userRating} out of 5 stars)
                    </span>
                  )}
                </div>

                <div className="setting-group ce-rating-comment-group" style={{ marginBottom: "16px" }}>
                  <label style={{ fontSize: "0.8rem", display: "block", marginBottom: "6px", color: "var(--ce-text)" }}>Review Comment (Optional)</label>
                  <textarea
                    className="ce-rating-textarea"
                    value={ratingComment}
                    onChange={(e) => setRatingComment(e.target.value)}
                    placeholder="Tell us what you like or how we can improve the platform..."
                    style={{
                      width: "100%",
                      height: "70px",
                      background: "rgba(0, 0, 0, 0.2)",
                      border: "1px solid var(--ce-border)",
                      borderRadius: "6px",
                      padding: "8px 12px",
                      color: "var(--ce-text)",
                      fontSize: "0.85rem",
                      resize: "none",
                      fontFamily: "inherit"
                    }}
                  />
                </div>

                <button
                  type="submit"
                  className="ce-btn-primary ce-rating-submit-btn"
                  disabled={isSubmittingRating || userRating === 0}
                  style={{
                    width: "100%",
                    padding: "8px",
                    fontSize: "0.85rem",
                    background: "var(--ce-accent)",
                    color: "#000000",
                    fontWeight: 700,
                    border: "none",
                    borderRadius: "6px",
                    cursor: userRating === 0 ? "not-allowed" : "pointer",
                    opacity: userRating === 0 ? 0.6 : 1
                  }}
                >
                  {isSubmittingRating ? "Submitting..." : "Submit Rating"}
                </button>
              </form>

              {/* Ratings list / Reviews */}
              <div className="ce-rating-reviews-section">
                <h3 className="ce-rating-section-heading" style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "12px", color: "var(--ce-text)" }}>
                  User Feedback ({ratingsList.length})
                </h3>

                {ratingsList.length > 0 ? (
                  <div className="ce-rating-reviews-list" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {ratingsList.map((rev) => (
                      <div className="ce-rating-review-card" key={rev._id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)", paddingBottom: "12px" }}>
                        <div className="ce-rating-review-top" style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                          <div className="ce-rating-review-user" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span className="ce-rating-review-username" style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--ce-text)" }}>
                              {rev.user?.username || "Developer"}
                            </span>
                            <div className="ce-rating-review-stars" style={{ display: "flex", gap: "1px" }}>
                              {[1, 2, 3, 4, 5].map((star) => (
                                <span key={star} style={{ color: star <= rev.rating ? "#f59e0b" : "var(--ce-text-muted)", fontSize: "0.75rem" }}>
                                  ★
                                </span>
                              ))}
                            </div>
                          </div>
                          <span className="ce-rating-review-date" style={{ fontSize: "0.7rem", color: "var(--ce-text-muted)" }}>
                            {new Date(rev.updatedAt || rev.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        {rev.comment && (
                          <p className="ce-rating-review-comment" style={{ fontSize: "0.8rem", color: "var(--ce-text-muted)", margin: "4px 0 0 0", lineHeight: "1.4" }}>
                            {rev.comment}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="ce-rating-empty-state" style={{ textAlign: "center", padding: "16px 0", color: "var(--ce-text-muted)", fontSize: "0.8rem" }}>
                    No reviews submitted yet for the platform.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Local layout Toast Alert */}
      {toastMessage && (
        <div className="ce-global-notification-toast" style={{ zIndex: 999999 }}>
          <Star size={14} className="toast-spark" style={{ color: "#f59e0b" }} fill="#f59e0b" />
          <span style={{ marginRight: "8px" }}>{toastMessage}</span>
          <button
            onClick={() => setToastMessage("")}
            className="toast-close-btn"
            title="Dismiss"
            style={{
              background: "transparent",
              border: "none",
              color: "var(--ce-text-muted)",
              cursor: "pointer",
              padding: "2px",
              display: "flex",
              alignItems: "center"
            }}
          >
            <X size={12} />
          </button>
        </div>
      )}

      {/* Onboarding App Tour overlay, highlight portal, and gliding details card */}
      {showTour && (
        <>
          <div className="ce-tour-overlay" onClick={skipTour} />
          {highlightStyle && highlightStyle.display !== "none" && (
            <div className="ce-tour-highlight" style={highlightStyle} />
          )}
          <div className="ce-tour-card" style={cardStyle}>
            <div className="ce-tour-card-header">
              <h3>{(tourMode === "room" ? roomTourSteps : tourSteps)[tourStep]?.title}</h3>
              <button className="ce-tour-close-btn" onClick={skipTour} title="Skip Tour">
                <X size={16} />
              </button>
            </div>
            <div className="ce-tour-card-body">
              <p>{(tourMode === "room" ? roomTourSteps : tourSteps)[tourStep]?.content}</p>
            </div>
            <div className="ce-tour-card-footer">
              <button className="ce-tour-skip-link" onClick={skipTour}>
                Skip Tour
              </button>
              <div className="ce-tour-nav-buttons">
                {tourStep > 0 && (
                  <button className="ce-tour-btn secondary" onClick={handlePrevStep}>
                    Back
                  </button>
                )}
                <button className="ce-tour-btn primary" onClick={handleNextStep}>
                  {tourStep === (tourMode === "room" ? roomTourSteps : tourSteps).length - 1 ? "Finish" : "Next"}
                </button>
              </div>
            </div>
            <div className="ce-tour-progress-dots">
              {(tourMode === "room" ? roomTourSteps : tourSteps).map((_, idx) => (
                <span
                  key={idx}
                  className={`ce-tour-dot ${idx === tourStep ? "active" : ""}`}
                  onClick={() => setTourStep(idx)}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

