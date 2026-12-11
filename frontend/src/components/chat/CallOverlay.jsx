import { useEffect, useRef, useState } from "react";
import { useCall } from "../../context/CallContext";
import {
  Phone, PhoneOff, Mic, MicOff, Video, VideoOff,
  Minimize2, Maximize2, Minus, Square, User,
  RefreshCw, Sliders, Users, Wifi, X, UserPlus, Maximize, Minimize
} from "lucide-react";
import "./DirectMessages.css";

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

const getStatusLabel = (activeCall, callDuration) => {
  if (!activeCall) return "";
  switch (activeCall.status) {
    case "incoming":
      return `Incoming ${activeCall.type === "video" ? "Video" : "Voice"} Call...`;
    case "calling":
      return activeCall.partner?.isGroup ? "Calling group..." : "Calling...";
    case "ringing":
      return "Ringing...";
    case "connecting":
      return "Connecting...";
    case "reconnecting":
      return `Reconnecting... (${formatTime(callDuration)})`;
    case "ended":
      return "Call Ended";
    case "connected":
    default:
      return formatTime(callDuration);
  }
};

function RemoteVideoFeed({ remoteFeed, isActiveSpeaker, selectedSpeakerId }) {
  const videoRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && remoteFeed.stream) {
      videoRef.current.srcObject = remoteFeed.stream;
      videoRef.current.play().catch(() => {});
    }
  }, [remoteFeed.stream, remoteFeed.isCameraOff]);

  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl && remoteFeed.stream) {
      audioEl.srcObject = remoteFeed.stream;
      if (selectedSpeakerId && typeof audioEl.setSinkId === "function") {
        audioEl.setSinkId(selectedSpeakerId).catch(() => {});
      }
      audioEl.play().catch(() => {});
    }
  }, [remoteFeed.stream, selectedSpeakerId]);

  return (
    <div className={`video-box remote-video animate-fade-in ${isActiveSpeaker ? "active-speaker" : ""}`}>
      {/* Dedicated audio element ensures uninterrupted audio when camera is off or minimized */}
      <audio ref={audioRef} autoPlay playsInline style={{ display: "none" }} />
      {remoteFeed.isCameraOff ? (
        <div className="local-video-placeholder">
          <div className="call-avatar-circle-sm">
            {remoteFeed.avatar ? (
              <img src={remoteFeed.avatar} alt={remoteFeed.username} />
            ) : (
              <span>{(remoteFeed.username || "P").charAt(0).toUpperCase()}</span>
            )}
          </div>
          <span>Camera Off</span>
        </div>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="remote-video-element"
        />
      )}
      {remoteFeed.isMuted && (
        <div className="peer-mute-indicator" title="Microphone muted">
          <MicOff size={12} />
        </div>
      )}
      <span className="video-label">
        @{remoteFeed.username}
        {remoteFeed.connectionState === "reconnecting" ? " (Reconnecting...)" : ""}
      </span>
    </div>
  );
}

function RemoteAudioFeed({ remoteFeed, selectedSpeakerId }) {
  const audioRef = useRef(null);

  useEffect(() => {
    const audioEl = audioRef.current;
    if (audioEl && remoteFeed.stream) {
      audioEl.srcObject = remoteFeed.stream;
      if (selectedSpeakerId && typeof audioEl.setSinkId === "function") {
        audioEl.setSinkId(selectedSpeakerId).catch(() => {});
      }
      audioEl.play().catch(() => {});
    }
  }, [remoteFeed.stream, selectedSpeakerId]);

  return <audio ref={audioRef} autoPlay playsInline style={{ display: "none" }} />;
}

