import { Attempt, Grade, FinalStats } from '../types';

export const TARGET_HOLD = 250;

export const HOLD_BINS = [
  { label: '0-50', min: 0, max: 50, points: -100 },
  { label: '51-100', min: 51, max: 100, points: -50 },
  { label: '101-140', min: 101, max: 140, points: -20 },
  { label: '141-160', min: 141, max: 160, points: 0 },
  { label: '161-180', min: 161, max: 180, points: 20 },
  { label: '181-200', min: 181, max: 200, points: 40 },
  { label: '201-210', min: 201, max: 210, points: 50 },
  { label: '211-220', min: 211, max: 220, points: 60 },
  { label: '221-230', min: 221, max: 230, points: 70 },
  { label: '231-237', min: 231, max: 237, points: 80 },
  { label: '238-244', min: 238, max: 244, points: 90 },
  { label: '245-255', min: 245, max: 255, points: 100 }, // GOAL
  { label: '256-262', min: 256, max: 262, points: 90 },
  { label: '263-269', min: 263, max: 269, points: 80 },
  { label: '270-279', min: 270, max: 279, points: 70 },
  { label: '280-289', min: 280, max: 289, points: 60 },
  { label: '290-299', min: 290, max: 299, points: 50 },
  { label: '300-319', min: 300, max: 319, points: 30 },
  { label: '320-339', min: 320, max: 339, points: 10 },
  { label: '340-359', min: 340, max: 359, points: -10 },
  { label: '360-399', min: 360, max: 399, points: -30 },
  { label: '400-449', min: 400, max: 449, points: -70 },
  { label: '450-499', min: 450, max: 499, points: -120 },
  { label: '500+', min: 500, max: 999999, points: -200 },
];

export const calculateHue = (ms: number): number => {
  if (ms <= TARGET_HOLD) {
    const ratio = Math.max(0, ms) / TARGET_HOLD;
    return 60 + (ratio * 60); 
  } else {
    const ratio = Math.min(1, (ms - TARGET_HOLD) / TARGET_HOLD);
    return 120 + (ratio * 120);
  }
};

const getHoldBinIndex = (ms: number) => {
  return HOLD_BINS.findIndex(bin => ms >= bin.min && ms <= bin.max);
};

const getGapPoints = (ms: number) => {
  if (ms <= 20) return 95;
  if (ms <= 40) return 90;
  if (ms <= 60) return 80;
  if (ms <= 100) return 70;
  if (ms <= 200) return 40;
  if (ms <= 300) return 10;
  if (ms <= 500) return -50;
  return -150;
};

export const getGrade = (stats: Omit<FinalStats, 'grade' | 'message'>): Grade => {
  const score = stats.score;
  const jumps = stats.totalAttempts;

  // Re-add 10-jump requirement for S rank or higher
  if (jumps < 10 && score >= 93) return 'A+';

  if (score === 100) return 'Perfect';
  if (score >= 99) return 'SSS';
  if (score >= 98) return 'S+++';
  if (score >= 97) return 'S++';
  if (score >= 95) return 'S+';
  if (score >= 93) return 'S';
  if (score >= 90) return 'A+';
  if (score >= 86) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 35) return 'D';
  
  return 'F';
};

export const getFeedbackMessage = (stats: Omit<FinalStats, 'message'>): string => {
  const { grade, modeGapRange, modeHoldRange, score, totalAttempts } = stats;

  // Specific message for S-tier downgrade due to jump count
  if (grade === 'A+' && score >= 93 && totalAttempts < 10) {
    return "You need at least 10 jumps for an S or higher!";
  }

  if (grade === 'Perfect') return "You are as good as a robot.";
  if (grade === 'SSS') return "The human limit?";
  if (grade === 'S+++') return "WHAT HOW IS THIS POSSIBLE";
  if (grade === 'S++') return "Screenshot your score!";
  if (grade === 'S+') return "As good as Worldx";
  if (grade === 'S') return "Amazing! Have you tried breaking any world records?";
  if (grade === 'A+') return "You can reach the end of Hellevator!";
  
  if (grade === 'A' || grade === 'B') {
    const gapParts = modeGapRange.split('-');
    const gapMax = gapParts.length > 1 ? parseInt(gapParts[1]) : 0;
    
    if (gapMax > 85) return "Tip: re-press the jump button sooner!";

    const holdParts = modeHoldRange.split('-');
    const isHoldOver = modeHoldRange.includes('+') || (holdParts.length > 0 && parseInt(holdParts[0]) >= 290);
    const isHoldUnder = holdParts.length > 0 && parseInt(holdParts[0]) < 210 && !modeHoldRange.includes('+');

    if (isHoldOver) return "Tip: go faster!";
    if (isHoldUnder) return "Tip: slow down!";

    return grade === 'A' ? "Better than 95% of players!" : "Keep trying!";
  }

  if (grade === 'C' || grade === 'D') return "Use the metronome to help with the timing!";
  if (grade === 'F') return "Hi ChaosAndy";

  return "Keep practicing!";
};

