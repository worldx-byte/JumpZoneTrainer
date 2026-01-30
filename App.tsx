import React, { useState, useEffect, useCallback, useRef } from 'react';
import GameArea from './components/GameArea';
import ResultsScreen from './components/ResultsScreen';
import MetronomeControls from './components/MetronomeControls';
import { GameState, Attempt, FinalStats } from './types';
import { calculateStats } from './utils/scoring';
import { playMetronomeClick } from './utils/audio';

const FINISH_TIMEOUT = 1000;
const BASE_METRONOME_PERIOD = 250;

export default function App() {
  const [gameState, setGameState] = useState<GameState>('IDLE');
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [lastHoldTime, setLastHoldTime] = useState<number | null>(null);
  const [isHolding, setIsHolding] = useState(false);
  const [finalStats, setFinalStats] = useState<FinalStats | null>(null);
  
  // Metronome State
  const [metronomeEnabled, setMetronomeEnabled] = useState(false);
  const [metronomeDelay, setMetronomeDelay] = useState(50);

  // Refs for logic consistency
  const attemptsRef = useRef<Attempt[]>([]);
  const pressStartRef = useRef<number | null>(null);
  const releaseTimeRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const inputActiveRef = useRef<boolean>(false);
  const metronomeIntervalRef = useRef<number | null>(null);
  const metronomeUsedInRunRef = useRef<boolean>(false);

  // Sync ref with state
  useEffect(() => {
    attemptsRef.current = attempts;
  }, [attempts]);

  // If metronome is enabled while playing, mark it as used
  useEffect(() => {
    if (metronomeEnabled && gameState === 'PLAYING') {
      metronomeUsedInRunRef.current = true;
    }
  }, [metronomeEnabled, gameState]);

  const finishRun = useCallback(() => {
    if (attemptsRef.current.length > 0) {
      const stats = calculateStats(attemptsRef.current, metronomeUsedInRunRef.current);
      setFinalStats(stats);
      setGameState('FINISHED');
    } else {
      setGameState('IDLE');
    }
    setIsHolding(false);
    inputActiveRef.current = false;
  }, []);

  const resetGame = useCallback(() => {
    setGameState('IDLE');
    setAttempts([]);
    attemptsRef.current = [];
    setLastHoldTime(null);
    setFinalStats(null);
    setIsHolding(false);
    pressStartRef.current = null;
    releaseTimeRef.current = null;
    inputActiveRef.current = false;
    metronomeUsedInRunRef.current = false;
    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
  }, []);

  const startJump = useCallback(() => {
    // Only allow starting a jump if the game is IDLE or PLAYING.
    // Finished state requires manual reset via the button.
    if (gameState === 'FINISHED') {
      return;
    }

    if (finishTimerRef.current) {
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }

    const now = performance.now();
    pressStartRef.current = now;
    inputActiveRef.current = true;
    setIsHolding(true);

    if (gameState === 'IDLE') {
      setGameState('PLAYING');
      setAttempts([]);
      attemptsRef.current = [];
      metronomeUsedInRunRef.current = metronomeEnabled;
    }
  }, [gameState, metronomeEnabled]);

  const endJump = useCallback(() => {
    if (!inputActiveRef.current) return;
    
    const now = performance.now();
    const holdDuration = now - (pressStartRef.current || now);
    
    let gapDuration: number | null = null;
    if (releaseTimeRef.current !== null) {
      gapDuration = pressStartRef.current! - releaseTimeRef.current;
    }

    const roundedHold = Math.round(holdDuration);
    setLastHoldTime(roundedHold);
    
    const newAttempt = { holdDuration: roundedHold, gapDuration };
    setAttempts(prev => [...prev, newAttempt]);
    
    releaseTimeRef.current = now;
    inputActiveRef.current = false;
    setIsHolding(false);

    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    finishTimerRef.current = window.setTimeout(finishRun, FINISH_TIMEOUT);
  }, [finishRun]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'z' || e.key === 'ArrowUp') {
      startJump();
    }
  }, [startJump]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'z' || e.key === 'ArrowUp') {
      endJump();
    }
  }, [endJump]);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    // Only trigger jump if not tapping on UI controls
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input')) return;
    
    // Check if game is finished, we don't preventDefault if they might be tapping the results area
    // but the ResultsScreen should handle its own button clicks.
    if (gameState !== 'FINISHED') {
      e.preventDefault();
      startJump();
    }
  }, [startJump, gameState]);

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input')) return;

    if (gameState !== 'FINISHED') {
      e.preventDefault();
      endJump();
    }
  }, [endJump, gameState]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleKeyDown, handleKeyUp, handleTouchStart, handleTouchEnd]);

  useEffect(() => {
    if (metronomeEnabled) {
      const interval = BASE_METRONOME_PERIOD + metronomeDelay;
      const tick = () => {
        playMetronomeClick();
        metronomeIntervalRef.current = window.setTimeout(tick, interval);
      };
      tick();
      return () => {
        if (metronomeIntervalRef.current) window.clearTimeout(metronomeIntervalRef.current);
      };
    } else {
      if (metronomeIntervalRef.current) {
        window.clearTimeout(metronomeIntervalRef.current);
        metronomeIntervalRef.current = null;
      }
    }
  }, [metronomeEnabled, metronomeDelay]);

  return (
    <main className="relative w-full h-screen overflow-hidden bg-slate-950 text-white select-none touch-none">
      <div className="fixed top-0 left-0 w-full p-4 md:p-6 flex justify-between items-start z-40 pointer-events-none">
        <div>
          <h1 className="text-xl md:text-2xl font-black uppercase tracking-tighter">Jump-Zone <span className="text-indigo-500">Trainer</span></h1>
          <p className="text-[8px] md:text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em]">Precision Timing Simulation</p>
        </div>
        
        {gameState === 'PLAYING' && (
          <div className="flex gap-4">
            <div className="text-right">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Jumps</div>
              <div className="text-2xl font-mono">{attempts.length}</div>
            </div>
          </div>
        )}
      </div>

      <GameArea lastHoldTime={lastHoldTime} isHolding={isHolding} />

      <MetronomeControls 
        isEnabled={metronomeEnabled}
        onToggle={setMetronomeEnabled}
        delay={metronomeDelay}
        onDelayChange={setMetronomeDelay}
      />

      {gameState === 'FINISHED' && finalStats && (
        <ResultsScreen stats={finalStats} onReset={resetGame} />
      )}

      <div className="fixed bottom-6 right-6 hidden md:flex items-center gap-3 text-white/30 text-xs font-bold uppercase tracking-widest z-40">
        <span>HOLD</span>
        <div className="flex gap-1">
          <div className="w-8 h-8 rounded border-2 border-white/20 flex items-center justify-center font-mono">W</div>
          <div className="w-8 h-8 rounded border-2 border-white/20 flex items-center justify-center font-mono text-[10px]">↑</div>
          <div className="w-8 h-8 rounded border-2 border-white/20 flex items-center justify-center font-mono">Z</div>
        </div>
        <span>FOR 250MS</span>
      </div>

      <div className="fixed bottom-6 left-6 md:hidden flex items-center gap-2 text-white/30 text-[10px] font-bold uppercase tracking-widest z-40 pointer-events-none">
        TAP AND HOLD SCREEN
      </div>
    </main>
  );
}