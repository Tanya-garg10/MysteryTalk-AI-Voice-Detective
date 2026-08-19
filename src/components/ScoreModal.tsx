import React from 'react';
import { FinalScoreData } from '../types';
import { ShieldCheck, ShieldAlert, Award, RotateCcw, FileText } from 'lucide-react';

interface ScoreModalProps {
  scoreData: FinalScoreData;
  onRestart: () => void;
}

export const ScoreModal: React.FC<ScoreModalProps> = ({ scoreData, onRestart }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#080808]/90 backdrop-blur-md animate-fadeIn">
      <div className="max-w-xl w-full bg-[#0a0a0a] border border-[#c9a050] p-6 sm:p-8 shadow-2xl relative space-y-6">
        {/* Modal Header Badge */}
        <div className="flex items-center justify-between border-b border-[#ffffff15] pb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 border ${
              scoreData.isCorrect
                ? 'bg-[#c9a05010] border-[#c9a050] text-[#c9a050]'
                : 'bg-red-950/40 border-red-800 text-red-400'
            }`}>
              {scoreData.isCorrect ? (
                <ShieldCheck className="w-6 h-6" />
              ) : (
                <ShieldAlert className="w-6 h-6" />
              )}
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#c9a050] uppercase tracking-[0.3em] font-bold">
                Official Case Dossier
              </span>
              <h3 className="text-2xl font-serif italic text-[#f5f5f5]">
                Case Closed
              </h3>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-mono text-[#888] uppercase block">STATUS</span>
            <div className={`text-xs font-bold font-mono px-3 py-1 border uppercase tracking-widest ${
              scoreData.isCorrect
                ? 'bg-[#c9a05015] text-[#c9a050] border-[#c9a050]'
                : 'bg-red-950/60 text-red-300 border-red-800'
            }`}>
              {scoreData.isCorrect ? 'SOLVED' : 'UNSOLVED'}
            </div>
          </div>
        </div>

        {/* Score Display Card */}
        <div className="p-5 bg-[#ffffff05] border border-[#ffffff15] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#888] uppercase tracking-wider justify-center sm:justify-start">
              <Award className="w-4 h-4 text-[#c9a050]" /> Detective Rating:
            </div>
            <div className="text-xl font-serif italic text-[#c9a050]">
              {scoreData.ratingTitle}
            </div>
          </div>

          <div className="px-6 py-3 bg-[#080808] border border-[#c9a050]/50 text-center">
            <span className="text-[10px] font-mono text-[#888] uppercase block tracking-widest">SCORE</span>
            <span className="text-3xl font-bold font-mono text-[#c9a050]">
              {scoreData.score} <span className="text-xs font-normal text-[#888]">/ 100</span>
            </span>
          </div>
        </div>

        {/* Culprit Revelation & Summary */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-[#ffffff10] pb-2">
            <span className="text-[10px] font-mono text-[#888] uppercase flex items-center gap-1.5 tracking-wider">
              <FileText className="w-3.5 h-3.5 text-[#c9a050]" /> Evidence Summary & Culprit:
            </span>
            <span className="text-xs font-mono text-[#c9a050] font-bold">
              Culprit: {scoreData.culprit}
            </span>
          </div>

          <div className="p-4 bg-[#ffffff05] border border-[#ffffff10] text-[#e0e0e0] text-sm leading-relaxed font-sans">
            {scoreData.summary}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={onRestart}
            id="score-modal-restart-btn"
            className="w-full flex items-center justify-center gap-2 py-3.5 border border-[#c9a050] text-[#c9a050] hover:bg-[#c9a05015] text-[11px] uppercase tracking-[0.2em] font-bold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Investigate Again (Restart Case)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

