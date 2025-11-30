import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  MonitorUp,
  RefreshCcw,
  Loader2,
  WifiOff,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

const getWsBaseUrl = () => {
  // Check for explicit WebSocket URL in environment variable (highest priority)
  if (import.meta.env.VITE_WS_BASE_URL) {
    return import.meta.env.VITE_WS_BASE_URL;
  }
  
  // Get backend IP from URL parameter (for testing: ?backend=10.162.201.231)
  const urlParams = new URLSearchParams(window.location.search);
  const backendFromUrl = urlParams.get('backend');
  
  // Get backend IP from environment variable
  const backendFromEnv = import.meta.env.VITE_BACKEND_IP;
  
  // Determine backend host
  let backendHost;
  if (backendFromUrl) {
    // Use URL parameter (for testing)
    backendHost = backendFromUrl;
    console.log('[TESTING] Using backend IP from URL parameter:', backendHost);
  } else if (backendFromEnv) {
    // Use environment variable
    backendHost = backendFromEnv;
    console.log('[TESTING] Using backend IP from environment variable:', backendHost);
  } else {
    // Fallback: use frontend's hostname (works when both laptops access same frontend server)
    backendHost = window.location.hostname;
  }
  
  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  const port = import.meta.env.PROD ? window.location.port || '8080' : '8080';
  const wsUrl = `${protocol}://${backendHost}:${port}/ws/video`;
  
  console.log('[WebSocket] Connecting to:', wsUrl);
  return wsUrl;
};

const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, '0');
  return `${mins}:${secs}`;
};

const ControlButton = ({ active, danger, icon: Icon, label, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`flex items-center gap-2 px-4 py-3 rounded-full text-sm font-semibold transition-all ${
      danger
        ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg'
        : active
        ? 'bg-white/90 text-gray-900 shadow-lg'
        : 'bg-white/30 text-white/90 hover:bg-white/40'
    } disabled:opacity-50 disabled:cursor-not-allowed`}
  >
    <Icon size={18} />
    <span className="hidden md:inline">{label}</span>
  </button>
);

