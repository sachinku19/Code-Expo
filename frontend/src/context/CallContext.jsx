/* eslint-disable react-refresh/only-export-components, react-hooks/set-state-in-effect */
import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "./AuthContext";
import socket from "../socket/socket";
import { sendDirectMessage } from "../services/directMessageService";
import { WebRTCManager } from "../utils/webrtcManager";

class CallSoundSynthesizer {
  constructor() {
    this.audioCtx = null;
    this.ringbackInterval = null;
    this.incomingInterval = null;
    this.activeNodes = [];
  }

  init() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  }

  // Dial tone for caller ("trun trun" sound on repeat)
  playTrunTrun() {
    this.stopAll();
    this.init();

    const playPulse = () => {
      if (!this.audioCtx) return;
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume();
      }
      const now = this.audioCtx.currentTime;

      // Pulse 1: "trun" (mixed frequencies for realistic phone dial tone sound)
      this.createDualTone(400, 450, now, 0.35);

      // Pulse 2: "trun" (after 0.5s)
      this.createDualTone(400, 450, now + 0.5, 0.35);
    };

    playPulse();
    this.ringbackInterval = setInterval(playPulse, 2600);
  }

  createDualTone(f1, f2, startTime, duration) {
    if (!this.audioCtx) return;
    try {
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();

      osc1.frequency.setValueAtTime(f1, startTime);
      osc2.frequency.setValueAtTime(f2, startTime);

      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.08, startTime + 0.05); // pleasant low volume
      gainNode.gain.setValueAtTime(0.08, startTime + duration - 0.05);
      gainNode.gain.linearRampToValueAtTime(0, startTime + duration);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration);
      osc2.stop(startTime + duration);

      this.activeNodes.push(osc1, osc2, gainNode);
    } catch (e) {
      console.warn("Could not create synthesized dial tone node:", e);
    }
  }

  // Ringtone for receiver (incoming call chime)
  playIncomingRing() {
    this.stopAll();
    this.init();

    const playRing = () => {
      if (!this.audioCtx) return;
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume();
      }
      const now = this.audioCtx.currentTime;

      // WhatsApp-style electronic chime melody
      this.createMelodicRing(now, 0.35, 880);
      this.createMelodicRing(now + 0.45, 0.35, 980);
    };

    playRing();
    this.incomingInterval = setInterval(playRing, 2200);
  }

  createMelodicRing(startTime, duration, freq) {
    if (!this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);

      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.08, startTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);

      this.activeNodes.push(osc, gainNode);
    } catch (e) {
      console.warn("Could not create synthesized ringtone node:", e);
    }
  }

  stopAll() {
    if (this.ringbackInterval) {
      clearInterval(this.ringbackInterval);
      this.ringbackInterval = null;
    }
    if (this.incomingInterval) {
      clearInterval(this.incomingInterval);
      this.incomingInterval = null;
    }
    this.activeNodes.forEach(node => {
      try {
        node.disconnect();
      } catch (e) { }
    });
    this.activeNodes = [];
  }
}

const callSynth = new CallSoundSynthesizer();

const CallContext = createContext(null);

export const useCall = () => useContext(CallContext);

