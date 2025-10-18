import { describe, it, expect } from 'vitest';
import {
  calculateAnswerScore,
  validateAnswerSubmission,
  createAnswerRecord,
  updatePlayerScore,
  generateLeaderboard,
  getPlayerStats,
  hasPlayerAnsweredQuestion,
  getScoringConfig,
  calculatePotentialScore,
  getAnswerBreakdown,
} from './scoring';
import { Question, Player, Answer } from '../../shared/types/api';

describe('Scoring System', () => {
  const mockQuestion: Question = {
    id: 'q1',
    text: 'What is 2+2?',
    options: ['3', '4', '5', '6'],
    correctAnswer: 1,
    category: 'Math',
    difficulty: 'easy',
  };

  const mockPlayer: Player = {
    username: 'testplayer',
    score: 0,
    answers: [],
    joinedAt: Date.now(),
    isConnected: true,
  };

  describe('calculateAnswerScore', () => {
    it('should return 0 score for incorrect answer', () => {
      const result = calculateAnswerScore(mockQuestion, 0, 5000);

      expect(result.score).toBe(0);
      expect(result.isCorrect).toBe(false);
      expect(result.timeBonus).toBe(0);
    });

    it('should calculate correct score with time bonus', () => {
      const result = calculateAnswerScore(mockQuestion, 1, 5000); // 5 seconds

      expect(result.isCorrect).toBe(true);
      expect(result.score).toBeGreaterThan(100); // Base points + time bonus
      expect(result.timeBonus).toBeGreaterThan(0);
    });

    it('should give maximum time bonus for instant answer', () => {
      const result = calculateAnswerScore(mockQuestion, 1, 0);

      expect(result.score).toBe(150); // 100 base + 50 max bonus
      expect(result.timeBonus).toBe(50);
    });

    it('should give minimum time bonus for last-second answer', () => {
      const result = calculateAnswerScore(mockQuestion, 1, 30000); // 30 seconds

      expect(result.score).toBe(100); // 100 base + 0 bonus
      expect(result.timeBonus).toBe(0);
    });

    it('should calculate proportional time bonus', () => {
      const result = calculateAnswerScore(mockQuestion, 1, 15000); // 15 seconds (half time)

      expect(result.score).toBe(125); // 100 base + 25 bonus (half of max)
      expect(result.timeBonus).toBe(25);
    });
  });

  describe('validateAnswerSubmission', () => {
    const questionStartTime = Date.now();

    it('should validate correct answer submission', () => {
      const submittedAt = questionStartTime + 10000; // 10 seconds later
      const result = validateAnswerSubmission(mockQuestion, 1, submittedAt, questionStartTime);

      expect(result.isValid).toBe(true);
      expect(result.timeToAnswer).toBe(10000);
    });

    it('should reject invalid option index (negative)', () => {
      const submittedAt = questionStartTime + 10000;
      const result = validateAnswerSubmission(mockQuestion, -1, submittedAt, questionStartTime);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid option selected');
    });

    it('should reject invalid option index (too high)', () => {
      const submittedAt = questionStartTime + 10000;
      const result = validateAnswerSubmission(mockQuestion, 4, submittedAt, questionStartTime);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid option selected');
    });

    it('should reject answer submitted before question started', () => {
      const submittedAt = questionStartTime - 1000; // 1 second before
      const result = validateAnswerSubmission(mockQuestion, 1, submittedAt, questionStartTime);

      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Answer submitted before question started');
    });

    it('should reject answer submitted after time limit', () => {
      const submittedAt = questionStartTime + 35000; // 35 seconds later
      const result = validateAnswerSubmission(mockQuestion, 1, submittedAt, questionStartTime);

      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Answer submitted after time limit expired');
    });
  });

  describe('createAnswerRecord', () => {
    const questionStartTime = Date.now();

    it('should create correct answer record', () => {
      const submittedAt = questionStartTime + 10000;
      const answer = createAnswerRecord(mockQuestion, 1, submittedAt, questionStartTime);

      expect(answer.questionId).toBe('q1');
      expect(answer.selectedOption).toBe(1);
      expect(answer.submittedAt).toBe(submittedAt);
      expect(answer.isCorrect).toBe(true);
      expect(answer.timeToAnswer).toBe(10000);
    });

    it('should create incorrect answer record', () => {
      const submittedAt = questionStartTime + 10000;
      const answer = createAnswerRecord(mockQuestion, 0, submittedAt, questionStartTime);

      expect(answer.isCorrect).toBe(false);
      expect(answer.timeToAnswer).toBe(10000);
    });

    it('should throw error for invalid submission', () => {
      const submittedAt = questionStartTime + 35000; // Too late

      expect(() => {
        createAnswerRecord(mockQuestion, 1, submittedAt, questionStartTime);
      }).toThrow('Answer submitted after time limit expired');
    });
  });

  describe('updatePlayerScore', () => {
    it('should update player score with correct answer', () => {
      const player: Player = {
        username: 'testplayer',
        score: 0,
        answers: [],
        joinedAt: Date.now(),
        isConnected: true,
      };
      const answer: Answer = {
        questionId: 'q1',
        selectedOption: 1,
        submittedAt: Date.now(),
        isCorrect: true,
        timeToAnswer: 10000,
      };

      const newScore = updatePlayerScore(player, answer);

      expect(player.answers).toHaveLength(1);
      expect(player.answers[0]).toEqual(answer);
      expect(player.score).toBeGreaterThan(0);
      expect(newScore).toBe(player.score);
    });

    it('should not increase score for incorrect answer', () => {
      const player: Player = {
        username: 'testplayer',
        score: 0,
        answers: [],
        joinedAt: Date.now(),
        isConnected: true,
      };
      const answer: Answer = {
        questionId: 'q1',
        selectedOption: 0,
        submittedAt: Date.now(),
        isCorrect: false,
        timeToAnswer: 10000,
      };

      const newScore = updatePlayerScore(player, answer);

      expect(player.answers).toHaveLength(1);
      expect(player.score).toBe(0);
      expect(newScore).toBe(0);
    });

    it('should accumulate scores from multiple correct answers', () => {
      const player: Player = {
        username: 'testplayer',
        score: 0,
        answers: [],
        joinedAt: Date.now(),
        isConnected: true,
      };
      const answer1: Answer = {
        questionId: 'q1',
        selectedOption: 1,
        submittedAt: Date.now(),
        isCorrect: true,
        timeToAnswer: 5000,
      };
      const answer2: Answer = {
        questionId: 'q2',
        selectedOption: 2,
        submittedAt: Date.now(),
        isCorrect: true,
        timeToAnswer: 15000,
      };

      updatePlayerScore(player, answer1);
      const finalScore = updatePlayerScore(player, answer2);

      expect(player.answers).toHaveLength(2);
      expect(player.score).toBeGreaterThan(200); // Two correct answers
      expect(finalScore).toBe(player.score);
    });
  });

  describe('generateLeaderboard', () => {
    const players: Player[] = [
      {
        username: 'player1',
        score: 200,
        answers: [
          { questionId: 'q1', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 5000 },
          { questionId: 'q2', selectedOption: 2, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 10000 },
        ],
        joinedAt: Date.now(),
        isConnected: true,
      },
      {
        username: 'player2',
        score: 300,
        answers: [
          { questionId: 'q1', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 3000 },
          { questionId: 'q2', selectedOption: 2, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 8000 },
        ],
        joinedAt: Date.now(),
        isConnected: true,
      },
      {
        username: 'player3',
        score: 100,
        answers: [
          { questionId: 'q1', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 20000 },
        ],
        joinedAt: Date.now(),
        isConnected: true,
      },
    ];

    it('should generate leaderboard sorted by score', () => {
      const leaderboard = generateLeaderboard(players);

      expect(leaderboard).toHaveLength(3);
      expect(leaderboard[0].username).toBe('player2');
      expect(leaderboard[0].score).toBe(300);
      expect(leaderboard[0].position).toBe(1);
      expect(leaderboard[1].username).toBe('player1');
      expect(leaderboard[1].position).toBe(2);
      expect(leaderboard[2].username).toBe('player3');
      expect(leaderboard[2].position).toBe(3);
    });

    it('should handle tied scores with time tiebreaker', () => {
      const tiedPlayers: Player[] = [
        {
          username: 'fast_player',
          score: 200,
          answers: [
            { questionId: 'q1', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 5000 },
          ],
          joinedAt: Date.now(),
          isConnected: true,
        },
        {
          username: 'slow_player',
          score: 200,
          answers: [
            { questionId: 'q1', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 15000 },
          ],
          joinedAt: Date.now(),
          isConnected: true,
        },
      ];

      const leaderboard = generateLeaderboard(tiedPlayers);

      expect(leaderboard[0].username).toBe('fast_player'); // Faster time wins tiebreaker
      expect(leaderboard[1].username).toBe('slow_player');
    });

    it('should assign same position for identical scores', () => {
      const identicalPlayers: Player[] = [
        {
          username: 'player1',
          score: 200,
          answers: [
            { questionId: 'q1', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 10000 },
          ],
          joinedAt: Date.now(),
          isConnected: true,
        },
        {
          username: 'player2',
          score: 200,
          answers: [
            { questionId: 'q1', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 10000 },
          ],
          joinedAt: Date.now(),
          isConnected: true,
        },
        {
          username: 'player3',
          score: 100,
          answers: [],
          joinedAt: Date.now(),
          isConnected: true,
        },
      ];

      const leaderboard = generateLeaderboard(identicalPlayers);

      expect(leaderboard[0].position).toBe(1);
      expect(leaderboard[1].position).toBe(1); // Same position for tie
      expect(leaderboard[2].position).toBe(3); // Next position after tie
    });
  });

  describe('getPlayerStats', () => {
    it('should calculate player statistics', () => {
      const player: Player = {
        username: 'testplayer',
        score: 250,
        answers: [
          { questionId: 'q1', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 5000 },
          { questionId: 'q2', selectedOption: 0, submittedAt: Date.now(), isCorrect: false, timeToAnswer: 10000 },
          { questionId: 'q3', selectedOption: 2, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 15000 },
        ],
        joinedAt: Date.now(),
        isConnected: true,
      };

      const stats = getPlayerStats(player);

      expect(stats.totalAnswers).toBe(3);
      expect(stats.correctAnswers).toBe(2);
      expect(stats.accuracy).toBe(66.67);
      expect(stats.averageTimePerAnswer).toBe(10000);
      expect(stats.totalScore).toBe(250);
    });

    it('should handle player with no answers', () => {
      const emptyPlayer: Player = {
        username: 'testplayer',
        score: 0,
        answers: [],
        joinedAt: Date.now(),
        isConnected: true,
      };
      const stats = getPlayerStats(emptyPlayer);

      expect(stats.totalAnswers).toBe(0);
      expect(stats.correctAnswers).toBe(0);
      expect(stats.accuracy).toBe(0);
      expect(stats.averageTimePerAnswer).toBe(0);
      expect(stats.totalScore).toBe(0);
    });
  });

  describe('hasPlayerAnsweredQuestion', () => {
    const playerWithAnswers: Player = {
      ...mockPlayer,
      answers: [
        { questionId: 'q1', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 5000 },
        { questionId: 'q2', selectedOption: 0, submittedAt: Date.now(), isCorrect: false, timeToAnswer: 10000 },
      ],
    };

    it('should return true when player has answered question', () => {
      const result = hasPlayerAnsweredQuestion(playerWithAnswers, 'q1');

      expect(result).toBe(true);
    });

    it('should return false when player has not answered question', () => {
      const result = hasPlayerAnsweredQuestion(playerWithAnswers, 'q3');

      expect(result).toBe(false);
    });

    it('should return false for player with no answers', () => {
      const emptyPlayer: Player = {
        username: 'testplayer',
        score: 0,
        answers: [],
        joinedAt: Date.now(),
        isConnected: true,
      };
      const result = hasPlayerAnsweredQuestion(emptyPlayer, 'q1');

      expect(result).toBe(false);
    });
  });

  describe('getScoringConfig', () => {
    it('should return scoring configuration', () => {
      const config = getScoringConfig();

      expect(config).toEqual({
        basePoints: 100,
        maxTimeBonus: 50,
        questionTimeLimitMs: 30000,
      });
    });
  });

  describe('calculatePotentialScore', () => {
    it('should calculate potential score with full time remaining', () => {
      const score = calculatePotentialScore(30000);

      expect(score).toBe(150); // 100 base + 50 max bonus
    });

    it('should calculate potential score with half time remaining', () => {
      const score = calculatePotentialScore(15000);

      expect(score).toBe(125); // 100 base + 25 bonus
    });

    it('should calculate potential score with no time remaining', () => {
      const score = calculatePotentialScore(0);

      expect(score).toBe(100); // 100 base + 0 bonus
    });
  });

  describe('getAnswerBreakdown', () => {
    it('should break down correct answer score', () => {
      const answer: Answer = {
        questionId: 'q1',
        selectedOption: 1,
        submittedAt: Date.now(),
        isCorrect: true,
        timeToAnswer: 10000,
      };

      const breakdown = getAnswerBreakdown(answer);

      expect(breakdown.basePoints).toBe(100);
      expect(breakdown.timeBonus).toBeGreaterThan(0);
      expect(breakdown.totalScore).toBe(breakdown.basePoints + breakdown.timeBonus);
      expect(breakdown.timeToAnswer).toBe(10000);
    });

    it('should break down incorrect answer score', () => {
      const answer: Answer = {
        questionId: 'q1',
        selectedOption: 0,
        submittedAt: Date.now(),
        isCorrect: false,
        timeToAnswer: 10000,
      };

      const breakdown = getAnswerBreakdown(answer);

      expect(breakdown.basePoints).toBe(0);
      expect(breakdown.timeBonus).toBe(0);
      expect(breakdown.totalScore).toBe(0);
      expect(breakdown.timeToAnswer).toBe(10000);
    });
  });
});