const VideoCall = ({ appointmentId, peerDisplayName = 'Participant', onLeave }) => {
  const { user } = useAuth();
  const [status, setStatus] = useState('preparing'); // preparing | connecting | live | ended
  const [statusText, setStatusText] = useState('Initializing media devices…');
  const [error, setError] = useState(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [callDuration, setCallDuration] = useState(0);
  const [connectionQuality, setConnectionQuality] = useState('new');

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const socketRef = useRef(null);
  const timerRef = useRef(null);
  const hasInitiatedOfferRef = useRef(false);
  const pendingCandidatesRef = useRef([]);

  const wsUrl = useMemo(() => `${getWsBaseUrl()}?appointment=${appointmentId}`, [appointmentId]);
  const shouldInitiate = user?.role === 'DOCTOR';

  const cleanupMedia = useCallback(() => {
    [localStreamRef.current, cameraStreamRef.current, remoteStreamRef.current].forEach((stream) => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    });
    localStreamRef.current = null;
    cameraStreamRef.current = null;
    remoteStreamRef.current = null;
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
  }, []);

  const cleanupPeerConnection = useCallback(() => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.ontrack = null;
      peerConnectionRef.current.onicecandidate = null;
      peerConnectionRef.current.onconnectionstatechange = null;
      peerConnectionRef.current.oniceconnectionstatechange = null;
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    hasInitiatedOfferRef.current = false;
    pendingCandidatesRef.current = [];
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  }, [stopTimer]);

  const sendMessage = useCallback((payload) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(payload));
    }
  }, []);

  const setStatusSafe = useCallback((state, text) => {
    setStatus(state);
    if (text) {
      setStatusText(text);
    }
  }, []);

  const handleIceCandidate = useCallback(
    (event) => {
      if (event.candidate) {
        sendMessage({
          type: 'signal',
          appointmentId,
          payload: { candidate: event.candidate },
        });
      }
    },
    [appointmentId, sendMessage]
  );

  const flushPendingCandidates = useCallback(async () => {
    const pc = peerConnectionRef.current;
    if (!pc || !pc.remoteDescription) return;
    const pending = [...pendingCandidatesRef.current];
    pendingCandidatesRef.current = [];
    for (const candidate of pending) {
      try {
        await pc.addIceCandidate(candidate);
      } catch (err) {
        console.error('Failed to add pending ICE candidate', err);
      }
    }
  }, []);

  const handleRemoteTrack = useCallback(
    (event) => {
      const [stream] = event.streams;
      if (stream && remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
        remoteStreamRef.current = stream;
        setStatusSafe('live', 'Connected');
        startTimer();
      }
    },
    [setStatusSafe, startTimer]
  );

  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    peerConnectionRef.current = pc;

    pc.ontrack = handleRemoteTrack;
    pc.onicecandidate = handleIceCandidate;
    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      if (state === 'connected') {
        setConnectionQuality('excellent');
      } else if (state === 'connecting') {
        setConnectionQuality('good');
      } else if (state === 'disconnected' || state === 'failed') {
        setConnectionQuality('poor');
        setStatusSafe('connecting', 'Reconnecting…');
      }
    };
    pc.oniceconnectionstatechange = () => {
      setConnectionQuality(pc.iceConnectionState);
    };

    return pc;
  }, [handleIceCandidate, handleRemoteTrack, setStatusSafe]);

  const attachLocalTracks = useCallback(
    (stream) => {
      const pc = peerConnectionRef.current ?? createPeerConnection();
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    },
    [createPeerConnection]
  );

  const createOffer = useCallback(async () => {
    if (!peerConnectionRef.current) {
      createPeerConnection();
      if (localStreamRef.current) {
        attachLocalTracks(localStreamRef.current);
      }
    }
    const pc = peerConnectionRef.current;
    try {
      hasInitiatedOfferRef.current = true;
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      sendMessage({
        type: 'signal',
        appointmentId,
        payload: { sdp: offer },
      });
      setStatusSafe('connecting', 'Sending invite…');
    } catch (err) {
      console.error('Failed to create offer', err);
      setError('Unable to start the call. Please try again.');
    }
  }, [appointmentId, attachLocalTracks, createPeerConnection, sendMessage, setStatusSafe]);

  const handleOffer = useCallback(
    async (offer) => {
      const pc = peerConnectionRef.current ?? createPeerConnection();
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        await flushPendingCandidates();
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        sendMessage({
          type: 'signal',
          appointmentId,
          payload: { sdp: answer },
        });
        setStatusSafe('connecting', 'Responding…');
      } catch (err) {
        console.error('Error handling offer', err);
        setError('Failed to join the call.');
      }
    },
    [appointmentId, createPeerConnection, flushPendingCandidates, sendMessage, setStatusSafe]
  );

  const handleAnswer = useCallback(
    async (answer) => {
      const pc = peerConnectionRef.current;
      if (!pc) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
        await flushPendingCandidates();
      } catch (err) {
        console.error('Error handling answer', err);
      }
    },
    [flushPendingCandidates]
  );

  const handleCandidate = useCallback(async (candidate) => {
    const pc = peerConnectionRef.current;
    if (!pc) return;
    const rtcCandidate = new RTCIceCandidate(candidate);
    if (pc.remoteDescription) {
      try {
        await pc.addIceCandidate(rtcCandidate);
      } catch (err) {
        console.error('Failed to add ICE candidate', err);
      }
    } else {
      pendingCandidatesRef.current.push(rtcCandidate);
    }
  }, []);

  const requestMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      cameraStreamRef.current = stream;
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      attachLocalTracks(stream);
      setStatusSafe('connecting', 'Waiting for participant…');
      return stream;
    } catch (err) {
      console.error('Media permission error', err);
      setError(
        'Camera or microphone permission denied. Please allow access and reload the page.'
      );
      setStatusSafe('ended', 'Access denied');
      throw err;
    }
  }, [attachLocalTracks, setStatusSafe]);

  const connectSocket = useCallback(() => {
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      sendMessage({
        type: 'join',
        appointmentId,
        userId: String(user?.id),
        role: user?.role || 'GUEST',
        displayName: user?.name || 'Guest',
      });
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        switch (data.type) {
          case 'room-info':
            setParticipants(data.participants || []);
            break;
          case 'participant-joined':
            setStatusSafe('connecting', `${data.displayName} joined. Establishing call…`);
            break;
          case 'participant-left':
            setStatusSafe('ended', 'Participant left the call');
            stopTimer();
            break;
          case 'signal':
            if (data.payload?.sdp) {
              if (data.payload.sdp.type === 'offer') {
                handleOffer(data.payload.sdp);
              } else if (data.payload.sdp.type === 'answer') {
                handleAnswer(data.payload.sdp);
              }
            } else if (data.payload?.candidate) {
              handleCandidate(data.payload.candidate);
            }
            break;
          case 'peer-ready':
            if (shouldInitiate && !hasInitiatedOfferRef.current) {
              createOffer();
            }
            break;
          case 'error':
            setError(data.message || 'Unexpected signaling error');
            break;
          default:
            break;
        }
      } catch (err) {
        console.error('Malformed signaling message', err);
      }
    };

    socket.onerror = () => {
      setError('Unable to connect to signaling server.');
    };

    socket.onclose = () => {
      if (status !== 'ended') {
        setStatusSafe('ended', 'Call disconnected');
      }
    };
  }, [
    appointmentId,
    createOffer,
    handleAnswer,
    handleCandidate,
    handleOffer,
    sendMessage,
    shouldInitiate,
    status,
    stopTimer,
    wsUrl,
    setStatusSafe,
    user?.id,
    user?.name,
    user?.role,
  ]);

  const initializeCall = useCallback(async () => {
    setError(null);
    setCallDuration(0);
    await requestMedia();
    connectSocket();
  }, [connectSocket, requestMedia]);

  useEffect(() => {
    initializeCall();
    const beforeUnload = () => {
      sendMessage({ type: 'leave' });
    };
    window.addEventListener('beforeunload', beforeUnload);

    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      sendMessage({ type: 'leave' });
      stopTimer();
      cleanupPeerConnection();
      cleanupMedia();
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [cleanupMedia, cleanupPeerConnection, initializeCall, sendMessage, stopTimer]);

  useEffect(() => {
    if (
      localStreamRef.current &&
      socketRef.current &&
      socketRef.current.readyState === WebSocket.OPEN
    ) {
      sendMessage({
        type: 'ready',
        appointmentId,
        timestamp: Date.now(),
      });
    }
  }, [appointmentId, sendMessage, status]);

  const toggleVideo = () => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const track = stream.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setIsVideoEnabled(track.enabled);
  };

  const toggleAudio = () => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const track = stream.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setIsAudioEnabled(track.enabled);
  };

  const endCall = () => {
    sendMessage({ type: 'leave' });
    stopTimer();
    cleanupPeerConnection();
    cleanupMedia();
    setStatusSafe('ended', 'Call ended');
    if (typeof onLeave === 'function') {
      onLeave();
    }
  };

  const connectionLabel = useMemo(() => {
    switch (connectionQuality) {
      case 'connected':
      case 'completed':
      case 'excellent':
        return 'Excellent connection';
      case 'checking':
      case 'good':
      case 'new':
        return 'Connecting…';
      case 'disconnected':
      case 'failed':
      case 'poor':
        return 'Reconnecting…';
      default:
        return 'Connecting…';
    }
  }, [connectionQuality]);

  const startScreenShare = async () => {
    if (isScreenSharing) {
      return stopScreenShare();
    }
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      });
      const screenTrack = displayStream.getVideoTracks()[0];
      const sender = peerConnectionRef.current
        ?.getSenders()
        .find((s) => s.track && s.track.kind === 'video');
      if (sender && screenTrack) {
        sender.replaceTrack(screenTrack);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = displayStream;
        }
        localStreamRef.current = displayStream;
        setIsScreenSharing(true);
        screenTrack.onended = () => {
          stopScreenShare();
        };
      }
    } catch (err) {
      console.error('Screen share failed', err);
    }
  };

  const stopScreenShare = () => {
    if (!isScreenSharing) return;

    const cameraStream = cameraStreamRef.current;
    if (cameraStream) {
      const sender = peerConnectionRef.current
        ?.getSenders()
        .find((s) => s.track && s.track.kind === 'video');
      const cameraTrack = cameraStream.getVideoTracks()[0];
      if (sender && cameraTrack) {
        sender.replaceTrack(cameraTrack);
      }
      localStreamRef.current = cameraStream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = cameraStream;
      }
    }
    setIsScreenSharing(false);
  };

  return (
    <div className="relative w-full h-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />

      {/* Remote video */}
      <div className="relative w-full h-full">
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover transition-opacity"
          style={{ opacity: status === 'live' ? 1 : 0.15 }}
        />
        {status !== 'live' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white/80 backdrop-blur-sm">
            {error ? (
              <>
                <WifiOff size={40} className="mb-4" />
                <p className="text-lg font-semibold mb-2">{error}</p>
                <p className="text-sm text-white/70 mb-6">{statusText}</p>
                <button onClick={initializeCall} className="btn btn-primary">
                  Retry
                </button>
              </>
            ) : (
              <>
                <Loader2 className="animate-spin mb-4" size={36} />
                <p className="text-lg font-semibold mb-2">{statusText}</p>
                <p className="text-sm text-white/60">Waiting for {peerDisplayName}</p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Top info bar */}
      <div className="absolute top-6 left-6 flex flex-col gap-2 text-white z-10 drop-shadow-lg">
        <div className="px-5 py-3 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10">
          <div className="text-sm uppercase tracking-wide text-white/70 mb-1">
            Consultation
          </div>
          <div className="text-2xl font-semibold">{peerDisplayName}</div>
          <div className="text-sm text-white/70 flex items-center gap-2 mt-1">
            <ShieldCheck size={16} />
            <span>{connectionLabel}</span>
            <span className="mx-2">•</span>
            <span>{formatDuration(callDuration)}</span>
          </div>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-black/30 backdrop-blur">
          {participants.map((participant) => (
            <div
              key={participant.userId}
              className="text-xs font-semibold uppercase tracking-wide text-white/70"
            >
              {participant.displayName} ({participant.role})
            </div>
          ))}
        </div>
      </div>

      {/* Local preview */}
      <div className="absolute bottom-36 right-8 w-64 h-40 rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl backdrop-blur z-10">
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        {!isVideoEnabled && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 text-white text-sm">
            Camera Off
          </div>
        )}
      </div>

      {/* Control bar */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-wrap items-center gap-4 z-10 bg-black/50 px-6 py-4 rounded-full backdrop-blur border border-white/10">
        <ControlButton
          onClick={toggleAudio}
          active={isAudioEnabled}
          icon={isAudioEnabled ? Mic : MicOff}
          label={isAudioEnabled ? 'Mute' : 'Unmute'}
        />
        <ControlButton
          onClick={toggleVideo}
          active={isVideoEnabled}
          icon={isVideoEnabled ? Video : VideoOff}
          label={isVideoEnabled ? 'Camera Off' : 'Camera On'}
        />
        <ControlButton
          onClick={startScreenShare}
          active={isScreenSharing}
          icon={MonitorUp}
          label={isScreenSharing ? 'Stop Share' : 'Share Screen'}
        />
        <ControlButton
          onClick={() => {
            setStatusSafe('connecting', 'Reconnecting…');
            cleanupPeerConnection();
            if (localStreamRef.current) {
              attachLocalTracks(localStreamRef.current);
            }
            hasInitiatedOfferRef.current = false;
            sendMessage({ type: 'ready', appointmentId, timestamp: Date.now() });
          }}
          icon={RefreshCcw}
          label="Rejoin"
        />
        <ControlButton
          icon={PhoneOff}
          label="Leave"
          onClick={endCall}
          danger
        />
      </div>

      {/* Footer info */}
      <div className="absolute bottom-6 left-6 text-white/70 text-sm flex items-center gap-3 z-10">
        <MessageSquare size={16} />
        <span>Secure video consultation • Chat & notes coming soon</span>
      </div>
    </div>
  );
};

export default VideoCall;
