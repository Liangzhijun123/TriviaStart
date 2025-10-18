import { Answer, Player, Question, PlayerScore } from '../../shared/types/api';

// Scoring constants
const BASE_POINTS = 100;
const MAX_TIME_BONUS = 50;
const QUESTION_TIME_LIMIT_MS = 30000; // 30 seconds

/**
 * Calculate score for a single answer
 */
export function calculateAnswerScore(
  question: Question,
  selectedOption: number,
  timeToAnswer: number
): { score: number; isCorrect: boolean; timeBonus: number } {
  const isCorrect = selectedOption === question.correctAnswer;
  
  if (!isCorrect) {
    return { score: 0, isCorrect: false, timeBonus: 0 };
  }
  
  // Calculate time bonus (faster answers get more bonus)
  const timeRatio = Math.max(0, (QUESTION_TIME_LIMIT_MS - timeToAnswer) / QUESTION_TIME_LIMIT_MS);
  const timeBonus = Math.round(timeRatio * MAX_TIME_BONUS);
  
  const totalScore = BASE_POINTS + timeBonus;
  
  return { score: totalScore, isCorrect: true, timeBonus };
}

/**
 * Validate answer submission
 */
export function validateAnswerSubmission(
  question: Question,
  selectedOption: number,
  submittedAt: number,
  questionStartTime: number
): { isValid: boolean; error?: string; timeToAnswer?: number } {
  // Check if option is valid
  if (selectedOption < 0 || selectedOption >= question.options.length) {
    return {
      isValid: false,
      error: `Invalid option selected. Must be between 0 and ${question.options.length - 1}`,
    };
  }
  
  // Check if answer was submitted within time limit
  const timeToAnswer = submittedAt - questionStartTime;
  if (timeToAnswer < 0) {
    return {
      isValid: false,
      error: 'Answer submitted before question started',
    };
  }
  
  if (timeToAnswer > QUESTION_TIME_LIMIT_MS) {
    return {
      isValid: false,
      error: 'Answer submitted after time limit expired',
    };
  }
  
  return {
    isValid: true,
    timeToAnswer,
  };
}

/**
 * Create answer record
 */
export function createAnswerRecord(
  question: Question,
  selectedOption: number,
  submittedAt: number,
  questionStartTime: number
): Answer {
  const validation = validateAnswerSubmission(question, selectedOption, submittedAt, questionStartTime);
  
  if (!validation.isValid) {
    throw new Error(validation.error || 'Invalid answer submission');
  }
  
  const timeToAnswer = validation.timeToAnswer!;
  const { score, isCorrect } = calculateAnswerScore(question, selectedOption, timeToAnswer);
  
  return {
    questionId: question.id,
    selectedOption,
    submittedAt,
    isCorrect,
    timeToAnswer,
  };
}

/**
 * Update player score with new answer
 */
export function updatePlayerScore(player: Player, answer: Answer): number {
  // Add answer to player's answer history
  player.answers.push(answer);
  
  // Calculate total score from all answers
  const totalScore = player.answers.reduce((sum, ans) => {
    if (ans.isCorrect) {
      // For score calculation, we just need the time bonus calculation
      const timeRatio = Math.max(0, (QUESTION_TIME_LIMIT_MS - ans.timeToAnswer) / QUESTION_TIME_LIMIT_MS);
      const timeBonus = Math.round(timeRatio * MAX_TIME_BONUS);
      const answerScore = BASE_POINTS + timeBonus;
      return sum + answerScore;
    }
    return sum;
  }, 0);
  
  player.score = totalScore;
  return totalScore;
}

/**
 * Generate leaderboard from players
 */
