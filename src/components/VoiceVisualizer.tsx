import React, { useEffect, useRef } from 'react';
import { Mic, Volume2, Sparkles, Loader2 } from 'lucide-react';
import { audioController } from '../utils/audioUtils';

interface VoiceVisualizerProps {
  status: 'idle' | 'listening' | 'thinking' | 'speaking';
  onMicClick: () => void;
}

export const VoiceVisualizer: React.FC<VoiceVisualizerProps> = ({
  status,
  onMicClick,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Animated visualizer canvas using Web Audio API analyser
  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = audioController.getAnalyser();
    const dataArray = analyser ? new Uint8Array(analyser.frequencyBinCount) : new Uint8Array(32);

    const render = () => {
      if (analyser && status === 'speaking') {
        analyser.getByteFrequencyData(dataArray);
      } else {
        // Simulated ambient pulse
        for (let i = 0; i < dataArray.length; i++) {
          if (status === 'listening') {
            dataArray[i] = Math.floor(Math.sin(Date.now() / 150 + i) * 80 + 100);
          } else if (status === 'thinking') {
            dataArray[i] = Math.floor(Math.sin(Date.now() / 80 + i * 2) * 40 + 50);
          } else {
            dataArray[i] = Math.floor(Math.sin(Date.now() / 300 + i) * 15 + 20);
          }
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;
      const barCount = 28;
      const barWidth = (width / barCount) - 3;

      for (let i = 0; i < barCount; i++) {
        const val = dataArray[i % dataArray.length] || 10;
        const percent = val / 255;
        const barHeight = Math.max(6, percent * (height * 0.8));

        const x = i * (barWidth + 3) + 4;
        const y = centerY - barHeight / 2;

        let gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (status === 'speaking') {
          gradient.addColorStop(0, '#c9a050'); // Gold
          gradient.addColorStop(0.5, '#967332');
          gradient.addColorStop(1, '#4a3814');
        } else if (status === 'listening') {
          gradient.addColorStop(0, '#10b981'); // Emerald
          gradient.addColorStop(1, '#064e3b');
        } else if (status === 'thinking') {
          gradient.addColorStop(0, '#3b82f6'); // Blue
          gradient.addColorStop(1, '#1e3a8a');
        } else {
          gradient.addColorStop(0, '#888888'); // Muted grey
          gradient.addColorStop(1, '#222222');
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [status]);

  return (
    <div className="relative flex flex-col items-center justify-center p-8 sm:p-10 border border-[#ffffff15] bg-gradient-to-b from-[#1a1a1a] to-[#080808] my-4 overflow-hidden">
      {/* Radial Dotted Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#c9a050 0.5px, transparent 0.5px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* State Indicator Pill */}
      <div className="mb-6 relative z-10">
        {status === 'speaking' && (
          <div className="flex items-center gap-2 px-4 py-1.5 bg-[#c9a05015] text-[#c9a050] border border-[#c9a05040] text-[11px] font-mono tracking-widest uppercase animate-pulse">
            <Volume2 className="w-3.5 h-3.5 text-[#c9a050]" />
            <span>MysteryTalk AI Speaking...</span>
          </div>
        )}

        {status === 'listening' && (
          <div className="flex items-center gap-2 px-4 py-1.5 bg-emerald-950/40 text-emerald-300 border border-emerald-500/40 text-[11px] font-mono tracking-widest uppercase animate-pulse">
            <Mic className="w-3.5 h-3.5 text-emerald-400" />
            <span>Listening to Detective...</span>
          </div>
        )}

        {status === 'thinking' && (
          <div className="flex items-center gap-2 px-4 py-1.5 bg-blue-950/40 text-blue-300 border border-blue-500/40 text-[11px] font-mono tracking-widest uppercase">
            <Loader2 className="w-3.5 h-3.5 text-blue-400 animate-spin" />
            <span>Analyzing Case Records...</span>
          </div>
        )}

        {status === 'idle' && (
          <div className="flex items-center gap-2 px-4 py-1.5 bg-[#ffffff05] text-[#888] border border-[#ffffff15] text-[11px] font-mono tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5 text-[#c9a050]" />
            <span>Voice Host Ready • Ask a Question</span>
          </div>
        )}
      </div>

      {/* Glowing Gold Orbital Ring */}
      <div className="relative z-10 flex flex-col items-center mb-6">
        <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full border border-[#c9a05040] flex items-center justify-center relative">
          <div className="absolute inset-0 rounded-full border border-[#c9a05020] animate-ping opacity-20 pointer-events-none" />
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-[#c9a05030] to-transparent flex items-center justify-center">
            <Mic className={`w-10 h-10 ${status === 'listening' ? 'text-emerald-400 animate-bounce' : 'text-[#c9a050]'}`} />
          </div>
        </div>
      </div>

      {/* Audio Waveform Canvas */}
      <div className="relative z-10 w-full max-w-md h-16 mb-6 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={380}
          height={64}
          className="w-full h-full"
        />
      </div>

      {/* Mic Trigger Button */}
      <button
        onClick={onMicClick}
        id="voice-visualizer-mic-btn"
        className={`relative z-10 flex items-center gap-3 px-8 py-3.5 text-[11px] uppercase tracking-[0.2em] font-bold border transition-colors ${
          status === 'listening'
            ? 'bg-emerald-600 text-white border-emerald-400 animate-pulse'
            : 'border-[#c9a050] text-[#c9a050] hover:bg-[#c9a05010] bg-[#080808]'
        }`}
      >
        <Mic className="w-4 h-4" />
        <span>
          {status === 'listening'
            ? 'Listening... Click to Submit'
            : 'Click to Speak with AI Host'}
        </span>
      </button>
    </div>
  );
};

