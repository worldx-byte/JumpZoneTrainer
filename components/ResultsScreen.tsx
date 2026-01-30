import React from 'react';
import { FinalStats } from '../types';

interface Props {
  stats: FinalStats;
  onReset: () => void;
}

const ResultsScreen: React.FC<Props> = ({ stats, onReset }) => {
  const getGradeStyle = (grade: string) => {
    // Perfect
    if (grade === 'Perfect') {
      return 'text-transparent bg-clip-text bg-gradient-to-br from-indigo-200 via-white to-purple-400 drop-shadow-[0_0_25px_rgba(255,255,255,1)] font-black italic tracking-tighter';
    }
    // SSS Prismatic Shimmer
    if (grade === 'SSS') {
      return 'text-transparent bg-clip-text bg-gradient-to-tr from-white via-cyan-200 to-white drop-shadow-[0_0_30px_rgba(255,255,255,0.9)] animate-pulse font-black italic';
    }
    // S+++ Violet Crystal
    if (grade === 'S+++') {
      return 'text-transparent bg-clip-text bg-gradient-to-br from-violet-400 via-white to-fuchsia-600 drop-shadow-[0_0_20px_rgba(167,139,250,0.8)] animate-pulse';
    }
    // S++ Ruby Crystal
    if (grade === 'S++') {
      return 'text-transparent bg-clip-text bg-gradient-to-br from-rose-400 via-red-100 to-rose-700 drop-shadow-[0_0_20px_rgba(244,63,94,0.8)] animate-pulse';
    }
    // S+ Diamond Crystal
    if (grade === 'S+') {
      return 'text-transparent bg-clip-text bg-gradient-to-br from-cyan-300 via-white to-blue-600 drop-shadow-[0_0_20px_rgba(34,211,238,0.8)] animate-pulse';
    }
    // S Gold
    if (grade === 'S') {
      return 'text-yellow-400 drop-shadow-[0_0_12px_rgba(250,204,21,0.8)]';
    }
    // A+ and A Emerald/Green
    if (grade.startsWith('A')) {
      return 'text-green-400';
    }
    if (grade === 'B') {
      return 'text-blue-400';
    }
    if (grade === 'C') {
      return 'text-orange-400';
    }
    return 'text-red-500';
  };

  const hasVisualFlare = stats.grade.startsWith('S') || stats.grade === 'A+' || stats.grade === 'Perfect';

  return (
    <div className="fixed inset-0 bg-slate-950/95 flex flex-col items-center justify-center p-6 z-[100] animate-in fade-in zoom-in duration-300">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
        {hasVisualFlare && (
          <div className={`absolute -top-24 -left-24 w-48 h-48 blur-[100px] rounded-full 
            ${stats.grade === 'Perfect' ? 'bg-indigo-500/30' :
              stats.grade === 'SSS' ? 'bg-white/20' :
              stats.grade === 'S+++' ? 'bg-violet-500/20' :
              stats.grade === 'S++' ? 'bg-rose-500/20' : 
              stats.grade === 'S+' ? 'bg-cyan-500/20' : 
              stats.grade === 'S' ? 'bg-yellow-500/10' : 'bg-green-500/10'}`} 
          />
        )}

        <h2 className="text-slate-400 uppercase tracking-widest text-sm font-bold mb-2">Performance Summary</h2>
        
        <div className={`text-[6rem] md:text-9xl font-black mb-1 transition-all transform hover:scale-105 ${getGradeStyle(stats.grade)}`}>
          {stats.grade === 'Perfect' ? 'P' : stats.grade}
        </div>

        <div className="mb-4 flex flex-col items-center gap-1">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-widest">Score: {stats.score}/100</div>
          {stats.metronomeUsed && (
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
              <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
              <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Metronome Used</span>
            </div>
          )}
        </div>

        <div className="mb-6 px-4 min-h-[40px] flex items-center justify-center">
          <p className="text-sm font-medium text-slate-300 italic">
            {stats.message}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
            <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Mode Hold</div>
            <div className="text-xl font-mono text-white">{stats.modeHoldRange}<span className="text-[10px] ml-1 opacity-50">ms</span></div>
          </div>
          <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
            <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Mode Gap</div>
            <div className="text-xl font-mono text-white">{stats.modeGapRange}<span className="text-[10px] ml-1 opacity-50">ms</span></div>
          </div>
          <div className="bg-slate-800/50 p-4 rounded-2xl col-span-2 border border-white/5 flex justify-around">
            <div className="text-center">
              <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Total Jumps</div>
              <div className="text-xl font-mono text-white">{stats.totalAttempts}</div>
            </div>
            <div className="w-px bg-slate-700/50 h-full" />
            <div className="text-center">
              <div className="text-slate-500 text-[10px] uppercase font-bold mb-1">Avg Hold</div>
              <div className="text-xl font-mono text-white">{stats.avgHold}ms</div>
            </div>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onReset();
          }}
          className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
        >
          Restart Session
        </button>
      </div>
    </div>
  );
};

export default ResultsScreen;