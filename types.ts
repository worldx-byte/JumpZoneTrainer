export interface Attempt {
  holdDuration: number;
  gapDuration: number | null;
}

export type GameState = 'IDLE' | 'PLAYING' | 'FINISHED';

export type Grade = 'Perfect' | 'SSS' | 'S+++' | 'S++' | 'S+' | 'S' | 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';

export interface FinalStats {
  modeHoldRange: string;
  modeGapRange: string;
  score: number;
  totalAttempts: number;
  grade: Grade;
  message: string;
  metronomeUsed: boolean;
  // Keep raw averages for small displays if needed
  avgHold: number;
  avgGap: number;
}