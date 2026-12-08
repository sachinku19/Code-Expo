import axios from "axios";

const FALLBACK_ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
];

const API_BASE = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

let cachedIceConfig = {
  iceServers: FALLBACK_ICE_SERVERS,
  expiresAt: 0,
};

/**
 * Fetches STUN/TURN ICE servers from backend (never exposes TURN secrets on client).
 */
export async function fetchIceServers(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedIceConfig.expiresAt > now + 30000) {
    return cachedIceConfig.iceServers;
  }

  try {
    const token = localStorage.getItem("token");
    if (!token) return FALLBACK_ICE_SERVERS;

    const res = await axios.get(`${API_BASE}/api/calls/ice-servers`, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 5000,
    });

    if (res.data?.success && Array.isArray(res.data.iceServers) && res.data.iceServers.length > 0) {
      const ttlMs = Math.max(60, Number(res.data.ttl || 300)) * 1000;
      cachedIceConfig = {
        iceServers: res.data.iceServers,
        expiresAt: now + ttlMs,
      };
      return cachedIceConfig.iceServers;
    }
  } catch (err) {
    console.warn("[WebRTC] Failed to fetch ICE servers, using STUN fallback:", err?.message);
  }
  return FALLBACK_ICE_SERVERS;
}

/**
 * Manages per-peer RTCPeerConnection lifecycles with:
 * - Perfect negotiation (polite/impolite collision handling)
 * - ICE candidate buffering until remoteDescription is applied
 * - Automatic ICE restart on transient disconnection/failure
 * - Adaptive video bitrate & stats monitoring
 */
export class WebRTCManager {
  constructor({ socket, onRemoteTrack, onPeerStateChange, onPeerRemoved, onNetworkQuality }) {
    this.socket = socket;
    this.onRemoteTrack = onRemoteTrack;
    this.onPeerStateChange = onPeerStateChange;
    this.onPeerRemoved = onPeerRemoved;
    this.onNetworkQuality = onNetworkQuality;
    this.peers = new Map(); // targetSocketId -> PeerEntry
    this.iceServers = FALLBACK_ICE_SERVERS;
  }

  async prepareIceServers() {
    this.iceServers = await fetchIceServers();
    return this.iceServers;
  }

  hasPeer(targetSocketId) {
    return this.peers.has(targetSocketId);
  }

  getPeerIds() {
    return Array.from(this.peers.keys());
  }

  getOrCreatePeer(targetSocketId, meta = {}, localStream = null) {
    if (this.peers.has(targetSocketId)) {
      const existing = this.peers.get(targetSocketId);
      if (meta.username) existing.meta.username = meta.username;
      if (meta.userId) existing.meta.userId = meta.userId;
      if (meta.avatar !== undefined) existing.meta.avatar = meta.avatar;
      return existing;
    }

    const pc = new RTCPeerConnection({
      iceServers: this.iceServers,
      iceCandidatePoolSize: 6,
      bundlePolicy: "max-bundle",
      rtcpMuxPolicy: "require",
    });

    // Deterministic polite role: lexicographically smaller socket.id yields on offer glare
    const myId = this.socket?.id || "";
    const polite = myId < targetSocketId;

    const entry = {
      pc,
      targetSocketId,
      meta: {
        username: meta.username || "Participant",
        userId: meta.userId || "",
        avatar: meta.avatar || "",
      },
      polite,
      makingOffer: false,
      ignoreOffer: false,
      isSettingRemoteAnswerPending: false,
      pendingCandidates: [],
      iceRestartAttempts: 0,
      restartTimer: null,
      statsTimer: null,
    };

    this.peers.set(targetSocketId, entry);

    if (localStream) {
      localStream.getTracks().forEach((track) => {
        try {
          pc.addTrack(track, localStream);
        } catch (err) {
          console.warn("[WebRTC] addTrack warning:", err?.message);
        }
      });
    }

    pc.onicecandidate = (event) => {
      if (event.candidate && this.socket?.connected) {
        this.socket.emit("webrtc-ice-candidate", {
          targetSocketId,
          candidate: event.candidate,
        });
      }
    };

    pc.ontrack = (event) => {
      const stream = event.streams?.[0] || new MediaStream([event.track]);
      if (this.onRemoteTrack) {
        this.onRemoteTrack(targetSocketId, stream, entry.meta);
      }
    };

    pc.oniceconnectionstatechange = () => {
      const state = pc.iceConnectionState;
      if (state === "connected" || state === "completed") {
        entry.iceRestartAttempts = 0;
        if (entry.restartTimer) {
          clearTimeout(entry.restartTimer);
          entry.restartTimer = null;
        }
      } else if (state === "disconnected") {
        // Wait briefly for transient Wi-Fi/cellular jitter before attempting ICE restart
        if (!entry.restartTimer) {
          entry.restartTimer = setTimeout(() => {
            entry.restartTimer = null;
            if (this.peers.has(targetSocketId) && (pc.iceConnectionState === "disconnected" || pc.iceConnectionState === "failed")) {
              this.attemptIceRestart(targetSocketId);
            }
          }, 2200);
        }
      } else if (state === "failed") {
        this.attemptIceRestart(targetSocketId);
      }
    };

    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      if (this.onPeerStateChange) {
        this.onPeerStateChange(targetSocketId, state);
      }
      if (state === "closed") {
        this.removePeer(targetSocketId);
      } else if (state === "failed" && entry.iceRestartAttempts >= 3) {
        this.removePeer(targetSocketId);
      }
    };

