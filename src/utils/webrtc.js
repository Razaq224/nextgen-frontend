/**
 * WebRTC utility functions for video calling
 */

// ICE servers for WebRTC connection
export const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

/**
 * Gets the WebSocket base URL for signaling
 * 
 * TESTING MODE: Supports backend IP override via:
 * 1. URL parameter: ?backend=IP_ADDRESS
 * 2. Environment variable: VITE_BACKEND_IP
 * 3. Fallback: window.location.hostname (works when both laptops access same frontend)
 * 
 * IMPORTANT: For LAN testing, always uses ws:// (not wss://) since backend doesn't support HTTPS WebSocket
 */
export const getWsBaseUrl = () => {
  console.log('[WebSocket Debug] ===== Starting WebSocket URL generation =====');
  console.log('[WebSocket Debug] Current URL:', window.location.href);
  console.log('[WebSocket Debug] Protocol:', window.location.protocol);
  console.log('[WebSocket Debug] Hostname:', window.location.hostname);
  console.log('[WebSocket Debug] Port:', window.location.port);
  
  // Check for explicit WebSocket URL in environment variable (highest priority)
  if (import.meta.env.VITE_WS_BASE_URL) {
    console.log('[WebSocket Debug] Using VITE_WS_BASE_URL:', import.meta.env.VITE_WS_BASE_URL);
    return import.meta.env.VITE_WS_BASE_URL;
  }
  
  // Get backend IP from URL parameter (for testing: ?backend=10.162.201.231)
  const urlParams = new URLSearchParams(window.location.search);
  const backendFromUrl = urlParams.get('backend');
  console.log('[WebSocket Debug] Backend from URL parameter:', backendFromUrl || 'none');
  
  // Get backend IP from environment variable
  const backendFromEnv = import.meta.env.VITE_BACKEND_IP;
  console.log('[WebSocket Debug] Backend from env variable:', backendFromEnv || 'none');
  
  // Determine backend host
  let backendHost;
  if (backendFromUrl) {
    // Use URL parameter (for testing)
    backendHost = backendFromUrl;
    console.log('[WebSocket Debug] ✅ Using backend IP from URL parameter:', backendHost);
  } else if (backendFromEnv) {
    // Use environment variable
    backendHost = backendFromEnv;
    console.log('[WebSocket Debug] ✅ Using backend IP from environment variable:', backendHost);
  } else {
    // Fallback: use frontend's hostname (works when both laptops access same frontend server)
    backendHost = window.location.hostname;
    console.log('[WebSocket Debug] ✅ Using frontend hostname as backend:', backendHost);
  }
  
  // FOR LAN TESTING: Always use ws:// (not wss://) since backend doesn't support HTTPS WebSocket
  // Even if frontend is accessed via HTTPS, backend WebSocket is on HTTP
  const protocol = "ws"; // Force ws:// for LAN testing
  const port = import.meta.env.PROD ? window.location.port || '8080' : '8080';
  const wsUrl = `${protocol}://${backendHost}:${port}/ws/video`;
  
  console.log('[WebSocket Debug] ✅ Final WebSocket URL:', wsUrl);
  console.log('[WebSocket Debug] Protocol used:', protocol, '(forced ws:// for LAN testing)');
  console.log('[WebSocket Debug] ===== WebSocket URL generation complete =====');
  
  return wsUrl;
};

/**
 * Creates a new RTCPeerConnection with ICE servers
 */
export const createPeerConnection = (onTrack, onIceCandidate, onConnectionStateChange) => {
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

  if (onTrack) {
    pc.ontrack = (event) => {
      onTrack(event);
    };
  }

  if (onIceCandidate) {
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        onIceCandidate(event.candidate);
      }
    };
  }

  if (onConnectionStateChange) {
    pc.onconnectionstatechange = () => {
      onConnectionStateChange(pc.connectionState);
    };

    pc.oniceconnectionstatechange = () => {
      onConnectionStateChange(pc.iceConnectionState);
    };
  }

  return pc;
};

/**
 * Requests user media (camera and microphone)
 */
export const getUserMedia = async (constraints = { video: true, audio: true }) => {
  try {
    return await navigator.mediaDevices.getUserMedia(constraints);
  } catch (error) {
    console.error('Error getting user media:', error);
    // Provide user-friendly error message
    if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
      const friendlyError = new Error('Camera or microphone permissions blocked. Please enable them in browser settings.');
      friendlyError.name = error.name;
      throw friendlyError;
    }
    throw error;
  }
};

/**
 * Adds local media tracks to peer connection
 */
export const addLocalTracks = (pc, stream) => {
  if (!pc || !stream) return;
  
  stream.getTracks().forEach((track) => {
    pc.addTrack(track, stream);
  });
};

/**
 * Creates and sends a WebRTC offer
 */
export const createOffer = async (pc, onOffer) => {
  try {
    const offer = await pc.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: true,
    });
    await pc.setLocalDescription(offer);
    if (onOffer) {
      onOffer(offer);
    }
    return offer;
  } catch (error) {
    console.error('Error creating offer:', error);
    throw error;
  }
};

/**
 * Handles incoming offer and creates answer
 */
export const handleOffer = async (pc, offer, onAnswer) => {
  try {
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: true,
    });
    await pc.setLocalDescription(answer);
    if (onAnswer) {
      onAnswer(answer);
    }
    return answer;
  } catch (error) {
    console.error('Error handling offer:', error);
    throw error;
  }
};

/**
 * Handles incoming answer
 */
export const handleAnswer = async (pc, answer) => {
  try {
    await pc.setRemoteDescription(new RTCSessionDescription(answer));
  } catch (error) {
    console.error('Error handling answer:', error);
    throw error;
  }
};

/**
 * Adds ICE candidate to peer connection
 */
export const addIceCandidate = async (pc, candidate) => {
  try {
    if (pc.remoteDescription) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    } else {
      // Store candidate for later if remote description not set yet
      return candidate;
    }
  } catch (error) {
    console.error('Error adding ICE candidate:', error);
    throw error;
  }
};

/**
 * Cleans up peer connection
 */
export const cleanupPeerConnection = (pc) => {
  if (pc) {
    pc.ontrack = null;
    pc.onicecandidate = null;
    pc.onconnectionstatechange = null;
    pc.oniceconnectionstatechange = null;
    pc.close();
  }
};

/**
 * Cleans up media streams
 */
export const cleanupMediaStream = (stream) => {
  if (stream) {
    stream.getTracks().forEach((track) => {
      track.stop();
    });
  }
};

/**
 * Toggles a track in a stream (video or audio)
 */
export const toggleTrack = (stream, kind, enabled) => {
  if (!stream) return false;
  
  const tracks = stream.getTracks();
  const track = tracks.find((t) => t.kind === kind);
  
  if (track) {
    track.enabled = enabled;
    return track.enabled;
  }
  
  return false;
};

