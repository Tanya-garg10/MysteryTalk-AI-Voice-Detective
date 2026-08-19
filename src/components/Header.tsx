import React from 'react';
import { Volume2, VolumeX, Mic, Radio, RotateCcw, Clock, AlertTriangle } from 'lucide-react';

interface HeaderProps {
  isMuted: boolean;
  onToggleMute: () => void;
  isLiveMode: boolean;
  onToggleLiveMode: () => void;
  onResetGame: () => void;
  discoveredCount: number;
  timeLeft: number;
}

export const Header: React.FC<HeaderProps> = ({
  isMuted,
  onToggleMute,
  isLiveMode,
  onToggleLiveMode,
  onResetGame,
  discoveredCount,
  timeLeft,
}) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isUrgent = timeLeft <= 300 && timeLeft > 0; // <= 5 mins
  const isCritical = timeLeft <= 60 && timeLeft > 0; // <= 1 min
  const isExpired = timeLeft <= 0;

  return (
    <header className="border-b border-[#ffffff15] bg-[#080808]/95 backdrop-blur-md sticky top-0 z-40 px-6 sm:px-10 py-5">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Title & Metadata */}
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-[0.4em] text-[#888] font-bold mb-1 flex items-center gap-2">
            Incident Response
            <span className="text-[9px] font-mono text-[#c9a050] bg-[#c9a05015] px-1.5 py-0.5 border border-[#c9a05030]">
              AGORA RTC VOICE
            </span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif italic tracking-tight text-[#f5f5f5] flex items-center gap-2">
            MysteryTalk{' '}
            <span className="text-[12px] sm:text-[14px] not-italic opacity-40 font-mono">
              AI-DET.04
            </span>
          </h1>
        </div>

        {/* Case Info & Countdown Timer */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Case ID */}
            <div className="flex flex-col items-start sm:items-end">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#888]">Case ID</span>
              <span className="text-xs sm:text-sm font-mono text-[#c9a050]">#BD-915-RM</span>
            </div>

            <div className="w-[1px] h-8 bg-[#ffffff15] hidden sm:block"></div>

            {/* Countdown Timer */}
            <div
              id="case-countdown-timer"
              className={`flex flex-col items-start sm:items-end px-2.5 py-1 rounded transition-colors ${
                isExpired
                  ? 'bg-red-950/40 border border-red-800/60'
                  : isCritical
                  ? 'bg-red-950/20 border border-red-900/40'
                  : isUrgent
                  ? 'bg-amber-950/20 border border-amber-900/40'
                  : 'bg-[#ffffff05] border border-[#ffffff10]'
              }`}
            >
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#888] flex items-center gap-1">
                {isExpired || isCritical ? (
                  <AlertTriangle className="w-3 h-3 text-red-400 animate-pulse" />
                ) : (
                  <Clock className="w-3 h-3 text-[#c9a050]" />
                )}
                Time Limit
              </span>
              <span
                className={`text-xs sm:text-sm font-mono font-bold flex items-center gap-1.5 ${
                  isExpired
                    ? 'text-red-500 animate-pulse'
                    : isCritical
                    ? 'text-red-400 animate-pulse'
                    : isUrgent
                    ? 'text-amber-400'
                    : 'text-[#c9a050]'
                }`}
              >
                {formatTime(timeLeft)}
                {isExpired ? (
                  <span className="text-[9px] uppercase tracking-wider px-1 py-0.2 bg-red-950 text-red-400 border border-red-700 font-sans font-semibold">
                    EXPIRED
                  </span>
                ) : isCritical ? (
                  <span className="text-[9px] uppercase tracking-wider px-1 py-0.2 bg-red-950 text-red-400 border border-red-800/80 font-sans font-semibold">
                    URGENT
                  </span>
                ) : null}
              </span>
            </div>

            <div className="w-[1px] h-8 bg-[#ffffff15] hidden sm:block"></div>

            {/* Evidence Counter */}
            <div className="flex flex-col items-start sm:items-end">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#888]">Evidence</span>
              <span className="text-xs sm:text-sm flex items-center font-mono text-[#e0e0e0]">
                <span className="w-2 h-2 rounded-full bg-[#c9a050] mr-2 animate-pulse"></span>
                {discoveredCount}/3 REVEALED
              </span>
            </div>
          </div>

          <div className="w-[1px] h-8 bg-[#ffffff15] hidden md:block"></div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Live Stream Mode Toggle */}
            <button
              onClick={onToggleLiveMode}
              id="mode-toggle-btn"
              className={`flex items-center gap-2 text-[11px] uppercase tracking-[0.15em] font-bold px-3 py-2 border transition-colors ${
                isLiveMode
                  ? 'border-[#c9a050] text-[#c9a050] bg-[#c9a05015]'
                  : 'border-[#ffffff20] text-[#aaa] hover:text-[#f5f5f5] hover:border-[#ffffff40] bg-[#0a0a0a]'
              }`}
              title={isLiveMode ? "Streaming Live Voice Mode" : "Switch to Live Voice Mode"}
            >
              {isLiveMode ? (
                <>
                  <Radio className="w-3.5 h-3.5 text-[#c9a050] animate-pulse" />
                  <span>Live Stream</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5 text-[#888]" />
                  <span>Push-to-Talk</span>
                </>
              )}
            </button>

            {/* Mute Button */}
            <button
              onClick={onToggleMute}
              id="mute-toggle-btn"
              className={`p-2 border transition-colors ${
                isMuted
                  ? 'border-red-800 text-red-400 bg-red-950/20'
                  : 'border-[#ffffff20] text-[#c9a050] hover:border-[#c9a050] bg-[#0a0a0a]'
              }`}
              title={isMuted ? "Unmute AI Voice Host" : "Mute AI Voice Host"}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Reset Case */}
            <button
              onClick={onResetGame}
              id="reset-game-btn"
              className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.15em] font-bold text-[#888] hover:text-[#f5f5f5] bg-[#0a0a0a] border border-[#ffffff20] hover:border-[#ffffff40] px-3 py-2 transition-colors"
              title="Restart Case"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Restart</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
