const crypto = require("crypto");
const User = require("../models/User");
const GroupChat = require("../models/GroupChat");

const RING_TIMEOUT_MS = 45000;
const MAX_MESH_PARTICIPANTS = 6;

// Shared server-side state for active calls & online socket tracking
const activeUserSockets = new Map(); // userId -> Set<socketId>
const activeCallSessions = new Map(); // callId -> session
const userActiveCall = new Map(); // userId -> callId

function registerUserSocket(userId, socketId) {
  if (!userId || !socketId) return;
  const uid = String(userId);
  if (!activeUserSockets.has(uid)) {
    activeUserSockets.set(uid, new Set());
  }
  activeUserSockets.get(uid).add(socketId);
}

function unregisterUserSocket(userId, socketId) {
  if (!userId || !socketId) return;
  const uid = String(userId);
  const set = activeUserSockets.get(uid);
  if (!set) return;
  set.delete(socketId);
  if (set.size === 0) {
    activeUserSockets.delete(uid);
  }
}

function getSerializedParticipants(session) {
  return Array.from(session.participants.values()).map((p) => ({
    _id: p.userId,
    userId: p.userId,
    socketId: p.socketId,
    username: p.username,
    avatar: p.avatar || "",
    isMuted: Boolean(p.isMuted),
    isCameraOff: Boolean(p.isCameraOff),
    isHandRaised: Boolean(p.isHandRaised),
  }));
}

function clearRingTimeout(session) {
  if (session && session.ringTimeoutId) {
    clearTimeout(session.ringTimeoutId);
    session.ringTimeoutId = null;
  }
}

function cleanupSession(io, callId, reason = "ended") {
  const session = activeCallSessions.get(callId);
  if (!session) return;

  clearRingTimeout(session);
  session.state = "ended";

  for (const [, participant] of session.participants) {
    if (userActiveCall.get(String(participant.userId)) === callId) {
      userActiveCall.delete(String(participant.userId));
    }
  }
  for (const invitedUid of session.invitedUserIds) {
    if (userActiveCall.get(String(invitedUid)) === callId) {
      userActiveCall.delete(String(invitedUid));
    }
  }

  activeCallSessions.delete(callId);
  console.log(`[CALL] Cleaned up session ${callId} (${reason})`);
}

function findSessionForPair(socketIdA, socketIdB) {
  for (const session of activeCallSessions.values()) {
    if (session.participants.has(socketIdA) && session.participants.has(socketIdB)) {
      return session;
    }
  }
  return null;
}

function findSessionBySocket(socketId) {
  for (const session of activeCallSessions.values()) {
    if (session.participants.has(socketId)) {
      return session;
    }
  }
  return null;
}

function isSocketInAnyCallRoom(callUsers, socketIdA, socketIdB) {
  if (!callUsers) return false;
  for (const roomMap of Object.values(callUsers)) {
    if (roomMap && roomMap[socketIdA] && roomMap[socketIdB]) {
      return true;
    }
  }
  return false;
}

function emitToSessionParticipants(io, session, eventName, payload, excludeSocketId = null) {
  for (const [pSocketId] of session.participants) {
    if (excludeSocketId && pSocketId === excludeSocketId) continue;
    io.to(pSocketId).emit(eventName, payload);
  }
}