export function generateLeaderboard(players: Player[]): PlayerScore[] {
  // Sort players by score (highest first), then by total time (fastest first) as tiebreaker
  const sortedPlayers = [...players].sort((a, b) => {
    if (a.score !== b.score) {
      return b.score - a.score; // Higher score wins
    }
    
    // Tiebreaker: total time for correct answers (lower is better)
    const aTotalTime = a.answers.filter(ans => ans.isCorrect).reduce((sum, ans) => sum + ans.timeToAnswer, 0);
    const bTotalTime = b.answers.filter(ans => ans.isCorrect).reduce((sum, ans) => sum + ans.timeToAnswer, 0);
    
    return aTotalTime - bTotalTime; // Faster total time wins
  });
  
  // Assign positions, handling ties properly
  const leaderboard: PlayerScore[] = [];
  let currentPosition = 1;
  
  for (let i = 0; i < sortedPlayers.length; i++) {
    const player = sortedPlayers[i];
    const previousPlayer = sortedPlayers[i - 1];
    
    // If this player has the same score as the previous player, they get the same position
    if (i > 0 && previousPlayer && previousPlayer.score === player.score) {
      // Same position as previous player
      const previousEntry = leaderboard[i - 1];
      leaderboard.push({
        username: player.username,
        score: player.score,
        position: previousEntry?.position || currentPosition,
      });
    } else {
      // New position
      currentPosition = i + 1;
      leaderboard.push({
        username: player.username,
        score: player.score,
        position: currentPosition,
      });
    }
  }
  
  return leaderboard;
}

/**
 * Get player statistics
 */
export function getPlayerStats(player: Player): {
  totalAnswers: number;
  correctAnswers: number;
  accuracy: number;
  averageTimePerAnswer: number;
  totalScore: number;
} {
  const totalAnswers = player.answers.length;
  const correctAnswers = player.answers.filter(ans => ans.isCorrect).length;
  const accuracy = totalAnswers > 0 ? (correctAnswers / totalAnswers) * 100 : 0;
  
  const totalTime = player.answers.reduce((sum, ans) => sum + ans.timeToAnswer, 0);
  const averageTimePerAnswer = totalAnswers > 0 ? totalTime / totalAnswers : 0;
  
  return {
    totalAnswers,
    correctAnswers,
    accuracy: Math.round(accuracy * 100) / 100, // Round to 2 decimal places
    averageTimePerAnswer: Math.round(averageTimePerAnswer),
    totalScore: player.score,
  };
}

/**
 * Check if player has already answered current question
 */
export function hasPlayerAnsweredQuestion(player: Player, questionId: string): boolean {
  return player.answers.some(answer => answer.questionId === questionId);
}

/**
 * Get scoring configuration
 */
export function getScoringConfig() {
  return {
    basePoints: BASE_POINTS,
    maxTimeBonus: MAX_TIME_BONUS,
    questionTimeLimitMs: QUESTION_TIME_LIMIT_MS,
  };
}

/**
 * Calculate potential score for a question (for UI display)
 */
export function calculatePotentialScore(timeRemaining: number): number {
  const timeRatio = Math.max(0, timeRemaining / QUESTION_TIME_LIMIT_MS);
  const timeBonus = Math.round(timeRatio * MAX_TIME_BONUS);
  
  return BASE_POINTS + timeBonus;
}

/**
 * Get answer breakdown for display
 */
export function getAnswerBreakdown(answer: Answer): {
  basePoints: number;
  timeBonus: number;
  totalScore: number;
  timeToAnswer: number;
} {
  if (!answer.isCorrect) {
    return {
      basePoints: 0,
      timeBonus: 0,
      totalScore: 0,
      timeToAnswer: answer.timeToAnswer,
    };
  }
  
  const timeRatio = Math.max(0, (QUESTION_TIME_LIMIT_MS - answer.timeToAnswer) / QUESTION_TIME_LIMIT_MS);
  const timeBonus = Math.round(timeRatio * MAX_TIME_BONUS);
  
  return {
    basePoints: BASE_POINTS,
    timeBonus,
    totalScore: BASE_POINTS + timeBonus,
    timeToAnswer: answer.timeToAnswer,
  };
}