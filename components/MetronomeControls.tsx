import React from 'react';

interface Props {
  isEnabled: boolean;
  onToggle: (enabled: boolean) => void;
  delay: number;
  onDelayChange: (delay: number) => void;
}

const MetronomeControls: React.FC<Props> = ({ isEnabled, onToggle, delay, onDelayChange }) => {
  return (
    <div className="fixed right-4 md:right-6 top-1/2 -translate-y-1/2 z-50 flex flex-col items-end gap-4 pointer-events-auto">
      <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-4 md:p-6 rounded-3xl shadow-2xl w-48 md:w-64 transition-all duration-300 hover:border-slate-700">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <span className="text-[10px] md:text-xs uppercase font-black tracking-widest text-slate-400">Metronome</span>
          <button
            onClick={() => onToggle(!isEnabled)}
            className={`w-10 h-5 md:w-12 md:h-6 rounded-full transition-colors relative ${isEnabled ? 'bg-indigo-600' : 'bg-slate-700'}`}
          >
            <div className={`absolute top-1 left-1 w-3 h-3 md:w-4 md:h-4 bg-white rounded-full transition-transform ${isEnabled ? 'translate-x-5 md:translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>

        <div className={`space-y-4 transition-opacity ${isEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
          <div className="flex justify-between items-end">
            <span className="text-[8px] md:text-[10px] text-slate-500 font-bold uppercase">Extra Delay</span>
            <span className="text-lg md:text-xl font-mono text-white">{delay}<span className="text-[10px] ml-1 text-slate-500">ms</span></span>
          </div>
          
          <input
            type="range"
            min="0"
            max="100"
            value={delay}
            onChange={(e) => onDelayChange(parseInt(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
          />
          
          <div className="pt-2 border-t border-slate-800/50">
            <div className="flex justify-between text-[8px] md:text-[10px] text-slate-500 font-bold uppercase">
              <span>Total Period</span>
              <span className="text-indigo-400">{250 + delay}ms</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MetronomeControls;