export default function CallOverlay() {
  const {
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
    handleAcceptCall,
    handleDeclineCall,
    handleEndCall,
  } = useCall();

  const localVideoRef = useRef(null);
  const [showDeviceMenu, setShowDeviceMenu] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteUserIdInput, setInviteUserIdInput] = useState("");

  const remoteStreamsArray = Object.keys(remoteStreams || {}).map((socketId) => ({
    socketId,
    ...remoteStreams[socketId],
  }));

  useEffect(() => {
    if (localStream && localVideoRef.current) {
      localVideoRef.current.srcObject = localStream;
      localVideoRef.current.play().catch(() => {});
    }
  }, [localStream, activeCall, isVideoOff]);

  if (!activeCall) return null;

  const isGroup = Boolean(activeCall.partner?.isGroup);
  const partnerDisplayName = isGroup ? activeCall.partner.name : activeCall.partner?.username || "Developer";
  const participantCount = 1 + remoteStreamsArray.length;
  const gridClass = isGroup
    ? participantCount <= 1
      ? "grid-count-1"
      : participantCount === 2
      ? "grid-count-2"
      : participantCount <= 4
      ? "grid-count-4"
      : "grid-count-many"
    : "grid-one-to-one";

  return (
    <div className={`dm-call-overlay call-theme-${callTheme} ${isCallMinimized ? "minimized" : ""} ${isFullscreen && !isCallMinimized ? "fullscreen" : ""}`}>
      <div
        className={`call-container glass-panel ${isCallMinimized ? "minimized" : ""} size-${callSize} ${isFullscreen && !isCallMinimized ? "fullscreen" : ""}`}
        onDoubleClick={() => {
          if (isCallMinimized) {
            setIsCallMinimized(false);
          }
        }}
        title={isCallMinimized ? "Double-click to restore call screen" : ""}
      >
        <div className="call-glow-1"></div>
        <div className="call-glow-2"></div>

        <div className="call-header">
          {!isCallMinimized ? (
            <div className="call-theme-selector">
              <label>Style:</label>
              <select value={callTheme} onChange={(e) => setCallTheme(e.target.value)}>
                <option value="glassmorphism">Glassmorphism</option>
                <option value="cyberpunk">Cyberpunk</option>
                <option value="dark-coder">Dark Coder</option>
                <option value="classic">Classic</option>
              </select>
            </div>
          ) : (
            <div className="mini-call-info">
              <span className="mini-partner-name">
                {isGroup ? partnerDisplayName : `@${partnerDisplayName}`}
              </span>
            </div>
          )}

          <div className="call-header-right">
            {activeCall.status === "connected" && !isCallMinimized && (
              <span className={`call-network-pill quality-${networkQuality}`} title={`Network quality: ${networkQuality}`}>
                <Wifi size={12} />
                <span>{networkQuality}</span>
              </span>
            )}
            {isGroup && !isCallMinimized && (
              <span className="call-type-badge">
                <Users size={12} style={{ marginRight: 4 }} />
                {participantCount}
              </span>
            )}
            <div className="call-type-badge">
              {activeCall.type === "video" ? "Video" : "Voice"}
            </div>
            {!isCallMinimized && activeCall.type === "video" && (
              <button
                type="button"
                className="call-resize-toggle-btn"
                onClick={toggleFullscreen}
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Video"}
              >
                {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
              </button>
            )}
            <button
              type="button"
              className="call-resize-toggle-btn"
              onClick={() => {
                if (isCallMinimized) {
                  setIsCallMinimized(false);
                  setCallSize("expanded");
                } else {
                  setCallSize((prev) => (prev === "compressed" ? "expanded" : "compressed"));
                }
              }}
              title={isCallMinimized ? "Restore and Expand Call Box" : callSize === "compressed" ? "Expand Call Box" : "Compress Call Box"}
            >
              {isCallMinimized || callSize === "compressed" ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
            </button>
            <button
              type="button"
              className="call-minimize-toggle-btn"
              onClick={() => setIsCallMinimized(!isCallMinimized)}
              title={isCallMinimized ? "Restore Call Screen" : "Minimize Call Screen"}
            >
              {isCallMinimized ? <Square size={13} /> : <Minus size={14} />}
            </button>
          </div>
        </div>

        {callError && !isCallMinimized && (
          <div className="call-error-banner" role="alert">
            <span>{callError}</span>
            <button type="button" onClick={clearCallError} aria-label="Dismiss error">
              <X size={13} />
            </button>
          </div>
        )}

        {activeCall.status === "incoming" ? (
          <div className="incoming-call-screen">
            <div className="incoming-caller-hero">
              <span className="incoming-call-type-pill">
                {activeCall.type === "video" ? <Video size={13} /> : <Phone size={13} />}
                <span>{getStatusLabel(activeCall, callDuration)}</span>
              </span>

              <div className="audio-avatar-wrapper">
                <div className="pulsing-avatar-ring animating"></div>
                <div className="pulsing-avatar large">
                  {activeCall.partner?.avatar ? (
                    <img src={activeCall.partner.avatar} alt={partnerDisplayName} />
                  ) : (
                    <div className="user-avatar-placeholder">
                      {partnerDisplayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>

              <h3 className="call-partner-name">
                {isGroup ? partnerDisplayName : `@${partnerDisplayName}`}
              </h3>
              <span className="call-status">
                {isGroup && activeCall.caller
                  ? `Group call started by @${activeCall.caller.username}`
                  : "CodeExpo Encrypted Call"}
              </span>
            </div>

            <div className="call-control-panel incoming-actions">
              <div className="incoming-action-item">
                <button
                  type="button"
                  onClick={handleDeclineCall}
                  className="control-btn hang-up"
                  title="Decline Call"
                >
                  <PhoneOff size={24} />
                </button>
                <span className="incoming-action-label">Decline</span>
              </div>
              <div className="incoming-action-item">
                <button
                  type="button"
                  onClick={handleAcceptCall}
                  className="control-btn accept-call"
                  title="Accept Call"
                >
                  {activeCall.type === "video" ? <Video size={24} /> : <Phone size={24} />}
                </button>
                <span className="incoming-action-label">Accept</span>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="call-streams-board">
              {activeCall.type === "video" ? (
                <div className={`video-streams-container ${gridClass}`}>
                  {remoteStreamsArray.length === 0 ? (
                    <div className="video-box remote-video simulated-placeholder">
                      <div className="call-waiting-stage">
                        <div className="audio-avatar-wrapper">
                          <div className="pulsing-avatar-ring animating"></div>
                          <div className="pulsing-avatar large">
                            {activeCall.partner?.avatar ? (
                              <img src={activeCall.partner.avatar} alt={partnerDisplayName} />
                            ) : (
                              <div className="user-avatar-placeholder">
                                {partnerDisplayName.charAt(0).toUpperCase()}
                              </div>
                            )}
                          </div>
                        </div>
                        <h3 className="call-partner-name">{partnerDisplayName}</h3>
                        <span className="calling-text">
                          {getStatusLabel(activeCall, callDuration)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    remoteStreamsArray.map((feed) => (
                      <RemoteVideoFeed
                        key={feed.socketId}
                        remoteFeed={feed}
                        selectedSpeakerId={selectedSpeakerId}
                        isActiveSpeaker={Boolean(activeSpeakerId && String(activeSpeakerId) === String(feed.userId || feed.socketId))}
                      />
                    ))
                  )}

                  <div className={`video-box local-video ${isGroup ? "group-tile" : ""}`}>
                    {localStream && !isVideoOff ? (
                      <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className={`local-video-element ${facingMode === "environment" ? "is-rear-camera" : ""}`}
                      />
                    ) : (
                      <div className="local-video-placeholder">
                        <User size={32} />
                        <span>Camera Off</span>
                      </div>
                    )}
                    <span className="video-label">You {isMuted ? "(Muted)" : ""}</span>
                  </div>
                </div>
              ) : (
                <div className="audio-stream-container">
                  {remoteStreamsArray.map((feed) => (
                    <RemoteAudioFeed key={feed.socketId} remoteFeed={feed} selectedSpeakerId={selectedSpeakerId} />
                  ))}
                  <div className="audio-avatar-wrapper">
                    <div className={`pulsing-avatar-ring ${activeCall.status === "connected" ? "animating" : ""}`}></div>
                    <div className="pulsing-avatar large">
                      {activeCall.partner?.avatar ? (
                        <img src={activeCall.partner.avatar} alt={partnerDisplayName} />
                      ) : (
                        <div className="user-avatar-placeholder">
                          {partnerDisplayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                  <h3 className="call-partner-name">{partnerDisplayName}</h3>
                  <span className="call-status">
                    {getStatusLabel(activeCall, callDuration)}
                  </span>
                </div>
              )}
            </div>

            {isGroup && activeCall.status === "connected" && !isCallMinimized && (
              <div className="call-connected-members">
                <span className="members-title">In call ({participantCount}):</span>
                <div className="members-list">
                  {activeCall.caller && (
                    <span className={`member-badge host ${String(activeSpeakerId) === String(activeCall.caller._id) ? "speaking" : ""}`}>
                      👑 @{activeCall.caller.username}
                    </span>
                  )}
                  {(activeCall.connectedMembers || [])
                    .filter((m) => String(m._id) !== String(activeCall.caller?._id))
                    .map((member) => (
                      <span
                        key={member._id}
                        className={`member-badge ${String(activeSpeakerId) === String(member._id) ? "speaking" : ""}`}
                      >
                        @{member.username}
                        {member.isMuted && <MicOff size={10} style={{ marginLeft: 4 }} />}
                      </span>
                    ))}
                </div>
              </div>
            )}

            {showDeviceMenu && !isCallMinimized && (
              <div className="call-device-popover" onClick={(e) => e.stopPropagation()}>
                <div className="call-device-popover-header">
                  <span>Audio &amp; Video Devices</span>
                  <button type="button" onClick={() => setShowDeviceMenu(false)}><X size={13} /></button>
                </div>
                {audioDevices.length > 0 && (
                  <label className="call-device-field">
                    <span>Microphone</span>
                    <select value={selectedAudioId} onChange={(e) => selectAudioDevice(e.target.value)}>
                      {audioDevices.map((d, idx) => (
                        <option key={d.deviceId || idx} value={d.deviceId}>{d.label || `Microphone ${idx + 1}`}</option>
                      ))}
                    </select>
                  </label>
                )}
                {activeCall.type === "video" && videoDevices.length > 0 && (
                  <label className="call-device-field">
                    <span>Camera</span>
                    <select value={selectedVideoId} onChange={(e) => selectVideoDevice(e.target.value)}>
                      {videoDevices.map((d, idx) => (
                        <option key={d.deviceId || idx} value={d.deviceId}>{d.label || `Camera ${idx + 1}`}</option>
                      ))}
                    </select>
                  </label>
                )}
                {speakerDevices.length > 0 && (
                  <label className="call-device-field">
                    <span>Speaker Output</span>
                    <select value={selectedSpeakerId} onChange={(e) => selectSpeakerDevice(e.target.value)}>
                      {speakerDevices.map((d, idx) => (
                        <option key={d.deviceId || idx} value={d.deviceId}>{d.label || `Speaker ${idx + 1}`}</option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}

            {showInviteModal && isGroup && !isCallMinimized && (
              <div className="call-device-popover" onClick={(e) => e.stopPropagation()}>
                <div className="call-device-popover-header">
                  <span>Invite Group Member</span>
                  <button type="button" onClick={() => setShowInviteModal(false)}><X size={13} /></button>
                </div>
                <div className="call-invite-row">
                  <input
                    type="text"
                    placeholder="Enter member User ID..."
                    value={inviteUserIdInput}
                    onChange={(e) => setInviteUserIdInput(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (inviteUserIdInput.trim()) {
                        inviteGroupMember(inviteUserIdInput.trim());
                        setInviteUserIdInput("");
                        setShowInviteModal(false);
                      }
                    }}
                  >
                    Invite
                  </button>
                </div>
              </div>
            )}

            <div className="call-control-panel">
              <button
                type="button"
                onClick={toggleMute}
                className={`control-btn ${isMuted ? "muted" : ""}`}
                title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
              >
                {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
              </button>

              {activeCall.type === "video" && (
                <>
                  <button
                    type="button"
                    onClick={toggleVideo}
                    className={`control-btn ${isVideoOff ? "video-off" : ""}`}
                    title={isVideoOff ? "Turn Video On" : "Turn Video Off"}
                  >
                    {isVideoOff ? <VideoOff size={22} /> : <Video size={22} />}
                  </button>
                  <button
                    type="button"
                    onClick={switchCamera}
                    className="control-btn"
                    title="Switch Front/Rear Camera"
                  >
                    <RefreshCw size={20} />
                  </button>
                </>
              )}

              {!isCallMinimized && (
                <button
                  type="button"
                  onClick={() => {
                    setShowInviteModal(false);
                    setShowDeviceMenu((prev) => !prev);
                  }}
                  className={`control-btn ${showDeviceMenu ? "active" : ""}`}
                  title="Audio & Video Devices"
                >
                  <Sliders size={19} />
                </button>
              )}

              {isGroup && !isCallMinimized && (
                <button
                  type="button"
                  onClick={() => {
                    setShowDeviceMenu(false);
                    setShowInviteModal((prev) => !prev);
                  }}
                  className={`control-btn ${showInviteModal ? "active" : ""}`}
                  title="Add Group Participant"
                >
                  <UserPlus size={19} />
                </button>
              )}

              <button
                type="button"
                onClick={handleEndCall}
                className="control-btn hang-up"
                title="End Call"
              >
                <PhoneOff size={22} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
