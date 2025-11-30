import React from 'react';
import { Loader2, WifiOff, VideoOff } from 'lucide-react';

/**
 * VideoScreen component displays local and remote video streams
 */
const VideoScreen = ({
  localVideoRef,
  remoteVideoRef,
  isVideoEnabled,
  status,
  statusText,
  error,
  onRetry,
  peerDisplayName,
}) => {
  return (
    <div className="relative w-full h-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />

      {/* Remote video (main video) */}
      <div className="relative w-full h-full">
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover transition-opacity"
          style={{ opacity: status === 'live' ? 1 : 0.15 }}
        />

        {/* Status overlay when not connected */}
        {status !== 'live' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white/80 backdrop-blur-sm">
            {error ? (
              <>
                <WifiOff size={48} className="mb-4 text-red-400" />
                <p className="text-lg font-semibold mb-2 text-white">{error}</p>
                <p className="text-sm text-white/70 mb-6">{statusText}</p>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
                  >
                    Retry Connection
                  </button>
                )}
              </>
            ) : (
              <>
                <Loader2 className="animate-spin mb-4 text-blue-400" size={48} />
                <p className="text-lg font-semibold mb-2 text-white">{statusText}</p>
                <p className="text-sm text-white/60">
                  {peerDisplayName ? `Waiting for ${peerDisplayName}` : 'Connecting...'}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Local video preview (picture-in-picture) */}
      <div className="absolute bottom-36 right-8 w-64 h-40 rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl backdrop-blur z-10 bg-slate-900">
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        {!isVideoEnabled && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/90 text-white text-sm font-semibold">
            <div className="flex flex-col items-center gap-2">
              <VideoOff size={24} />
              <span>Camera Off</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoScreen;

