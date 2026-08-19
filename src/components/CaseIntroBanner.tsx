import React from 'react';
import { INITIAL_CASE_INFO } from '../data/caseData';

export const CaseIntroBanner: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-[#0a0a0a] border border-[#ffffff15] p-6 sm:p-8 shadow-2xl">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Crime Scene Photo */}
        <div className="md:col-span-5 relative group">
          <div className="aspect-[16/9] overflow-hidden border border-[#ffffff15] bg-[#050505] relative">
            <img
              src={INITIAL_CASE_INFO.heroImage}
              alt="Crime Scene"
              className="w-full h-full object-cover grayscale contrast-125 transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent opacity-80" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase bg-[#080808]/90 text-[#c9a050] px-2.5 py-1 border border-[#c9a050]/40 backdrop-blur">
                CRIME SCENE #01
              </span>
              <span className="text-[10px] font-mono text-[#888] bg-[#080808]/80 px-2 py-0.5 border border-[#ffffff10]">
                EVIDENCE RECORD
              </span>
            </div>
          </div>
        </div>

        {/* Case Dossier Summary */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-[#c9a050] animate-pulse" />
              <span className="text-[10px] font-mono tracking-[0.3em] text-[#c9a050] uppercase font-bold">
                Case Briefing
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif italic text-[#f5f5f5] tracking-tight">
              {INITIAL_CASE_INFO.title}
            </h2>
          </div>

          {/* Key Facts Cards with Left Accent Borders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-[#ffffff05] p-3 border-l-2 border-[#c9a050] border-y border-r border-[#ffffff10]">
              <p className="text-[10px] text-[#888] uppercase tracking-wider mb-0.5">Item</p>
              <p className="text-sm font-medium text-[#f5f5f5] truncate">{INITIAL_CASE_INFO.stolenItem}</p>
            </div>
            <div className="bg-[#ffffff05] p-3 border-l-2 border-[#ffffff15] border-y border-r border-[#ffffff10]">
              <p className="text-[10px] text-[#888] uppercase tracking-wider mb-0.5">Location</p>
              <p className="text-sm font-medium text-[#f5f5f5] truncate">{INITIAL_CASE_INFO.location}</p>
            </div>
            <div className="bg-[#ffffff05] p-3 border-l-2 border-[#ffffff15] border-y border-r border-[#ffffff10]">
              <p className="text-[10px] text-[#888] uppercase tracking-wider mb-0.5">Timestamp</p>
              <p className="text-sm font-mono text-[#c9a050]">{INITIAL_CASE_INFO.crimeTime} UTC</p>
            </div>
          </div>

          {/* AI Host Opening Statement Prompt */}
          <div className="p-4 bg-[#ffffff05] border border-[#ffffff10] text-[#e0e0e0] text-sm font-serif italic relative">
            <div className="text-[#c9a050] text-[10px] font-mono not-italic uppercase mb-1 font-sans tracking-widest">
              MysteryTalk AI Detective Host:
            </div>
            "{INITIAL_CASE_INFO.openingLine}"
          </div>
        </div>
      </div>
    </div>
  );
};