    // Periodic stats check for network-quality-aware video adaptation
    entry.statsTimer = setInterval(() => {
      this.monitorPeerStats(targetSocketId).catch(() => {});
    }, 5000);

    return entry;
  }

  async initiateOffer(targetSocketId, meta = {}, localStream = null, { iceRestart = false } = {}) {
    const entry = this.getOrCreatePeer(targetSocketId, meta, localStream);
    const { pc } = entry;

    try {
      entry.makingOffer = true;
      const offer = await pc.createOffer(iceRestart ? { iceRestart: true } : undefined);
      if (pc.signalingState !== "stable" && !iceRestart) return;
      await pc.setLocalDescription(offer);
      this.socket.emit("webrtc-offer", {
        targetSocketId,
        offer: pc.localDescription,
      });
    } catch (err) {
      console.error("[WebRTC] initiateOffer error:", err);
    } finally {
      entry.makingOffer = false;
    }
  }

  async handleOffer(senderSocketId, offer, meta = {}, localStream = null) {
    const entry = this.getOrCreatePeer(senderSocketId, meta, localStream);
    const { pc } = entry;

    try {
      const offerCollision =
        offer.type === "offer" &&
        (entry.makingOffer || pc.signalingState !== "stable");

      entry.ignoreOffer = !entry.polite && offerCollision;
      if (entry.ignoreOffer) {
        console.warn("[WebRTC] Ignoring colliding offer (impolite peer):", senderSocketId);
        return;
      }

      if (offerCollision && pc.signalingState === "have-local-offer") {
        await pc.setLocalDescription({ type: "rollback" });
      }

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      await this.flushPendingCandidates(entry);

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      this.socket.emit("webrtc-answer", {
        targetSocketId: senderSocketId,
        answer: pc.localDescription,
      });
    } catch (err) {
      console.error("[WebRTC] handleOffer error:", err);
    }
  }

  async handleAnswer(senderSocketId, answer) {
    const entry = this.peers.get(senderSocketId);
    if (!entry) return;
    const { pc } = entry;

    try {
      if (pc.signalingState !== "have-local-offer") {
        return;
      }
      entry.isSettingRemoteAnswerPending = true;
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
      await this.flushPendingCandidates(entry);
    } catch (err) {
      console.error("[WebRTC] handleAnswer error:", err);
    } finally {
      entry.isSettingRemoteAnswerPending = false;
    }
  }

  async handleIceCandidate(senderSocketId, candidate) {
    if (!candidate) return;
    const entry = this.peers.get(senderSocketId);
    if (!entry) return;

    const { pc } = entry;
    if (!pc.remoteDescription || !pc.remoteDescription.type) {
      entry.pendingCandidates.push(candidate);
      return;
    }

    try {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (err) {
      if (!entry.ignoreOffer) {
        console.warn("[WebRTC] addIceCandidate warning:", err?.message);
      }
    }
  }

  async flushPendingCandidates(entry) {
    if (!entry || entry.pendingCandidates.length === 0) return;
    const queue = [...entry.pendingCandidates];
    entry.pendingCandidates = [];
    for (const candidate of queue) {
      try {
        await entry.pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.warn("[WebRTC] Buffered candidate error:", err?.message);
      }
    }
  }

  async attemptIceRestart(targetSocketId) {
    const entry = this.peers.get(targetSocketId);
    if (!entry || entry.iceRestartAttempts >= 3) return;
    entry.iceRestartAttempts += 1;
    console.log(`[WebRTC] Attempting ICE restart #${entry.iceRestartAttempts} for ${targetSocketId}`);
    if (this.onPeerStateChange) {
      this.onPeerStateChange(targetSocketId, "reconnecting");
    }
    await this.initiateOffer(targetSocketId, entry.meta, null, { iceRestart: true });
  }

  async replaceTrack(newTrack) {
    if (!newTrack) return;
    for (const entry of this.peers.values()) {
      const sender = entry.pc
        .getSenders()
        .find((s) => s.track && s.track.kind === newTrack.kind);
      if (sender) {
        try {
          await sender.replaceTrack(newTrack);
        } catch (err) {
          console.warn("[WebRTC] replaceTrack warning:", err?.message);
        }
      }
    }
  }

  async adaptVideoBitrate(maxBitrateBps) {
    for (const entry of this.peers.values()) {
      const videoSender = entry.pc
        .getSenders()
        .find((s) => s.track && s.track.kind === "video");
      if (!videoSender || typeof videoSender.getParameters !== "function") continue;
      try {
        const params = videoSender.getParameters();
        if (!params.encodings || params.encodings.length === 0) {
          params.encodings = [{}];
        }
        params.encodings[0].maxBitrate = maxBitrateBps;
        await videoSender.setParameters(params);
      } catch {
        // Ignore on browsers that restrict setParameters
      }
    }
  }

  async monitorPeerStats(targetSocketId) {
    const entry = this.peers.get(targetSocketId);
    if (!entry || entry.pc.connectionState !== "connected") return;

    const stats = await entry.pc.getStats();
    let rttMs = null;
    let packetsLost = 0;
    let packetsReceived = 0;

    stats.forEach((report) => {
      if (report.type === "candidate-pair" && report.state === "succeeded" && report.currentRoundTripTime != null) {
        rttMs = report.currentRoundTripTime * 1000;
      }
      if (report.type === "inbound-rtp" && report.kind === "video") {
        packetsLost += report.packetsLost || 0;
        packetsReceived += report.packetsReceived || 0;
      }
    });

    const lossRate = packetsReceived > 0 ? packetsLost / (packetsReceived + packetsLost) : 0;
    let quality = "good";
    if ((rttMs !== null && rttMs > 350) || lossRate > 0.08) {
      quality = "poor";
      await this.adaptVideoBitrate(320_000);
    } else if ((rttMs !== null && rttMs > 160) || lossRate > 0.03) {
      quality = "fair";
      await this.adaptVideoBitrate(750_000);
    } else {
      await this.adaptVideoBitrate(1_500_000);
    }

    if (this.onNetworkQuality) {
      this.onNetworkQuality(targetSocketId, quality, { rttMs, lossRate });
    }
  }

  removePeer(targetSocketId) {
    const entry = this.peers.get(targetSocketId);
    if (!entry) return;
    if (entry.restartTimer) clearTimeout(entry.restartTimer);
    if (entry.statsTimer) clearInterval(entry.statsTimer);
    try {
      entry.pc.onicecandidate = null;
      entry.pc.ontrack = null;
      entry.pc.onconnectionstatechange = null;
      entry.pc.oniceconnectionstatechange = null;
      entry.pc.close();
    } catch {
      // Ignore close errors
    }
    this.peers.delete(targetSocketId);
    if (this.onPeerRemoved) {
      this.onPeerRemoved(targetSocketId);
    }
  }

  closeAll() {
    for (const socketId of Array.from(this.peers.keys())) {
      this.removePeer(socketId);
    }
  }
}
