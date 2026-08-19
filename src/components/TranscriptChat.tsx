import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { Send, Mic, MicOff, Volume2, User, HelpCircle } from 'lucide-react';
import { audioController } from '../utils/audioUtils';

interface TranscriptChatProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  onMicClick: () => void;
  isListening: boolean;
  suggestedQuestions: string[];
}

export const TranscriptChat: React.FC<TranscriptChatProps> = ({
  messages,
  onSendMessage,
  isLoading,
  onMicClick,
  isListening,
  suggestedQuestions,
}) => {
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handlePlayAudio = (audioBase64?: string) => {
    if (audioBase64) {
      audioController.playBase64Pcm(audioBase64);
    }
  };

  return (
    <div className="flex flex-col h-[540px] bg-[#0a0a0a] border border-[#ffffff15] shadow-2xl overflow-hidden">
      {/* Chat Header */}
      <div className="px-5 py-3.5 bg-[#080808] border-b border-[#ffffff15] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#c9a050] animate-pulse" />
          <span className="text-[10px] font-mono font-bold tracking-[0.25em] text-[#e0e0e0] uppercase">
            Investigation Transcript Log
          </span>
        </div>
        <span className="text-[10px] font-mono text-[#c9a050] bg-[#ffffff05] px-2.5 py-0.5 border border-[#ffffff10] uppercase">
          GEMINI VOICE HOST ACTIVE
        </span>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin scrollbar-thumb-stone-800">
        {messages.map((msg) => {
          const isAI = msg.sender === 'ai';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
            >
              {isAI && (
                <div className="w-8 h-8 bg-[#181818] border border-[#c9a050]/50 flex items-center justify-center text-[#c9a050] font-mono font-bold text-[11px] shrink-0">
                  AI
                </div>
              )}

              <div
                className={`max-w-[85%] p-4 space-y-1.5 ${
                  isAI
                    ? 'bg-[#ffffff05] text-[#f5f5f5] border-l-2 border-[#c9a050] border-y border-r border-[#ffffff10]'
                    : 'bg-[#181818] text-[#e0e0e0] border border-[#ffffff20] ml-auto'
                }`}
              >
                <div className="flex items-center justify-between gap-3 text-[10px] font-mono text-[#888]">
                  <span className="uppercase font-bold tracking-wider text-[#c9a050]">
                    {isAI ? 'MysteryTalk AI Host' : 'Detective'}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>

                <p className="text-sm font-sans leading-relaxed text-[#e0e0e0]">
                  {msg.text}
                </p>

                {/* Audio playback button if base64 audio exists */}
                {isAI && msg.audioBase64 && (
                  <button
                    onClick={() => handlePlayAudio(msg.audioBase64)}
                    className="flex items-center gap-1.5 text-[10px] uppercase font-mono tracking-wider text-[#c9a050] border border-[#c9a050] hover:bg-[#c9a05010] px-2.5 py-1 transition-colors mt-2"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Replay Voice</span>
                  </button>
                )}
              </div>

              {!isAI && (
                <div className="w-8 h-8 bg-[#181818] border border-[#ffffff20] flex items-center justify-center text-[#aaa] font-mono text-xs shrink-0">
                  <User className="w-4 h-4 text-[#c9a050]" />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Thinking Pulse */}
        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#181818] border border-[#c9a050]/50 flex items-center justify-center text-[#c9a050] font-mono font-bold text-[11px] shrink-0">
              AI
            </div>
            <div className="p-3 bg-[#ffffff05] border border-[#ffffff10] text-xs font-mono text-[#888] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#c9a050] animate-ping" />
              <span>Analyzing clues & generating voice response...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Inquiry Pills */}
      <div className="px-4 py-2.5 bg-[#080808] border-t border-[#ffffff10] flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[10px] font-mono text-[#888] uppercase whitespace-nowrap flex items-center gap-1">
          <HelpCircle className="w-3 h-3 text-[#c9a050]" /> Quick Ask:
        </span>
        {suggestedQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => {
              if (!isLoading) onSendMessage(q);
            }}
            disabled={isLoading}
            className="whitespace-nowrap text-xs font-sans text-[#aaa] hover:text-[#f5f5f5] bg-[#ffffff05] hover:bg-[#c9a05010] px-3 py-1 border border-[#ffffff15] hover:border-[#c9a050] transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Text & Speech Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="p-3 bg-[#080808] border-t border-[#ffffff15] flex items-center gap-2"
      >
        <button
          type="button"
          onClick={onMicClick}
          className={`p-2.5 border transition-colors ${
            isListening
              ? 'bg-emerald-600 text-white border-emerald-400 animate-pulse'
              : 'border-[#ffffff20] text-[#aaa] hover:border-[#c9a050] hover:text-[#c9a050] bg-[#0a0a0a]'
          }`}
          title={isListening ? "Listening... Click to stop" : "Speak with Voice Recognition"}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask a question about Maya, Ryan, Alex, or CCTV logs..."
          disabled={isLoading}
          className="flex-1 bg-[#0a0a0a] text-[#f5f5f5] text-sm px-4 py-2.5 border border-[#ffffff15] focus:outline-none focus:border-[#c9a050] placeholder:text-[#666]"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="p-2.5 border border-[#c9a050] text-[#c9a050] hover:bg-[#c9a05015] font-bold transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