function registerCallHandlers(io, socket, { callUsers }) {
  // Helper to get trusted userId for this socket
  const getTrustedUserId = () => {
    const uid = socket.authenticatedUserId || socket.userId;
    return uid ? String(uid) : null;
  };

  // Start 1-to-1 or Group Call
  socket.on("dm:call:invite", async ({ recipientId, type, callerInfo, group }) => {
    try {
      const callerId = getTrustedUserId();
      if (!callerId || !recipientId) return;

      const targetId = String(recipientId);
      const callType = type === "video" ? "video" : "audio";
      const isGroup = Boolean(group && (group.isGroup || group._id));

      // Prevent self-call
      if (!isGroup && targetId === callerId) {
        socket.emit("dm:call:unavailable", { reason: "invalid", message: "Cannot call yourself." });
        return;
      }

      // Check if caller already has an active call
      const existingCallerCallId = userActiveCall.get(callerId);
      if (existingCallerCallId && activeCallSessions.has(existingCallerCallId)) {
        socket.emit("dm:call:unavailable", { reason: "busy", message: "You are already in another call." });
        return;
      }

      const callerUser = await User.findById(callerId).select("username avatar blockedUsers");
      if (!callerUser) return;

      const trustedCallerInfo = {
        _id: callerId,
        username: callerUser.username || callerInfo?.username || "Developer",
        avatar: callerUser.avatar || callerInfo?.avatar || "",
      };

      let groupDoc = null;
      if (isGroup) {
        groupDoc = await GroupChat.findById(targetId).select("name avatar members");
        if (!groupDoc) {
          socket.emit("dm:call:unavailable", { reason: "not-found", message: "Group not found." });
          return;
        }
        const isMember = groupDoc.members.some((m) => String(m) === callerId);
        if (!isMember) {
          socket.emit("dm:call:unavailable", { reason: "unauthorized", message: "You are not a member of this group." });
          return;
        }
      } else {
        const targetUser = await User.findById(targetId).select("username avatar blockedUsers isSuspended");
        if (!targetUser || targetUser.isSuspended) {
          socket.emit("dm:call:unavailable", { reason: "not-found", message: "User is unavailable." });
          return;
        }
        const callerBlockedTarget = (callerUser.blockedUsers || []).some((b) => String(b) === targetId);
        const targetBlockedCaller = (targetUser.blockedUsers || []).some((b) => String(b) === callerId);
        if (callerBlockedTarget || targetBlockedCaller) {
          socket.emit("dm:call:unavailable", { reason: "blocked", message: "Unable to call this user." });
          return;
        }

        const targetSockets = activeUserSockets.get(targetId);
        if (!targetSockets || targetSockets.size === 0) {
          socket.emit("dm:call:unavailable", { reason: "offline", message: `@${targetUser.username} is currently offline.` });
          return;
        }

        const targetCallId = userActiveCall.get(targetId);
        if (targetCallId && activeCallSessions.has(targetCallId)) {
          socket.emit("dm:call:unavailable", { reason: "busy", message: `@${targetUser.username} is on another call.` });
          return;
        }
      }

      const callId = crypto.randomUUID();
      const session = {
        callId,
        type: callType,
        isGroup,
        groupId: isGroup ? targetId : null,
        hostUserId: callerId,
        state: "ringing",
        createdAt: Date.now(),
        ringTimeoutId: null,
        participants: new Map(),
        invitedUserIds: new Set(),
      };

      session.participants.set(socket.id, {
        userId: callerId,
        socketId: socket.id,
        username: trustedCallerInfo.username,
        avatar: trustedCallerInfo.avatar,
        isMuted: false,
        isCameraOff: callType !== "video",
        isHandRaised: false,
        joinedAt: Date.now(),
      });
      userActiveCall.set(callerId, callId);

      if (isGroup) {
        groupDoc.members.forEach((m) => {
          const mid = String(m);
          if (mid !== callerId) session.invitedUserIds.add(mid);
        });
      } else {
        session.invitedUserIds.add(targetId);
      }

      // Ring timeout (45s) if nobody answers
      session.ringTimeoutId = setTimeout(() => {
        const s = activeCallSessions.get(callId);
        if (!s || s.state !== "ringing") return;
        io.to(socket.id).emit("dm:call:unavailable", {
          reason: "no-answer",
          callId,
          message: isGroup ? "No group members answered." : "No answer.",
        });
        for (const uid of s.invitedUserIds) {
          io.to(String(uid)).emit("dm:call:end", { callId, reason: "missed" });
        }
        cleanupSession(io, callId, "ring-timeout");
      }, RING_TIMEOUT_MS);

      activeCallSessions.set(callId, session);

      const invitePayload = {
        callId,
        callerId,
        callerSocketId: socket.id,
        callerInfo: trustedCallerInfo,
        type: callType,
        group: isGroup
          ? {
              _id: String(groupDoc._id),
              name: groupDoc.name,
              avatar: groupDoc.avatar || "",
              isGroup: true,
              maxMeshParticipants: MAX_MESH_PARTICIPANTS,
            }
          : null,
      };

      // Acknowledge callId back to caller
      socket.emit("dm:call:initiated", {
        callId,
        type: callType,
        isGroup,
        maxMeshParticipants: MAX_MESH_PARTICIPANTS,
      });

      if (isGroup) {
        // Notify all other online group members
        for (const uid of session.invitedUserIds) {
          if (!userActiveCall.has(uid)) {
            io.to(String(uid)).emit("dm:call:invite", invitePayload);
          }
        }
      } else {
        socket.to(targetId).emit("dm:call:invite", invitePayload);
      }
    } catch (err) {
      console.error("[CALL] Error in dm:call:invite:", err);
    }
  });

  // Invite additional user into an ongoing group call
  socket.on("dm:call:invite-member", async ({ callId, groupId, targetUserId }) => {
    try {
      const callerId = getTrustedUserId();
      if (!callerId || !targetUserId) return;

      const session =
        (callId && activeCallSessions.get(callId)) ||
        findSessionBySocket(socket.id);
      if (!session || !session.isGroup) return;

      const targetId = String(targetUserId);
      if (session.participants.size >= MAX_MESH_PARTICIPANTS) {
        socket.emit("dm:call:error", {
          message: `Mesh group calls support up to ${MAX_MESH_PARTICIPANTS} participants.`,
        });
        return;
      }

      const groupDoc = await GroupChat.findById(session.groupId || groupId).select("name avatar members");
      if (!groupDoc) return;

      const isTargetMember = groupDoc.members.some((m) => String(m) === targetId);
      if (!isTargetMember) return;

      if (userActiveCall.has(targetId)) {
        socket.emit("dm:call:error", { message: "User is already in another call." });
        return;
      }

      const targetSockets = activeUserSockets.get(targetId);
      if (!targetSockets || targetSockets.size === 0) {
        socket.emit("dm:call:error", { message: "User is currently offline." });
        return;
      }

      const callerParticipant = session.participants.get(socket.id);
      session.invitedUserIds.add(targetId);

      io.to(targetId).emit("dm:call:invite", {
        callId: session.callId,
        callerId,
        callerSocketId: socket.id,
        callerInfo: {
          _id: callerId,
          username: callerParticipant?.username || socket.username || "Developer",
          avatar: callerParticipant?.avatar || "",
        },
        type: session.type,
        group: {
          _id: String(groupDoc._id),
          name: groupDoc.name,
          avatar: groupDoc.avatar || "",
          isGroup: true,
          maxMeshParticipants: MAX_MESH_PARTICIPANTS,
        },
      });
    } catch (err) {
      console.error("[CALL] Error in dm:call:invite-member:", err);
    }
  });

  // Accept incoming call (1-to-1 or Group)
  socket.on("dm:call:accept", async ({ callId, callerId, accepterInfo, groupId }) => {
    try {
      const accepterId = getTrustedUserId();
      if (!accepterId) return;

      let session = callId ? activeCallSessions.get(callId) : null;
      if (!session && callerId) {
        const mappedCallId = userActiveCall.get(String(callerId));
        if (mappedCallId) session = activeCallSessions.get(mappedCallId);
      }
      if (!session && groupId) {
        for (const s of activeCallSessions.values()) {
          if (s.isGroup && String(s.groupId) === String(groupId)) {
            session = s;
            break;
          }
        }
      }

      if (!session) {
        socket.emit("dm:call:end", { reason: "ended" });
        return;
      }

      if (session.isGroup && session.participants.size >= MAX_MESH_PARTICIPANTS) {
        socket.emit("dm:call:unavailable", {
          reason: "full",
          message: `Group call is full (max ${MAX_MESH_PARTICIPANTS} participants in mesh mode).`,
        });
        return;
      }

      // Authorization check: user must be invited or a group member
      const isAuthorized =
        session.invitedUserIds.has(accepterId) ||
        session.participants.has(socket.id) ||
        (session.isGroup &&
          Boolean(
            await GroupChat.exists({
              _id: session.groupId,
              members: accepterId,
            })
          ));

      if (!isAuthorized) {
        socket.emit("dm:call:error", { message: "Not authorized to join this call." });
        return;
      }

      clearRingTimeout(session);
      session.state = "active";

      const userDoc = await User.findById(accepterId).select("username avatar");
      const trustedAccepterInfo = {
        _id: accepterId,
        username: userDoc?.username || accepterInfo?.username || "Developer",
        avatar: userDoc?.avatar || accepterInfo?.avatar || "",
      };

      session.participants.set(socket.id, {
        userId: accepterId,
        socketId: socket.id,
        username: trustedAccepterInfo.username,
        avatar: trustedAccepterInfo.avatar,
        isMuted: false,
        isCameraOff: session.type !== "video",
        isHandRaised: false,
        joinedAt: Date.now(),
      });
      userActiveCall.set(accepterId, session.callId);

      const connectedMembers = getSerializedParticipants(session);

      // Notify all participants in the call (and group room for group calls)
      emitToSessionParticipants(io, session, "dm:call:accept", {
        callId: session.callId,
        accepterInfo: trustedAccepterInfo,
        groupId: session.groupId,
        accepterSocketId: socket.id,
        connectedMembers,
      });

      // Authoritative mesh participant list sync
      emitToSessionParticipants(io, session, "dm:call:sync", {
        callId: session.callId,
        groupId: session.groupId,
        connectedMembers,
      });
    } catch (err) {
      console.error("[CALL] Error in dm:call:accept:", err);
    }
  });

  // Decline incoming call
  socket.on("dm:call:decline", async ({ callId, callerId, declinerInfo }) => {
    try {
      const declinerId = getTrustedUserId();
      if (!declinerId) return;

      let session = callId ? activeCallSessions.get(callId) : null;
      if (!session && callerId) {
        const mappedId = userActiveCall.get(String(callerId));
        if (mappedId) session = activeCallSessions.get(mappedId);
      }

      const payload = {
        callId: session?.callId || callId,
        declinerInfo: {
          _id: declinerId,
          username: declinerInfo?.username || socket.username || "User",
        },
      };

      if (!session) {
        if (callerId) io.to(String(callerId)).emit("dm:call:decline", payload);
        return;
      }

      session.invitedUserIds.delete(declinerId);

      if (!session.isGroup) {
        emitToSessionParticipants(io, session, "dm:call:decline", payload, socket.id);
        cleanupSession(io, session.callId, "declined");
      } else {
        // Group call: notify host/active peers, keep call alive unless nobody else is left & ringing ends
        emitToSessionParticipants(io, session, "dm:call:decline", payload, socket.id);
      }
    } catch (err) {
      console.error("[CALL] Error in dm:call:decline:", err);
    }
  });

  // End call (1-to-1 or host terminating group call)
  socket.on("dm:call:end", ({ callId, partnerId }) => {
    try {
      const uid = getTrustedUserId();
      const session =
        (callId && activeCallSessions.get(callId)) ||
        findSessionBySocket(socket.id) ||
        (uid && userActiveCall.get(uid) ? activeCallSessions.get(userActiveCall.get(uid)) : null);

      if (session) {
        emitToSessionParticipants(
          io,
          session,
          "dm:call:end",
          { callId: session.callId, reason: "ended", endedBy: uid },
          socket.id
        );
        for (const invitedUid of session.invitedUserIds) {
          io.to(String(invitedUid)).emit("dm:call:end", {
            callId: session.callId,
            reason: "ended",
            endedBy: uid,
          });
        }
        cleanupSession(io, session.callId, "ended-by-user");
      } else if (partnerId) {
        io.to(String(partnerId)).emit("dm:call:end", { reason: "ended" });
      }
    } catch (err) {
      console.error("[CALL] Error in dm:call:end:", err);
    }
  });

  // Leave a group call without ending it for everyone else
  socket.on("dm:call:leave", ({ callId, groupId }) => {
    try {
      const uid = getTrustedUserId();
      if (!uid) return;

      const session =
        (callId && activeCallSessions.get(callId)) ||
        findSessionBySocket(socket.id);

      if (!session) {
        if (groupId) {
          socket.to(String(groupId)).emit("dm:call:leave", { userId: uid });
        }
        return;
      }

      const leaving = session.participants.get(socket.id);
      session.participants.delete(socket.id);
      if (userActiveCall.get(uid) === session.callId) {
        userActiveCall.delete(uid);
      }

      if (session.participants.size === 0) {
        for (const invitedUid of session.invitedUserIds) {
          io.to(String(invitedUid)).emit("dm:call:end", { callId: session.callId, reason: "empty" });
        }
        cleanupSession(io, session.callId, "empty");
        return;
      }

      const connectedMembers = getSerializedParticipants(session);
      emitToSessionParticipants(io, session, "dm:call:leave", {
        callId: session.callId,
        userId: uid,
        socketId: socket.id,
        username: leaving?.username || socket.username,
      });
      emitToSessionParticipants(io, session, "user-left-call", {
        socketId: socket.id,
        userId: uid,
        username: leaving?.username || socket.username,
      });
      emitToSessionParticipants(io, session, "dm:call:sync", {
        callId: session.callId,
        groupId: session.groupId,
        connectedMembers,
      });
    } catch (err) {
      console.error("[CALL] Error in dm:call:leave:", err);
    }
  });

  // Legacy sync passthrough (still validated)
  socket.on("dm:call:sync", ({ callId, groupId }) => {
    const session =
      (callId && activeCallSessions.get(callId)) ||
      findSessionBySocket(socket.id);
    if (!session) return;
    emitToSessionParticipants(
      io,
      session,
      "dm:call:sync",
      {
        callId: session.callId,
        groupId: session.groupId || groupId,
        connectedMembers: getSerializedParticipants(session),
      },
      socket.id
    );
  });

  // WebRTC Offer / Answer / ICE Candidate with membership verification
  socket.on("webrtc-offer", (data) => {
    if (!data || !data.targetSocketId || !data.offer) return;
    const valid =
      findSessionForPair(socket.id, data.targetSocketId) ||
      isSocketInAnyCallRoom(callUsers, socket.id, data.targetSocketId);
    if (!valid) return;

    io.to(data.targetSocketId).emit("webrtc-offer", {
      senderSocketId: socket.id,
      senderUserId: getTrustedUserId(),
      offer: data.offer,
    });
  });

  socket.on("webrtc-answer", (data) => {
    if (!data || !data.targetSocketId || !data.answer) return;
    const valid =
      findSessionForPair(socket.id, data.targetSocketId) ||
      isSocketInAnyCallRoom(callUsers, socket.id, data.targetSocketId);
    if (!valid) return;

    io.to(data.targetSocketId).emit("webrtc-answer", {
      senderSocketId: socket.id,
      senderUserId: getTrustedUserId(),
      answer: data.answer,
    });
  });

  socket.on("webrtc-ice-candidate", (data) => {
    if (!data || !data.targetSocketId || !data.candidate) return;
    const valid =
      findSessionForPair(socket.id, data.targetSocketId) ||
      isSocketInAnyCallRoom(callUsers, socket.id, data.targetSocketId);
    if (!valid) return;

    io.to(data.targetSocketId).emit("webrtc-ice-candidate", {
      senderSocketId: socket.id,
      candidate: data.candidate,
    });
  });

  // Media state toggle (mute / camera / hand raise)
  socket.on("toggle-media", (data) => {
    if (!data) return;
    const session = findSessionBySocket(socket.id);
    if (session) {
      const participant = session.participants.get(socket.id);
      if (participant) {
        if (typeof data.isMuted === "boolean") participant.isMuted = data.isMuted;
        if (typeof data.isCameraOff === "boolean") participant.isCameraOff = data.isCameraOff;
        if (typeof data.isHandRaised === "boolean") participant.isHandRaised = data.isHandRaised;
      }
      emitToSessionParticipants(
        io,
        session,
        "user-toggle-media",
        {
          socketId: socket.id,
          userId: getTrustedUserId(),
          isMuted: data.isMuted,
          isCameraOff: data.isCameraOff,
          isHandRaised: data.isHandRaised,
        },
        socket.id
      );
      return;
    }

    if (data.roomId) {
      socket.to(String(data.roomId)).emit("user-toggle-media", {
        socketId: socket.id,
        userId: getTrustedUserId(),
        isMuted: data.isMuted,
        isCameraOff: data.isCameraOff,
        isHandRaised: data.isHandRaised,
      });
    }
  });

  // In-call chat message relay
  socket.on("in-call-chat-message", (data) => {
    if (!data || !data.msg) return;
    const session = findSessionBySocket(socket.id);
    if (session) {
      emitToSessionParticipants(io, session, "in-call-chat-message", data.msg, socket.id);
    } else if (data.roomId) {
      socket.to(String(data.roomId)).emit("in-call-chat-message", data.msg);
    }
  });
}

