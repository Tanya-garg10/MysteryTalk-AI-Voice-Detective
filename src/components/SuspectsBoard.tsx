import React from 'react';
import { Suspect } from '../types';
import { Eye, Lock, Unlock, AlertCircle, UserX } from 'lucide-react';

interface SuspectsBoardProps {
  suspects: Suspect[];
  onAskAboutSuspect: (suspectName: string) => void;
  onAccuseSuspect: (suspectName: string) => void;
  discoveredClues: string[];
}

export const SuspectsBoard: React.FC<SuspectsBoardProps> = ({
  suspects,
  onAskAboutSuspect,
  onAccuseSuspect,
  discoveredClues,
}) => {
  const isEvidenceDiscovered = (suspectId: string) => {
    if (suspectId === 'maya' && discoveredClues.includes('clue-maya-cctv')) return true;
    if (suspectId === 'ryan' && discoveredClues.includes('clue-ryan-cctv')) return true;
    if (suspectId === 'alex' && discoveredClues.includes('clue-alex-keycard')) return true;
    return false;
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('.') + '.';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#ffffff15] pb-3">
        <div>
          <h2 className="text-[11px] uppercase tracking-[0.3em] text-[#c9a050] font-bold">
            Subject Dossiers
          </h2>
          <p className="text-xs text-[#888]">
            Three individuals inside Royal Museum at 21:15 UTC.
          </p>
        </div>
        <span className="text-[10px] font-mono text-[#c9a050] bg-[#ffffff05] px-2.5 py-1 border border-[#ffffff15] uppercase tracking-wider">
          3 SUSPECTS LOGGED
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {suspects.map((suspect) => {
          const revealed = isEvidenceDiscovered(suspect.id);

          return (
            <div
              key={suspect.id}
              className={`bg-[#0a0a0a] border transition-colors flex flex-col justify-between p-5 space-y-4 ${
                revealed
                  ? 'border-[#c9a050]'
                  : 'border-[#ffffff15] hover:border-[#ffffff30]'
              }`}
            >
              {/* Header Info */}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-[#181818] border border-[#ffffff15] flex items-center justify-center text-xs font-bold text-[#f5f5f5] font-mono mr-3">
                    {getInitials(suspect.name)}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#f5f5f5]">{suspect.name}</h3>
                    <p className="text-[10px] text-[#c9a050] uppercase tracking-wider font-mono">
                      {suspect.role}
                    </p>
                  </div>
                </div>
                {revealed ? (
                  <span className="flex items-center gap-1 text-[9px] font-mono uppercase bg-[#c9a050] text-[#080808] px-2 py-0.5 font-bold">
                    <Unlock className="w-3 h-3" /> Contradiction
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[9px] font-mono uppercase text-[#888] bg-[#ffffff05] px-2 py-0.5 border border-[#ffffff10]">
                    <Lock className="w-3 h-3 text-[#555]" /> Locked
                  </span>
                )}
              </div>

              {/* Suspect Photo */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#050505] border border-[#ffffff10]">
                <img
                  src={suspect.image}
                  alt={suspect.name}
                  className="w-full h-full object-cover grayscale contrast-125 transition-all duration-500 hover:grayscale-0"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Alibi Quote */}
              <div className="space-y-1">
                <p className="text-[10px] uppercase text-[#888] font-mono tracking-wider">
                  Official Statement:
                </p>
                <p className="text-xs text-[#aaa] italic font-serif leading-relaxed bg-[#ffffff05] p-3 border-l-2 border-[#ffffff20]">
                  "{suspect.statement}"
                </p>
              </div>

              {/* Hidden Evidence Notice */}
              <div className="p-3 bg-[#ffffff05] border border-[#ffffff10] text-xs">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase mb-1">
                  {revealed ? (
                    <AlertCircle className="w-3.5 h-3.5 text-[#c9a050]" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#555]" />
                  )}
                  <span className={revealed ? 'text-[#c9a050] font-bold' : 'text-[#888]'}>
                    {revealed ? 'CCTV Contradiction:' : 'Evidence Record:'}
                  </span>
                </div>
                <p className={revealed ? 'text-[#f5f5f5]' : 'text-[#555] blur-[3px] select-none'}>
                  {revealed ? suspect.hiddenEvidence : 'Ask detective questions to uncover records.'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#ffffff10]">
                <button
                  onClick={() => onAskAboutSuspect(suspect.name)}
                  className="border border-[#ffffff20] text-[#e0e0e0] py-2 text-[10px] uppercase tracking-[0.15em] font-bold hover:border-[#c9a050] hover:text-[#c9a050] transition-colors flex items-center justify-center gap-1"
                >
                  <Eye className="w-3 h-3" />
                  Investigate
                </button>
                <button
                  onClick={() => onAccuseSuspect(suspect.name)}
                  className="border border-[#c9a050] text-[#c9a050] py-2 text-[10px] uppercase tracking-[0.15em] font-bold hover:bg-[#c9a05010] transition-colors flex items-center justify-center gap-1"
                >
                  <UserX className="w-3 h-3" />
                  Accuse
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

