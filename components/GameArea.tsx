
import React from 'react';
import { calculateHue } from '../utils/scoring';

interface Props {
  lastHoldTime: number | null;
  isHolding: boolean;
}

const GameArea: React.FC<Props> = ({ lastHoldTime, isHolding }) => {
  const hue = lastHoldTime !== null ? calculateHue(lastHoldTime) : 210; // Default slate-ish
  const saturation = lastHoldTime !== null ? 60 : 20;
  const lightness = lastHoldTime !== null ? 45 : 15;

  const backgroundColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  
  return (
    <div 
      className="fixed inset-0 flex items-center justify-center transition-colors duration-200"
      style={{ backgroundColor }}
    >
      <div className="relative flex flex-col items-center">
        {/* Visual feedback rings */}
        {isHolding && (
          <div className="absolute inset-0 -m-32 border-4 border-white/20 rounded-full animate-ping pointer-events-none" />
        )}
        
        <div className="text-center">
          <div className={`text-[12rem] md:text-[18rem] font-mono leading-none tracking-tighter drop-shadow-2xl transition-all ${isHolding ? 'scale-110 opacity-30' : 'scale-100 opacity-100'}`}>
            {lastHoldTime !== null ? lastHoldTime : '000'}
          </div>
          <div className="text-2xl uppercase tracking-[0.4em] font-black opacity-40 -mt-8">
            Milliseconds
          </div>
        </div>

        {!lastHoldTime && !isHolding && (
          <div className="mt-12 text-slate-400 text-xl font-medium animate-pulse">
            Hold <span className="px-3 py-1 bg-white/10 rounded-lg border border-white/20 text-white">W</span> to begin
          </div>
        )}
      </div>

      {/* Target Marker */}
      <div className="fixed bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
        <div className="text-xs uppercase font-bold tracking-widest text-white/60">Target</div>
        <div className="text-3xl font-mono text-white">250ms</div>
      </div>
    </div>
  );
};

export default GameArea;
