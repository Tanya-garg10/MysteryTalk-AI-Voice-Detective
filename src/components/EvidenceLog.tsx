import React from 'react';
import { ClueItem } from '../types';
import { Camera, Key, Clock, CheckCircle2, Lock } from 'lucide-react';

interface EvidenceLogProps {
  clues: ClueItem[];
  discoveredClues: string[];
  onAskAboutClue: (title: string) => void;
}

export const EvidenceLog: React.FC<EvidenceLogProps> = ({
  clues,
  discoveredClues,
  onAskAboutClue,
}) => {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'cctv':
        return <Camera className="w-4 h-4 text-[#c9a050]" />;
      case 'keycard':
        return <Key className="w-4 h-4 text-[#c9a050]" />;
      default:
        return <Clock className="w-4 h-4 text-[#c9a050]" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#ffffff15] pb-3">
        <div>
          <h2 className="text-[11px] uppercase tracking-[0.3em] text-[#c9a050] font-bold">
            Investigation Log & Evidence
          </h2>
          <p className="text-xs text-[#888]">
            Audit logs and security records surrounding 21:15 UTC incident window.
          </p>
        </div>
        <span className="text-[10px] font-mono text-[#888] bg-[#ffffff05] px-2.5 py-1 border border-[#ffffff15] uppercase tracking-wider">
          TIMELINE AUDIT
        </span>
      </div>

      {/* Timeline Stream */}
      <div className="space-y-3">
        {clues.map((clue) => {
          const isRevealed = clue.revealed || discoveredClues.includes(clue.id);

          return (
            <div
              key={clue.id}
              className={`p-4 border transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                isRevealed
                  ? 'bg-[#0a0a0a] border-l-2 border-l-[#c9a050] border-y border-r border-[#ffffff15]'
                  : 'bg-[#ffffff05] border-l-2 border-l-[#ffffff20] border-y border-r border-[#ffffff10]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-[#181818] border border-[#ffffff15] shrink-0">
                  {getCategoryIcon(clue.category)}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono text-[#c9a050] font-bold">
                      {clue.time} UTC
                    </span>
                    <h3 className="text-sm font-semibold font-serif text-[#f5f5f5]">
                      {clue.title}
                    </h3>
                    {isRevealed ? (
                      <span className="flex items-center gap-1 text-[9px] font-mono text-[#c9a050] bg-[#c9a05010] px-2 py-0.5 border border-[#c9a05030] uppercase font-bold">
                        <CheckCircle2 className="w-3 h-3" /> VERIFIED
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[9px] font-mono text-[#777] bg-[#ffffff05] px-2 py-0.5 border border-[#ffffff10] uppercase">
                        <Lock className="w-3 h-3" /> UNCHECKED
                      </span>
                    )}
                  </div>

                  <p className={`text-xs leading-relaxed ${isRevealed ? 'text-[#aaa]' : 'text-[#666]'}`}>
                    {isRevealed
                      ? clue.description
                      : 'Investigate this timeframe with MysteryTalk AI host to uncover details.'}
                  </p>
                </div>
              </div>

              {!isRevealed && (
                <button
                  onClick={() => onAskAboutClue(clue.title)}
                  className="whitespace-nowrap border border-[#c9a050] text-[#c9a050] text-[10px] uppercase tracking-[0.15em] font-bold px-3 py-1.5 hover:bg-[#c9a05010] transition-colors self-end sm:self-center"
                >
                  Check Log
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