export const calculateStats = (attempts: Attempt[], metronomeUsed: boolean): FinalStats => {
  if (attempts.length === 0) {
    return {
      modeHoldRange: 'N/A', modeGapRange: 'N/A', score: 0, totalAttempts: 0, 
      grade: 'F', message: "Hi ChaosAndy", metronomeUsed, avgHold: 0, avgGap: 0 
    };
  }

  const holdCounts: Record<number, number> = {};
  let totalHoldPoints = 0;
  attempts.forEach(a => {
    const binIdx = getHoldBinIndex(a.holdDuration);
    holdCounts[binIdx] = (holdCounts[binIdx] || 0) + 1;
    totalHoldPoints += (HOLD_BINS[binIdx]?.points || -200);
  });
  
  const modeHoldBinIdx = parseInt(Object.entries(holdCounts).reduce((a, b) => b[1] > a[1] ? b : a)[0]);
  const modeHoldRange = HOLD_BINS[modeHoldBinIdx]?.label || 'Unknown';

  const validGaps = attempts.map(a => a.gapDuration).filter((g): g is number => g !== null);
  let modeGapRange = 'N/A';
  let totalGapPoints = 0;
  
  if (validGaps.length > 0) {
    const gapCounts: Record<number, number> = {};
    validGaps.forEach(g => {
      const binIdx = Math.floor(g / 5);
      gapCounts[binIdx] = (gapCounts[binIdx] || 0) + 1;
      totalGapPoints += getGapPoints(g);
    });
    const modeGapBinIdx = parseInt(Object.entries(gapCounts).reduce((a, b) => b[1] > a[1] ? b : a)[0]);
    modeGapRange = `${modeGapBinIdx * 5}-${(modeGapBinIdx * 5) + 5}`;
  } else {
    totalGapPoints = 0; 
  }

  const avgHoldPoints = totalHoldPoints / attempts.length;
  const avgGapPoints = validGaps.length > 0 ? totalGapPoints / validGaps.length : 50; 
  
  // Update: Weighting 60% hold time and 40% gap.
  const rawScore = (avgHoldPoints * 0.6) + (avgGapPoints * 0.4);
  const normalizedScore = Math.max(0, Math.min(100, (rawScore + 100) / 2)); 

  const totalJumps = attempts.length;
  const baseScore = Math.round(normalizedScore);
  
  let jumpBonus = 0;
  if (totalJumps >= 80) {
    jumpBonus = 3;
  } else if (totalJumps >= 50) {
    jumpBonus = 2;
  } else if (totalJumps >= 20) {
    jumpBonus = 1;
  }

  const finalScore = Math.min(100, baseScore + jumpBonus);

  const avgHold = attempts.reduce((s, a) => s + a.holdDuration, 0) / attempts.length;
  const avgGap = validGaps.length > 0 ? validGaps.reduce((s, g) => s + g, 0) / validGaps.length : 0;

  const baseStats = {
    modeHoldRange,
    modeGapRange,
    score: finalScore,
    totalAttempts: totalJumps,
    metronomeUsed,
    avgHold: Math.round(avgHold),
    avgGap: Math.round(avgGap)
  };

  const grade = getGrade(baseStats);
  const finalStatsWithoutMsg = { ...baseStats, grade };
  const message = getFeedbackMessage(finalStatsWithoutMsg);

  return {
    ...finalStatsWithoutMsg,
    message
  };
};