function handleCallDisconnect(io, socket) {
  const uid = socket.authenticatedUserId || socket.userId;
  if (uid) {
    unregisterUserSocket(uid, socket.id);
  }

  const session = findSessionBySocket(socket.id);
  if (!session) return;

  const participant = session.participants.get(socket.id);
  session.participants.delete(socket.id);
  if (uid && userActiveCall.get(String(uid)) === session.callId) {
    userActiveCall.delete(String(uid));
  }

  if (!session.isGroup) {
    emitToSessionParticipants(io, session, "dm:call:end", {
      callId: session.callId,
      reason: "peer-disconnected",
    });
    for (const invitedUid of session.invitedUserIds) {
      io.to(String(invitedUid)).emit("dm:call:end", {
        callId: session.callId,
        reason: "peer-disconnected",
      });
    }
    cleanupSession(io, session.callId, "peer-disconnected");
    return;
  }

  if (session.participants.size === 0) {
    for (const invitedUid of session.invitedUserIds) {
      io.to(String(invitedUid)).emit("dm:call:end", {
        callId: session.callId,
        reason: "empty",
      });
    }
    cleanupSession(io, session.callId, "disconnect-empty");
    return;
  }

  const connectedMembers = getSerializedParticipants(session);
  emitToSessionParticipants(io, session, "dm:call:leave", {
    callId: session.callId,
    userId: uid ? String(uid) : null,
    socketId: socket.id,
    username: participant?.username || socket.username,
  });
  emitToSessionParticipants(io, session, "user-left-call", {
    socketId: socket.id,
    userId: uid ? String(uid) : null,
    username: participant?.username || socket.username,
  });
  emitToSessionParticipants(io, session, "dm:call:sync", {
    callId: session.callId,
    groupId: session.groupId,
    connectedMembers,
  });
}

module.exports = {
  registerUserSocket,
  unregisterUserSocket,
  registerCallHandlers,
  handleCallDisconnect,
};