export function CallProvider({ children }) {
  const { user } = useAuth();
  const currentUserId = user?.id || user?._id;

  const [activeCall, setActiveCall] = useState(null); // null or { callId, type, status: 'incoming'|'calling'|'ringing'|'connecting'|'connected'|'reconnecting'|'ended', partner, caller, connectedMembers }
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({}); // socketId -> { stream, username, userId, avatar, isMuted, isCameraOff, isHandRaised, connectionState }
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callTheme, setCallTheme] = useState("glassmorphism");
  const [callDuration, setCallDuration] = useState(0);
  const [isCallMinimized, setIsCallMinimized] = useState(false);
  const [callSize, setCallSize] = useState("compressed");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [callError, setCallError] = useState("");
  const [networkQuality, setNetworkQuality] = useState("good");
  const [facingMode, setFacingMode] = useState("user");
  const [activeSpeakerId, setActiveSpeakerId] = useState(null);

  // Media device lists & selection
  const [audioDevices, setAudioDevices] = useState([]);
  const [videoDevices, setVideoDevices] = useState([]);
  const [speakerDevices, setSpeakerDevices] = useState([]);
  const [selectedAudioId, setSelectedAudioId] = useState("");
  const [selectedVideoId, setSelectedVideoId] = useState("");
  const [selectedSpeakerId, setSelectedSpeakerId] = useState("");

  // Google Meet / group UI states (preserved for backward compatibility)
  const [preCallModal, setPreCallModal] = useState(null);
  const [declinedCallIds, setDeclinedCallIds] = useState(new Set());
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isScreenSharing] = useState(false);
  const [inCallMessages, setInCallMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeDrawer, setActiveDrawer] = useState(null);

  const localStreamRef = useRef(null);
  const activeCallRef = useRef(null);
  const callStartTimeRef = useRef(null);
  const callEndTimerRef = useRef(null);
  const errorTimerRef = useRef(null);
  const webrtcRef = useRef(null);

  useEffect(() => {
    activeCallRef.current = activeCall;
  }, [activeCall]);

  const showTransientError = useCallback((msg) => {
    if (!msg) return;
    setCallError(msg);
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    errorTimerRef.current = setTimeout(() => setCallError(""), 4500);
  }, []);

  const clearCallError = useCallback(() => {
    setCallError("");
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
  }, []);

  // Enumerate audio/video/speaker devices
  const refreshMediaDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      setAudioDevices(devices.filter((d) => d.kind === "audioinput"));
      setVideoDevices(devices.filter((d) => d.kind === "videoinput"));
      setSpeakerDevices(devices.filter((d) => d.kind === "audiooutput"));
    } catch {
      // Ignore device enumeration errors
    }
  }, []);

  // Lazily initialize WebRTCManager singleton
  const getWebRTCManager = useCallback(() => {
    if (webrtcRef.current) return webrtcRef.current;

    webrtcRef.current = new WebRTCManager({
      socket,
      onRemoteTrack: (targetSocketId, stream, meta) => {
        setRemoteStreams((prev) => ({
          ...prev,
          [targetSocketId]: {
            ...prev[targetSocketId],
            stream,
            username: meta?.username || prev[targetSocketId]?.username || "Participant",
            userId: meta?.userId || prev[targetSocketId]?.userId || "",
            avatar: meta?.avatar || prev[targetSocketId]?.avatar || "",
          },
        }));

        // Transition call to connected as soon as first remote track arrives
        setActiveCall((prev) => {
          if (!prev || prev.status === "connected") return prev;
          if (!callStartTimeRef.current) callStartTimeRef.current = Date.now();
          return { ...prev, status: "connected" };
        });
      },
      onPeerStateChange: (targetSocketId, connState) => {
        setRemoteStreams((prev) => {
          if (!prev[targetSocketId]) return prev;
          return {
            ...prev,
            [targetSocketId]: { ...prev[targetSocketId], connectionState: connState },
          };
        });

        setActiveCall((prev) => {
          if (!prev) return prev;
          if (connState === "connected") {
            if (!callStartTimeRef.current) callStartTimeRef.current = Date.now();
            return prev.status === "connected" ? prev : { ...prev, status: "connected" };
          }
          if (connState === "reconnecting" || connState === "disconnected") {
            return prev.status === "connected" ? { ...prev, status: "reconnecting" } : prev;
          }
          return prev;
        });
      },
      onPeerRemoved: (targetSocketId) => {
        setRemoteStreams((prev) => {
          if (!prev[targetSocketId]) return prev;
          const updated = { ...prev };
          delete updated[targetSocketId];
          return updated;
        });
      },
      onNetworkQuality: (_targetSocketId, quality) => {
        setNetworkQuality(quality);
      },
    });
    return webrtcRef.current;
  }, []);

  const saveCallLog = useCallback(async (status, finalDuration = 0) => {
    try {
      const activeCallVal = activeCallRef.current;
      if (!activeCallVal || !activeCallVal.partner) return;
      const isCaller = String(activeCallVal.caller?._id) === String(currentUserId);
      if (!isCaller) return;

      const recipientId = activeCallVal.partner._id || activeCallVal.partner.id;
      if (!recipientId) return;

      const payload = {
        callType: activeCallVal.type,
        status,
        duration: finalDuration,
      };
      await sendDirectMessage(recipientId, JSON.stringify(payload), "call");
    } catch (err) {
      console.error("Error saving call history message:", err);
    }
  }, [currentUserId]);

  // Accurate Call Duration Timer (pauses only before connected, keeps counting across brief reconnecting)
  useEffect(() => {
    let timer;
    if (activeCall && (activeCall.status === "connected" || activeCall.status === "reconnecting")) {
      timer = setInterval(() => {
        if (callStartTimeRef.current) {
          setCallDuration(Math.floor((Date.now() - callStartTimeRef.current) / 1000));
        } else {
          setCallDuration((prev) => prev + 1);
        }
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [activeCall?.status]);

  // Real-time Active Speaker Detection across local & remote audio tracks
  useEffect(() => {
    if (!activeCall || activeCall.status !== "connected") {
      setActiveSpeakerId(null);
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    let audioCtx;
    const analysers = [];

    try {
      audioCtx = new AudioCtx();
      const registerStream = (id, stream) => {
        if (!stream || stream.getAudioTracks().length === 0) return;
        try {
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          analysers.push({ id, analyser, data: new Uint8Array(analyser.frequencyBinCount), source });
        } catch {
          // Ignore un-analysable stream
        }
      };

      if (!isMuted && localStreamRef.current) {
        registerStream(String(currentUserId || "local"), localStreamRef.current);
      }
      Object.entries(remoteStreams).forEach(([socketId, feed]) => {
        if (!feed?.isMuted && feed?.stream) {
          registerStream(String(feed.userId || socketId), feed.stream);
        }
      });

      const poll = setInterval(() => {
        let topId = null;
        let topLevel = 18; // noise floor threshold
        for (const item of analysers) {
          item.analyser.getByteFrequencyData(item.data);
          let sum = 0;
          for (let i = 0; i < item.data.length; i++) sum += item.data[i];
          const avg = sum / item.data.length;
          if (avg > topLevel) {
            topLevel = avg;
            topId = item.id;
          }
        }
        setActiveSpeakerId((prev) => (prev === topId ? prev : topId));
      }, 300);

      return () => {
        clearInterval(poll);
        analysers.forEach((a) => {
          try {
            a.source.disconnect();
            a.analyser.disconnect();
          } catch { }
        });
        audioCtx.close().catch(() => {});
      };
    } catch {
      return undefined;
    }
  }, [activeCall?.status, remoteStreams, isMuted, currentUserId]);

  const cleanUpAllCallConnections = useCallback(() => {
    callSynth.stopAll();
    if (webrtcRef.current) {
      webrtcRef.current.closeAll();
    }
    setRemoteStreams({});
  }, []);

  const stopLocalStream = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch { }
      });
      localStreamRef.current = null;
    }
    setLocalStream(null);
  }, []);

  const resetCallState = useCallback(() => {
    if (callEndTimerRef.current) {
      clearTimeout(callEndTimerRef.current);
      callEndTimerRef.current = null;
    }
    stopLocalStream();
    cleanUpAllCallConnections();
    callStartTimeRef.current = null;
    setActiveCall(null);
    setIsMuted(false);
    setIsVideoOff(false);
    setIsHandRaised(false);
    setIsFullscreen(false);
    setActiveSpeakerId(null);
    setInCallMessages([]);
    setUnreadCount(0);
    setActiveDrawer(null);
  }, [stopLocalStream, cleanUpAllCallConnections]);

  const startLocalStream = useCallback(async (type, overrides = {}) => {
    try {
      const audioConstraints = {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        ...(overrides.audioDeviceId || selectedAudioId ? { deviceId: { exact: overrides.audioDeviceId || selectedAudioId } } : {}),
      };

      const videoConstraints =
        type === "video"
          ? {
              width: { ideal: 1280, max: 1920 },
              height: { ideal: 720, max: 1080 },
              frameRate: { ideal: 30, max: 30 },
              ...(overrides.videoDeviceId || selectedVideoId
                ? { deviceId: { exact: overrides.videoDeviceId || selectedVideoId } }
                : { facingMode: overrides.facingMode || facingMode }),
            }
          : false;

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: audioConstraints,
          video: videoConstraints,
        });
      } catch (primaryErr) {
        // Fallback: if video camera permission/hardware fails on a video call, try audio-only
        if (type === "video") {
          console.warn("[WebRTC] Video capture failed, falling back to audio-only:", primaryErr?.message);
          try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints, video: false });
            setIsVideoOff(true);
            showTransientError("Camera unavailable or denied. Continuing with audio only.");
          } catch (audioErr) {
            showTransientError("Microphone permission denied or device unavailable.");
            return null;
          }
        } else {
          showTransientError("Microphone permission denied or device unavailable.");
          return null;
        }
      }

      // Listen for unexpected camera/mic hardware unplug
      stream.getTracks().forEach((track) => {
        track.onended = () => {
          if (track.kind === "video" && activeCallRef.current) {
            setIsVideoOff(true);
            showTransientError("Camera was disconnected.");
          }
        };
      });

      setLocalStream(stream);
      localStreamRef.current = stream;
      refreshMediaDevices();
      return stream;
    } catch (err) {
      console.warn("Could not access media devices:", err);
      showTransientError("Unable to access microphone/camera.");
      return null;
    }
  }, [selectedAudioId, selectedVideoId, facingMode, refreshMediaDevices, showTransientError]);

  const toggleMute = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const newMuted = !isMuted;
    stream.getAudioTracks().forEach((track) => {
      track.enabled = !newMuted;
    });
    setIsMuted(newMuted);

    const targetId = activeCallRef.current?.partner?._id || activeCallRef.current?.partner?.id;
    if (targetId) {
      socket.emit("toggle-media", {
        roomId: targetId,
        isMuted: newMuted,
        isCameraOff: isVideoOff,
        isHandRaised,
      });
    }
  }, [isMuted, isVideoOff, isHandRaised]);

  const toggleVideo = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const newVideoOff = !isVideoOff;
    stream.getVideoTracks().forEach((track) => {
      track.enabled = !newVideoOff;
    });
    setIsVideoOff(newVideoOff);

    const targetId = activeCallRef.current?.partner?._id || activeCallRef.current?.partner?.id;
    if (targetId) {
      socket.emit("toggle-media", {
        roomId: targetId,
        isMuted,
        isCameraOff: newVideoOff,
        isHandRaised,
      });
    }
  }, [isMuted, isVideoOff, isHandRaised]);

  const switchCamera = useCallback(async () => {
    if (!localStreamRef.current || activeCallRef.current?.type !== "video") return;
    const prevMode = facingMode;
    const nextMode = prevMode === "user" ? "environment" : "user";

    // Release active camera track FIRST so Android WebView/Chrome unlocks the hardware camera
    const oldVideoTracks = localStreamRef.current.getVideoTracks();
    const currentDeviceId = oldVideoTracks[0]?.getSettings?.()?.deviceId || selectedVideoId || "";
    oldVideoTracks.forEach((t) => {
      localStreamRef.current.removeTrack(t);
      t.stop();
    });

    const acquireCameraStream = async (mode, preferDeviceId) => {
      // 1. Try exact facingMode first (works on mobile browsers that honor facingMode)
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { exact: mode }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch (_) {}

      // 2. Enumerate video devices & match by label or pick the other camera
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cams = devices.filter((d) => d.kind === "videoinput");
        setVideoDevices(cams);
        if (cams.length > 1) {
          const isBackRegex = /back|rear|environment|world|trás|trasera/i;
          const isFrontRegex = /front|user|facetime|selfie|frontal/i;
          let target =
            mode === "environment"
              ? cams.find((c) => isBackRegex.test(c.label) && c.deviceId !== preferDeviceId)
              : cams.find((c) => isFrontRegex.test(c.label) && c.deviceId !== preferDeviceId);
          if (!target) {
            target = cams.find((c) => c.deviceId && c.deviceId !== preferDeviceId) || cams[0];
          }
          if (target?.deviceId) {
            return await navigator.mediaDevices.getUserMedia({
              video: { deviceId: { exact: target.deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } },
              audio: false,
            });
          }
        }
      } catch (_) {}

      // 3. Soft facingMode fallback
      return await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: mode }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
    };

    try {
      const newStream = await acquireCameraStream(nextMode, currentDeviceId);
      const newVideoTrack = newStream.getVideoTracks()[0];
      if (!newVideoTrack) throw new Error("No video track acquired");

      localStreamRef.current.addTrack(newVideoTrack);
      newVideoTrack.enabled = !isVideoOff;

      if (webrtcRef.current) {
        await webrtcRef.current.replaceTrack(newVideoTrack);
      }
      const nextDeviceId = newVideoTrack.getSettings?.()?.deviceId || "";
      if (nextDeviceId) setSelectedVideoId(nextDeviceId);
      setFacingMode(nextMode);
      setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
    } catch (err) {
      console.warn("[WebRTC] Failed to switch camera:", err?.message);
      // Restore previous camera so user is never left without video
      try {
        const restoreStream = await acquireCameraStream(prevMode, "");
        const restoreTrack = restoreStream.getVideoTracks()[0];
        if (restoreTrack && localStreamRef.current) {
          localStreamRef.current.addTrack(restoreTrack);
          restoreTrack.enabled = !isVideoOff;
          if (webrtcRef.current) await webrtcRef.current.replaceTrack(restoreTrack);
          setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
        }
      } catch (_) {}
      showTransientError("Could not switch to rear camera on this device.");
    }
  }, [facingMode, selectedVideoId, isVideoOff, showTransientError]);

  const selectAudioDevice = useCallback(async (deviceId) => {
    setSelectedAudioId(deviceId);
    if (!localStreamRef.current) return;
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        audio: { deviceId: { exact: deviceId }, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        video: false,
      });
      const newTrack = newStream.getAudioTracks()[0];
      if (!newTrack) return;
      localStreamRef.current.getAudioTracks().forEach((t) => {
        localStreamRef.current.removeTrack(t);
        t.stop();
      });
      localStreamRef.current.addTrack(newTrack);
      newTrack.enabled = !isMuted;
      if (webrtcRef.current) await webrtcRef.current.replaceTrack(newTrack);
      setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
    } catch {
      showTransientError("Could not switch microphone.");
    }
  }, [isMuted, showTransientError]);

  const selectVideoDevice = useCallback(async (deviceId) => {
    setSelectedVideoId(deviceId);
    if (!localStreamRef.current || activeCallRef.current?.type !== "video") return;
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      const newTrack = newStream.getVideoTracks()[0];
      if (!newTrack) return;
      localStreamRef.current.getVideoTracks().forEach((t) => {
        localStreamRef.current.removeTrack(t);
        t.stop();
      });
      localStreamRef.current.addTrack(newTrack);
      newTrack.enabled = !isVideoOff;
      if (webrtcRef.current) await webrtcRef.current.replaceTrack(newTrack);
      setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
    } catch {
      showTransientError("Could not switch camera device.");
    }
  }, [isVideoOff, showTransientError]);

  const selectSpeakerDevice = useCallback((deviceId) => {
    setSelectedSpeakerId(deviceId);
  }, []);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, []);

  const handleStartCall = useCallback(async (type, partnerUser) => {
    if (!partnerUser || !user) return;
    if (activeCallRef.current) {
      showTransientError("You are already in an active call.");
      return;
    }

    clearCallError();
    setIsCallMinimized(false);
    setIsVideoOff(type !== "video");

    const manager = getWebRTCManager();
    await manager.prepareIceServers();

    const callerInfo = {
      _id: currentUserId,
      username: user.username,
      avatar: user.avatar || "",
    };

    setActiveCall({
      callId: null,
      type,
      status: "calling",
      partner: partnerUser,
      caller: callerInfo,
      connectedMembers: [],
    });

    const stream = await startLocalStream(type);
    if (!stream) {
      setTimeout(() => resetCallState(), 1400);
      return;
    }

    if (partnerUser.isGroup || partnerUser.isOnline) {
      callSynth.playTrunTrun();
    }

    socket.emit("dm:call:invite", {
      recipientId: partnerUser._id || partnerUser.id,
      type,
      callerInfo,
      group: partnerUser.isGroup
        ? {
            _id: partnerUser._id || partnerUser.id,
            name: partnerUser.name,
            avatar: partnerUser.avatar || "",
            isGroup: true,
          }
        : null,
    });
  }, [user, currentUserId, clearCallError, getWebRTCManager, startLocalStream, resetCallState, showTransientError]);

  const handleAcceptCall = useCallback(async () => {
    const current = activeCallRef.current;
    if (!current || current.status !== "incoming") return;

    // 0ms instant UI feedback: stop ringtone & switch to connecting immediately
    clearCallError();
    setIsCallMinimized(false);
    callSynth.stopAll();
    setIsVideoOff(current.type !== "video");
    setActiveCall((prev) => (prev ? { ...prev, status: "connecting" } : null));

    const manager = getWebRTCManager();
    const [, stream] = await Promise.all([
      manager.prepareIceServers(),
      startLocalStream(current.type)
    ]);

    if (!stream) {
      handleDeclineCall();
      return;
    }

    const callerId = current.caller?._id || current.partner._id || current.partner.id;
    const isGroup = Boolean(current.partner.isGroup);
    const groupId = isGroup ? (current.partner._id || current.partner.id) : null;

    socket.emit("dm:call:accept", {
      callId: current.callId,
      callerId,
      groupId,
      accepterInfo: {
        _id: currentUserId,
        username: user?.username,
        avatar: user?.avatar || "",
      },
    });

    callStartTimeRef.current = Date.now();
  }, [currentUserId, user, clearCallError, getWebRTCManager, startLocalStream]);

  const openPreCallModal = useCallback((partner, defaultType = "audio") => {
    if (!partner) return;
    handleStartCall(defaultType, partner);
  }, [handleStartCall]);

  const closePreCallModal = useCallback(() => {
    setPreCallModal(null);
  }, []);

  const toggleHandRaise = useCallback(() => {
    const next = !isHandRaised;
    setIsHandRaised(next);
    const targetId = activeCallRef.current?.partner?._id || activeCallRef.current?.partner?.id;
    if (targetId) {
      socket.emit("toggle-media", {
        roomId: targetId,
        isMuted,
        isCameraOff: isVideoOff,
        isHandRaised: next,
      });
    }
  }, [isHandRaised, isMuted, isVideoOff]);

  const sendInCallMessage = useCallback((text) => {
    if (!text || !text.trim() || !user) return;
    const newMsg = {
      id: Date.now(),
      senderId: currentUserId,
      senderName: user.username || "You",
      senderAvatar: user.avatar || "",
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setInCallMessages((prev) => [...prev, newMsg]);
    if (activeDrawer !== "chat") {
      setUnreadCount((prev) => prev + 1);
    }
    const targetId = activeCallRef.current?.partner?._id || activeCallRef.current?.partner?.id;
    if (targetId) {
      socket.emit("in-call-chat-message", { roomId: targetId, msg: newMsg });
    }
  }, [user, currentUserId, activeDrawer]);

  const inviteGroupMember = useCallback((targetUserId) => {
    const current = activeCallRef.current;
    if (!current || !current.partner?.isGroup || !targetUserId) return;
    socket.emit("dm:call:invite-member", {
      callId: current.callId,
      groupId: current.partner._id || current.partner.id,
      targetUserId,
    });
  }, []);

  const handleDeclineCall = useCallback(() => {
    const current = activeCallRef.current;
    if (!current) return;

    const callerId = current.caller?._id || current.partner._id || current.partner.id;
    if (callerId) {
      setDeclinedCallIds((prev) => new Set(prev).add(String(callerId)));
    }
    socket.emit("dm:call:decline", {
      callId: current.callId,
      callerId,
      declinerInfo: {
        _id: currentUserId,
        username: user?.username,
      },
    });

    resetCallState();
  }, [currentUserId, user, resetCallState]);

  const handleEndCall = useCallback(() => {
    const current = activeCallRef.current;
    if (!current) return;

    const isGroupCall = Boolean(current.partner?.isGroup);
    const isCaller = String(current.caller?._id) === String(currentUserId);
    const duration = callStartTimeRef.current
      ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
      : 0;

    if (current.status === "calling" || current.status === "ringing") {
      saveCallLog("missed");
    } else if (current.status === "connected" || current.status === "reconnecting") {
      saveCallLog("completed", duration);
    }

    if (!isGroupCall || isCaller) {
      socket.emit("dm:call:end", {
        callId: current.callId,
        partnerId: current.partner?._id || current.partner?.id,
      });
    } else {
      socket.emit("dm:call:leave", {
        callId: current.callId,
        groupId: current.partner?._id || current.partner?.id,
        userId: currentUserId,
        username: user?.username,
      });
    }

    resetCallState();
  }, [currentUserId, user, saveCallLog, resetCallState]);

  // Helper: deterministic mesh negotiation against all active connectedMembers
  const reconcileMeshPeers = useCallback((members) => {
    if (!Array.isArray(members) || !socket.id) return;
    const manager = getWebRTCManager();
    const mySocketId = socket.id;

    members.forEach((member) => {
      if (!member?.socketId || member.socketId === mySocketId) return;
      // Deterministic initiator rule prevents dual-offer glare
      if (!manager.hasPeer(member.socketId) && mySocketId < member.socketId) {
        manager.initiateOffer(
          member.socketId,
          { username: member.username, userId: member._id || member.userId, avatar: member.avatar || "" },
          localStreamRef.current
        );
      }
    });
  }, [getWebRTCManager]);

  // Socket event listeners
  useEffect(() => {
    if (!currentUserId) return;

    const handleCallInitiated = ({ callId }) => {
      setActiveCall((prev) => (prev ? { ...prev, callId, status: "ringing" } : null));
    };

    const handleIncomingCall = ({ callId, callerId, callerSocketId, callerInfo, type, group }) => {
      if (String(callerId) === String(currentUserId)) return;

      if (activeCallRef.current) {
        socket.emit("dm:call:decline", { callId, callerId });
        return;
      }
      if (window.location.pathname.startsWith("/editor/")) {
        socket.emit("dm:call:decline", { callId, callerId });
        return;
      }

      setIsCallMinimized(false);
      callSynth.playIncomingRing();
      setActiveCall({
        callId,
        type,
        status: "incoming",
        partner: group || callerInfo,
        caller: { ...callerInfo, socketId: callerSocketId },
        connectedMembers: [],
      });
    };

    const handleCallAccepted = async ({ callId, accepterInfo, accepterSocketId, connectedMembers }) => {
      callSynth.stopAll();
      if (!callStartTimeRef.current) {
        callStartTimeRef.current = Date.now();
      }

      const manager = getWebRTCManager();
      await manager.prepareIceServers();

      setActiveCall((prev) => {
        if (!prev) return null;
        const mergedMembers = Array.isArray(connectedMembers)
          ? connectedMembers
          : prev.connectedMembers || [];

        return {
          ...prev,
          callId: callId || prev.callId,
          status: prev.status === "connected" ? "connected" : "connecting",
          connectedMembers: mergedMembers,
        };
      });

      if (Array.isArray(connectedMembers)) {
        reconcileMeshPeers(connectedMembers);
      } else if (accepterSocketId && accepterSocketId !== socket.id && !manager.hasPeer(accepterSocketId)) {
        manager.initiateOffer(
          accepterSocketId,
          { username: accepterInfo?.username, userId: accepterInfo?._id, avatar: accepterInfo?.avatar || "" },
          localStreamRef.current
        );
      }
    };

    const handleCallUnavailable = ({ reason, message }) => {
      callSynth.stopAll();
      if (reason === "no-answer") {
        saveCallLog("missed");
      }
      showTransientError(message || "User is unavailable.");
      setActiveCall((prev) => (prev ? { ...prev, status: "ended" } : null));
      callEndTimerRef.current = setTimeout(() => {
        resetCallState();
      }, 1500);
    };

    const handleCallError = ({ message }) => {
      showTransientError(message || "Call error occurred.");
    };

    const handleCallDeclined = ({ declinerInfo }) => {
      const currentCall = activeCallRef.current;
      if (currentCall && currentCall.partner?.isGroup) {
        showTransientError(`@${declinerInfo?.username || "A member"} declined the group call.`);
        return;
      }
      saveCallLog("declined");
      callSynth.stopAll();
      showTransientError(`@${declinerInfo?.username || currentCall?.partner?.username || "User"} declined the call.`);
      setActiveCall((prev) => (prev ? { ...prev, status: "ended" } : null));
      callEndTimerRef.current = setTimeout(() => {
        resetCallState();
      }, 1300);
    };

    const handleCallEnded = ({ reason } = {}) => {
      const currentCall = activeCallRef.current;
      if (!currentCall) return;

      const duration = callStartTimeRef.current
        ? Math.floor((Date.now() - callStartTimeRef.current) / 1000)
        : 0;

      if (currentCall.status === "calling" || currentCall.status === "ringing") {
        saveCallLog("missed");
      } else if (currentCall.status === "connected" || currentCall.status === "reconnecting") {
        saveCallLog("completed", duration);
      }

      if (reason === "peer-disconnected") {
        showTransientError("Call ended because the other participant disconnected.");
      }
      resetCallState();
    };

    const handleCallLeft = ({ userId, socketId }) => {
      if (socketId && webrtcRef.current) {
        webrtcRef.current.removePeer(socketId);
      }
      setActiveCall((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          connectedMembers: (prev.connectedMembers || []).filter(
            (m) => String(m._id) !== String(userId)
          ),
        };
      });
    };

    const handleCallSynced = ({ connectedMembers }) => {
      const members = Array.isArray(connectedMembers) ? connectedMembers : [];
      setActiveCall((prev) => (prev ? { ...prev, connectedMembers: members } : null));
      reconcileMeshPeers(members);
    };

    const handleWebRtcOffer = async ({ senderSocketId, senderUserId, offer }) => {
      const currentCall = activeCallRef.current;
      if (!currentCall || !offer) return;

      let peerUsername = "Participant";
      let peerAvatar = "";
      if (currentCall.partner?.isGroup) {
        const member = currentCall.connectedMembers?.find((m) => m.socketId === senderSocketId);
        if (member) {
          peerUsername = member.username;
          peerAvatar = member.avatar || "";
        } else if (currentCall.caller?.socketId === senderSocketId) {
          peerUsername = currentCall.caller.username;
          peerAvatar = currentCall.caller.avatar || "";
        }
      } else {
        peerUsername = currentCall.partner?.username || "Participant";
        peerAvatar = currentCall.partner?.avatar || "";
      }

      const manager = getWebRTCManager();
      await manager.prepareIceServers();
      await manager.handleOffer(
        senderSocketId,
        offer,
        { username: peerUsername, userId: senderUserId, avatar: peerAvatar },
        localStreamRef.current
      );
    };

    const handleWebRtcAnswer = async ({ senderSocketId, answer }) => {
      if (!answer) return;
      await getWebRTCManager().handleAnswer(senderSocketId, answer);
    };

    const handleWebRtcIceCandidate = async ({ senderSocketId, candidate }) => {
      if (!candidate) return;
      await getWebRTCManager().handleIceCandidate(senderSocketId, candidate);
    };

    const handleUserToggleMedia = ({ socketId, isMuted: peerMuted, isCameraOff: peerCameraOff, isHandRaised: peerHandRaised }) => {
      setRemoteStreams((prev) => {
        if (!prev[socketId]) return prev;
        return {
          ...prev,
          [socketId]: {
            ...prev[socketId],
            ...(typeof peerMuted === "boolean" ? { isMuted: peerMuted } : {}),
            ...(typeof peerCameraOff === "boolean" ? { isCameraOff: peerCameraOff } : {}),
            ...(typeof peerHandRaised === "boolean" ? { isHandRaised: peerHandRaised } : {}),
          },
        };
      });
    };

    const handleUserLeftCall = ({ socketId }) => {
      if (socketId && webrtcRef.current) {
        webrtcRef.current.removePeer(socketId);
      }
    };

    const handleInCallChatMessage = (msg) => {
      if (!msg) return;
      setInCallMessages((prev) => [...prev, msg]);
      setUnreadCount((prev) => prev + 1);
    };

    const handleSocketDisconnect = () => {
      if (activeCallRef.current && activeCallRef.current.status === "connected") {
        setActiveCall((prev) => (prev ? { ...prev, status: "reconnecting" } : null));
      }
    };

    const handleSocketConnect = () => {
      if (currentUserId) {
        socket.emit("register-user", currentUserId);
      }
      if (activeCallRef.current && activeCallRef.current.status === "reconnecting" && webrtcRef.current) {
        for (const peerId of webrtcRef.current.getPeerIds()) {
          webrtcRef.current.attemptIceRestart(peerId);
        }
      }
    };

    socket.on("dm:call:initiated", handleCallInitiated);
    socket.on("dm:call:invite", handleIncomingCall);
    socket.on("dm:call:accept", handleCallAccepted);
    socket.on("dm:call:unavailable", handleCallUnavailable);
    socket.on("dm:call:error", handleCallError);
    socket.on("dm:call:decline", handleCallDeclined);
    socket.on("dm:call:end", handleCallEnded);
    socket.on("dm:call:leave", handleCallLeft);
    socket.on("dm:call:sync", handleCallSynced);

    socket.on("webrtc-offer", handleWebRtcOffer);
    socket.on("webrtc-answer", handleWebRtcAnswer);
    socket.on("webrtc-ice-candidate", handleWebRtcIceCandidate);
    socket.on("user-toggle-media", handleUserToggleMedia);
    socket.on("user-left-call", handleUserLeftCall);
    socket.on("in-call-chat-message", handleInCallChatMessage);
    socket.on("disconnect", handleSocketDisconnect);
    socket.on("connect", handleSocketConnect);

    return () => {
      socket.off("dm:call:initiated", handleCallInitiated);
      socket.off("dm:call:invite", handleIncomingCall);
      socket.off("dm:call:accept", handleCallAccepted);
      socket.off("dm:call:unavailable", handleCallUnavailable);
      socket.off("dm:call:error", handleCallError);
      socket.off("dm:call:decline", handleCallDeclined);
      socket.off("dm:call:end", handleCallEnded);
      socket.off("dm:call:leave", handleCallLeft);
      socket.off("dm:call:sync", handleCallSynced);

      socket.off("webrtc-offer", handleWebRtcOffer);
      socket.off("webrtc-answer", handleWebRtcAnswer);
      socket.off("webrtc-ice-candidate", handleWebRtcIceCandidate);
      socket.off("user-toggle-media", handleUserToggleMedia);
      socket.off("user-left-call", handleUserLeftCall);
      socket.off("in-call-chat-message", handleInCallChatMessage);
      socket.off("disconnect", handleSocketDisconnect);
      socket.off("connect", handleSocketConnect);
    };
  }, [currentUserId, getWebRTCManager, reconcileMeshPeers, resetCallState, saveCallLog, showTransientError]);

  // Clean up active call if user refreshes or closes the tab
  useEffect(() => {
    const handleBeforeUnload = () => {
      const current = activeCallRef.current;
      if (!current) return;
      if (!current.partner?.isGroup || String(current.caller?._id) === String(currentUserId)) {
        socket.emit("dm:call:end", {
          callId: current.callId,
          partnerId: current.partner?._id || current.partner?.id,
        });
      } else {
        socket.emit("dm:call:leave", {
          callId: current.callId,
          groupId: current.partner?._id || current.partner?.id,
          userId: currentUserId,
          username: user?.username,
        });
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handleBeforeUnload);
    };
  }, [currentUserId, user?.username]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
      if (callEndTimerRef.current) clearTimeout(callEndTimerRef.current);
      stopLocalStream();
      cleanUpAllCallConnections();
    };
  }, [stopLocalStream, cleanUpAllCallConnections]);

  return (
    <CallContext.Provider
      value={{
        activeCall,
        localStream,
        remoteStreams,
        isMuted,
        isVideoOff,
        callTheme,
        setCallTheme,
        callDuration,
        isCallMinimized,
        setIsCallMinimized,
        callSize,
        setCallSize,
        isFullscreen,
        toggleFullscreen,
        callError,
        clearCallError,
        networkQuality,
        facingMode,
        switchCamera,
        audioDevices,
        videoDevices,
        speakerDevices,
        selectedAudioId,
        selectedVideoId,
        selectedSpeakerId,
        selectAudioDevice,
        selectVideoDevice,
        selectSpeakerDevice,
        activeSpeakerId,
        inviteGroupMember,
        toggleMute,
        toggleVideo,
        handleStartCall,
        handleAcceptCall,
        handleDeclineCall,
        handleEndCall,
        stopLocalStream,
        preCallModal,
        openPreCallModal,
        closePreCallModal,
        declinedCallIds,
        isHandRaised,
        toggleHandRaise,
        isScreenSharing,
        inCallMessages,
        sendInCallMessage,
        unreadCount,
        setUnreadCount,
        activeDrawer,
        setActiveDrawer,
      }}
    >
      {children}
    </CallContext.Provider>
  );
}
