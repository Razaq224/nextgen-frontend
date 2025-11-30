import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import VideoScreen from '../components/video-call/VideoScreen';
import VideoControls from '../components/video-call/VideoControls';
import {
  createPeerConnection,
  getUserMedia,
  addLocalTracks,
  createOffer,
  handleOffer as handleOfferUtil,
  handleAnswer as handleAnswerUtil,
  addIceCandidate,
  cleanupPeerConnection,
  cleanupMediaStream,
  toggleTrack,
  getWsBaseUrl,
} from '../utils/webrtc';
import { ShieldCheck, Clock } from 'lucide-react';

/**
 * VideoCall page component for /video/:roomId route
 * Handles complete WebRTC video calling with signaling
 */
const VideoCall = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // State management
  const [status, setStatus] = useState('preparing'); // preparing | connecting | live | ended
  const [statusText, setStatusText] = useState('Initializing...');
  const [error, setError] = useState(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [peerDisplayName, setPeerDisplayName] = useState('Participant');

  // Refs for WebRTC
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const socketRef = useRef(null);
  const timerRef = useRef(null);
  const hasInitiatedOfferRef = useRef(false);
  const pendingCandidatesRef = useRef([]);

  /**
   * Updates status and status text safely
   */
  const setStatusSafe = useCallback((newStatus, newStatusText) => {
    setStatus(newStatus);
    if (newStatusText) {
      setStatusText(newStatusText);
    }
  }, []);

  /**
   * Formats call duration as MM:SS
   */
  const formatDuration = useCallback((seconds) => {
    const mins = Math.floor(seconds / 60)
      .toString()
      .padStart(2, '0');
    const secs = Math.floor(seconds % 60)
      .toString()
      .padStart(2, '0');
    return `${mins}:${secs}`;
  }, []);

  /**
   * Sends message via WebSocket
   */
  const sendMessage = useCallback((payload) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(payload));
    }
  }, []);

  /**
   * Handles remote track event
   */
  const handleRemoteTrack = useCallback(
    (event) => {
      const [stream] = event.streams;
      if (stream && remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
        setStatusSafe('live', 'Connected');
      }
    },
    [setStatusSafe]
  );

  /**
   * Handles ICE candidate
   */
  const handleIceCandidate = useCallback(
    (candidate) => {
      sendMessage({
        type: 'ice-candidate',
        roomId,
        candidate: candidate.toJSON(),
      });
    },
    [roomId, sendMessage]
  );

  /**
   * Handles connection state changes
   */
  const handleConnectionStateChange = useCallback((state) => {
    if (state === 'connected' || state === 'completed') {
      setStatusSafe('live', 'Connected');
    } else if (state === 'connecting' || state === 'checking') {
      setStatusSafe('connecting', 'Connecting...');
    } else if (state === 'disconnected' || state === 'failed') {
      setStatusSafe('connecting', 'Reconnecting...');
    }
  }, [setStatusSafe]);

  /**
   * Flushes pending ICE candidates
   */
  const flushPendingCandidates = useCallback(async () => {
    const pc = peerConnectionRef.current;
    if (!pc || !pc.remoteDescription) return;

    const pending = [...pendingCandidatesRef.current];
    pendingCandidatesRef.current = [];

    for (const candidate of pending) {
      try {
        await addIceCandidate(pc, candidate);
      } catch (err) {
        console.error('Failed to add pending ICE candidate', err);
      }
    }
  }, []);

  /**
   * Creates peer connection
   */
  const createPC = useCallback(() => {
    if (peerConnectionRef.current) {
      cleanupPeerConnection(peerConnectionRef.current);
    }

    const pc = createPeerConnection(
      handleRemoteTrack,
      handleIceCandidate,
      handleConnectionStateChange
    );

    peerConnectionRef.current = pc;
    return pc;
  }, [handleRemoteTrack, handleIceCandidate, handleConnectionStateChange]);

  /**
   * Initiates call by creating offer
   */
  const initiateCall = useCallback(async () => {
    if (!peerConnectionRef.current) {
      createPC();
      if (localStreamRef.current) {
        addLocalTracks(peerConnectionRef.current, localStreamRef.current);
      }
    }

    try {
      hasInitiatedOfferRef.current = true;
      const offer = await createOffer(peerConnectionRef.current, (offer) => {
        sendMessage({
          type: 'offer',
          roomId,
          sdp: offer,
        });
      });
      setStatusSafe('connecting', 'Calling...');
    } catch (err) {
      console.error('Failed to create offer', err);
      setError('Failed to start call. Please try again.');
    }
  }, [roomId, createPC, sendMessage, setStatusSafe]);

  /**
   * Handles incoming offer
   */
  const handleOffer = useCallback(
    async (offerData) => {
      const pc = peerConnectionRef.current ?? createPC();

      if (localStreamRef.current && !pc.getSenders().length) {
        addLocalTracks(pc, localStreamRef.current);
      }

      try {
        await handleOfferUtil(pc, offerData, async (answer) => {
          sendMessage({
            type: 'answer',
            roomId,
            sdp: answer,
          });
        });
        await flushPendingCandidates();
        setStatusSafe('connecting', 'Responding...');
      } catch (err) {
        console.error('Error handling offer', err);
        setError('Failed to join call.');
      }
    },
    [roomId, createPC, sendMessage, setStatusSafe, flushPendingCandidates]
  );

  /**
   * Handles incoming answer
   */
  const handleAnswer = useCallback(
    async (answerData) => {
      const pc = peerConnectionRef.current;
      if (!pc) return;

      try {
        await handleAnswerUtil(pc, answerData);
        await flushPendingCandidates();
      } catch (err) {
        console.error('Error handling answer', err);
      }
    },
    [flushPendingCandidates]
  );

  /**
   * Handles incoming ICE candidate
   */
  const handleIceCandidateMessage = useCallback(
    async (candidate) => {
      const pc = peerConnectionRef.current;
      if (!pc) return;

      const pending = await addIceCandidate(pc, candidate);
      if (pending) {
        pendingCandidatesRef.current.push(pending);
      }
    },
    []
  );

  /**
   * Requests media permissions and starts local stream
   */
  const requestMedia = useCallback(async () => {
    try {
      const stream = await getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });

      localStreamRef.current = stream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Add tracks to peer connection if it exists
      if (peerConnectionRef.current) {
        addLocalTracks(peerConnectionRef.current, stream);
      }

      return stream;
    } catch (err) {
      console.error('Media permission error', err);
      const errorMessage = err.message || 'Camera or microphone permission denied. Please allow access and reload.';
      setError(errorMessage);
      setStatusSafe('ended', 'Access denied');
      throw err;
    }
  }, [setStatusSafe]);

  /**
   * Connects to WebSocket signaling server
   */
  const connectSocket = useCallback(() => {
    const wsUrl = getWsBaseUrl();
    console.log('[VideoCall] Attempting to create WebSocket connection to:', wsUrl);
    console.log('[VideoCall] Room ID:', roomId);
    
    try {
      const socket = new WebSocket(wsUrl);
      socketRef.current = socket;
      
      console.log('[VideoCall] WebSocket object created, readyState:', socket.readyState, '(0=CONNECTING)');

      socket.onopen = () => {
        console.log('[VideoCall] ✅ WebSocket connection OPENED successfully!');
        console.log('[VideoCall] WebSocket readyState:', socket.readyState, '(1=OPEN)');
        setStatusSafe('connecting', 'Joining room...');

        // Join the room
        const joinMessage = {
          type: 'join',
          roomId,
          userId: String(user?.id || 'guest'),
          role: user?.role || 'GUEST',
          displayName: user?.name || 'Guest',
        };
        console.log('[VideoCall] Sending join message:', joinMessage);
        sendMessage(joinMessage);
      };

      socket.onerror = (error) => {
        console.error('[VideoCall] ❌ WebSocket ERROR:', error);
        console.error('[VideoCall] Error details:', {
          type: error.type,
          target: error.target,
          readyState: socket.readyState,
          url: wsUrl
        });
        setError('Unable to connect to signaling server. Check console for details.');
      };

      socket.onclose = (event) => {
        console.log('[VideoCall] WebSocket connection CLOSED');
        console.log('[VideoCall] Close event details:', {
          code: event.code,
          reason: event.reason,
          wasClean: event.wasClean,
          readyState: socket.readyState
        });
        if (status !== 'ended') {
          setStatusSafe('ended', 'Connection lost');
        }
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('[VideoCall] ✅ WebSocket message received:', data.type);

        switch (data.type) {
          case 'joined':
            setStatusSafe('connecting', 'Waiting for other participant...');
            break;

          case 'participant-joined':
            setPeerDisplayName(data.displayName || 'Participant');
            setStatusSafe('connecting', `${data.displayName} joined. Connecting...`);
            // Auto-initiate call after a brief delay, ensuring we have media first
            setTimeout(() => {
              if (!hasInitiatedOfferRef.current && localStreamRef.current) {
                initiateCall();
              }
            }, 1000);
            break;

          case 'participant-left':
            setStatusSafe('ended', 'Other participant left');
            stopTimer();
            break;

          case 'offer':
            handleOffer(data.sdp);
            break;

          case 'answer':
            handleAnswer(data.sdp);
            break;

          case 'ice-candidate':
            handleIceCandidateMessage(data.candidate);
            break;

          case 'error':
            setError(data.message || 'Signaling error occurred');
            break;

          default:
            console.log('Unknown message type:', data.type);
        }
        } catch (err) {
          console.error('[VideoCall] ❌ Error parsing WebSocket message:', err);
        }
      };
      
    } catch (error) {
      console.error('[VideoCall] ❌ Failed to create WebSocket:', error);
      console.error('[VideoCall] Error details:', {
        message: error.message,
        name: error.name,
        stack: error.stack
      });
      setError('Failed to create WebSocket connection: ' + error.message);
    }
  }, [
    roomId,
    user,
    setStatusSafe,
    sendMessage,
    initiateCall,
    handleOffer,
    handleAnswer,
    handleIceCandidateMessage,
    status,
  ]);

  /**
   * Starts the call timer
   */
  const startTimer = useCallback(() => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
  }, []);

  /**
   * Stops the call timer
   */
  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /**
   * Initializes the call
   */
  const initializeCall = useCallback(async () => {
    setError(null);
    setCallDuration(0);
    hasInitiatedOfferRef.current = false;
    pendingCandidatesRef.current = [];

    try {
      await requestMedia();
      connectSocket();
    } catch (err) {
      console.error('Failed to initialize call', err);
    }
  }, [requestMedia, connectSocket]);

  /**
   * Cleanup function
   */
  const cleanup = useCallback(() => {
    stopTimer();
    cleanupPeerConnection(peerConnectionRef.current);
    cleanupMediaStream(localStreamRef.current);
    
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }

    if (socketRef.current) {
      sendMessage({ type: 'leave' });
      socketRef.current.close();
    }

    localStreamRef.current = null;
    peerConnectionRef.current = null;
    hasInitiatedOfferRef.current = false;
    pendingCandidatesRef.current = [];
  }, [stopTimer, sendMessage]);

  /**
   * Effect: Initialize call on mount
   */
  useEffect(() => {
    initializeCall();

    return () => {
      cleanup();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * Effect: Start timer when call goes live
   */
  useEffect(() => {
    if (status === 'live') {
      startTimer();
    } else {
      stopTimer();
    }
  }, [status, startTimer, stopTimer]);

  /**
   * Toggle video on/off
   */
  const toggleVideo = useCallback(() => {
    if (localStreamRef.current) {
      const enabled = toggleTrack(localStreamRef.current, 'video', !isVideoEnabled);
      setIsVideoEnabled(enabled);
    }
  }, [isVideoEnabled]);

  /**
   * Toggle audio on/off
   */
  const toggleAudio = useCallback(() => {
    if (localStreamRef.current) {
      const enabled = toggleTrack(localStreamRef.current, 'audio', !isAudioEnabled);
      setIsAudioEnabled(enabled);
    }
  }, [isAudioEnabled]);

  /**
   * End call
   */
  const endCall = useCallback(() => {
    cleanup();
    setStatusSafe('ended', 'Call ended');
    setTimeout(() => {
      navigate('/');
    }, 2000);
  }, [cleanup, setStatusSafe, navigate]);

  /**
   * Reconnect call
   */
  const reconnect = useCallback(() => {
    cleanup();
    setTimeout(() => {
      initializeCall();
    }, 500);
  }, [cleanup, initializeCall]);

  /**
   * Switch camera (placeholder - would need to enumerate devices)
   */
  const switchCamera = useCallback(() => {
    // TODO: Implement camera switching
    console.log('Camera switching not yet implemented');
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
      <div className="absolute top-6 left-6 flex flex-col gap-2 text-white z-20 drop-shadow-lg">
        <div className="px-5 py-3 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10">
          <div className="text-sm uppercase tracking-wide text-white/70 mb-1">
            Video Consultation
          </div>
          <div className="text-2xl font-semibold mb-1">{peerDisplayName}</div>
          <div className="text-sm text-white/70 flex items-center gap-2">
            <ShieldCheck size={16} />
            <span>Secure connection</span>
            {status === 'live' && (
              <>
                <span className="mx-2">•</span>
                <Clock size={16} />
                <span>{formatDuration(callDuration)}</span>
              </>
            )}
          </div>
        </div>
        <div className="px-4 py-2 rounded-full bg-black/30 backdrop-blur">
          <span className="text-xs font-semibold uppercase tracking-wide text-white/70">
            Room: {roomId}
          </span>
        </div>
      </div>

      {/* Video Screen */}
      <div className="flex-1 relative">
        <VideoScreen
          localVideoRef={localVideoRef}
          remoteVideoRef={remoteVideoRef}
          isVideoEnabled={isVideoEnabled}
          status={status}
          statusText={statusText}
          error={error}
          onRetry={initializeCall}
          peerDisplayName={peerDisplayName}
        />
      </div>

      {/* Controls */}
      <VideoControls
        isAudioEnabled={isAudioEnabled}
        isVideoEnabled={isVideoEnabled}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onEndCall={endCall}
        onReconnect={reconnect}
        onSwitchCamera={switchCamera}
        showSwitchCamera={false}
        disabled={status === 'ended'}
      />
    </div>
  );
};

export default VideoCall;

