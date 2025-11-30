import React from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, RefreshCcw, Camera } from 'lucide-react';

/**
 * VideoControls component with call control buttons
 */
const VideoControls = ({
  isAudioEnabled,
  isVideoEnabled,
  onToggleAudio,
  onToggleVideo,
  onEndCall,
  onReconnect,
  onSwitchCamera,
  showSwitchCamera = false,
  disabled = false,
}) => {
  const ControlButton = ({ active, danger, icon: Icon, label, onClick, disabled: btnDisabled }) => (
    <button
      onClick={onClick}
      disabled={btnDisabled || disabled}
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

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-wrap items-center gap-4 z-10 bg-black/50 px-6 py-4 rounded-full backdrop-blur border border-white/10">
      <ControlButton
        onClick={onToggleAudio}
        active={isAudioEnabled}
        icon={isAudioEnabled ? Mic : MicOff}
        label={isAudioEnabled ? 'Mute' : 'Unmute'}
        disabled={disabled}
      />
      
      <ControlButton
        onClick={onToggleVideo}
        active={isVideoEnabled}
        icon={isVideoEnabled ? Video : VideoOff}
        label={isVideoEnabled ? 'Camera Off' : 'Camera On'}
        disabled={disabled}
      />

      {showSwitchCamera && (
        <ControlButton
          onClick={onSwitchCamera}
          active={false}
          icon={Camera}
          label="Switch Camera"
          disabled={disabled}
        />
      )}

      {onReconnect && (
        <ControlButton
          onClick={onReconnect}
          active={false}
          icon={RefreshCcw}
          label="Reconnect"
          disabled={disabled}
        />
      )}

      <ControlButton
        onClick={onEndCall}
        danger
        icon={PhoneOff}
        label="End Call"
        disabled={disabled}
      />
    </div>
  );
};

export default VideoControls;

