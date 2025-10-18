import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@devvit/web/server', () => ({
  redis: {
    setex: vi.fn(),
    get: vi.fn(),
    del: vi.fn(),
  },
}));

vi.mock('./rooms', () => ({
  getRoom: vi.fn(),
  updateRoom: vi.fn(),
}));

vi.mock('./questions', () => ({
  selectRandomQuestions: vi.fn(),
}));

import {
  initializeGameState,
  getGameState,
  updateGameState,
  canStartGame,
  startGame,
  advanceToNextQuestion,
  getCurrentQuestion,
  isQuestionTimeExpired,
  updateQuestionTimer,
  haveAllPlayersAnswered,
  getGameSessionConfig,
  resetGameSession,
} from './gameSession';
import { redis } from '@devvit/web/server';
import { getRoom, updateRoom } from './rooms';
import { selectRandomQuestions } from './questions';
import { GameRoom, GameState, Question } from '../../shared/types/api';

describe('Game Session Management', () => {
  const mockRedis = vi.mocked(redis);
  const mockGetRoom = vi.mocked(getRoom);
  const mockUpdateRoom = vi.mocked(updateRoom);
  const mockSelectRandomQuestions = vi.mocked(selectRandomQuestions);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockRoom: GameRoom = {
    id: 'test-room',
    players: [
      { username: 'player1', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
      { username: 'player2', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
    ],
    status: 'waiting',
    currentQuestion: 0,
    questions: [],
    createdAt: Date.now(),
  };

  const mockQuestions: Question[] = [
    {
      id: 'q1',
      text: 'What is 2+2?',
      options: ['3', '4', '5', '6'],
      correctAnswer: 1,
      category: 'Math',
      difficulty: 'easy',
    },
    {
      id: 'q2',
      text: 'What is the capital of France?',
      options: ['London', 'Berlin', 'Paris', 'Madrid'],
      correctAnswer: 2,
      category: 'Geography',
      difficulty: 'easy',
    },
  ];

  describe('initializeGameState', () => {
    it('should create initial game state', async () => {
      mockRedis.setex.mockResolvedValue('OK');

      const gameState = await initializeGameState('test-room');

      expect(gameState).toEqual({
        roomId: 'test-room',
        currentQuestion: 0,
        questionStartTime: 0,
        timeRemaining: 0,
        playersAnswered: [],
        leaderboard: [],
      });
      expect(mockRedis.setex).toHaveBeenCalledWith(
        'gamestate:test-room',
        3600,
        JSON.stringify(gameState)
      );
    });
  });

  describe('getGameState', () => {
    it('should return game state when it exists', async () => {
      const gameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 25000,
        playersAnswered: ['player1'],
        leaderboard: [],
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(gameState));

      const result = await getGameState('test-room');

      expect(result).toEqual(gameState);
      expect(mockRedis.get).toHaveBeenCalledWith('gamestate:test-room');
    });

    it('should return null when game state does not exist', async () => {
      mockRedis.get.mockResolvedValue(null);

      const result = await getGameState('test-room');

      expect(result).toBeNull();
    });

    it('should return null when game state is invalid JSON', async () => {
      mockRedis.get.mockResolvedValue('invalid-json');

      const result = await getGameState('test-room');

      expect(result).toBeNull();
    });
  });

  describe('canStartGame', () => {
    it('should allow starting game with sufficient connected players', () => {
      const result = canStartGame(mockRoom);

      expect(result.canStart).toBe(true);
    });

    it('should not allow starting game when not in waiting state', () => {
      const playingRoom = { ...mockRoom, status: 'playing' as const };

      const result = canStartGame(playingRoom);

      expect(result.canStart).toBe(false);
      expect(result.reason).toBe('Game is not in waiting state');
    });

    it('should not allow starting game with insufficient players', () => {
      const singlePlayerRoom = {
        ...mockRoom,
        players: [mockRoom.players[0]],
      };

      const result = canStartGame(singlePlayerRoom);

      expect(result.canStart).toBe(false);
      expect(result.reason).toContain('Need at least 2 connected players');
    });

    it('should not count disconnected players', () => {
      const roomWithDisconnectedPlayer = {
        ...mockRoom,
        players: [
          { ...mockRoom.players[0], isConnected: false },
          mockRoom.players[1],
        ],
      };

      const result = canStartGame(roomWithDisconnectedPlayer);

      expect(result.canStart).toBe(false);
      expect(result.reason).toContain('currently 1');
    });
  });

  describe('startGame', () => {
    beforeEach(() => {
      mockGetRoom.mockResolvedValue(mockRoom);
      mockSelectRandomQuestions.mockReturnValue(Array(5).fill(null).map((_, i) => ({
        ...mockQuestions[0],
        id: `q${i + 1}`,
      })));
      mockUpdateRoom.mockResolvedValue();
      mockRedis.setex.mockResolvedValue('OK');
    });

    it('should start game successfully', async () => {
      const result = await startGame('test-room');

      expect(result).toBeDefined();
      expect(result?.room.status).toBe('playing');
      expect(result?.room.currentQuestion).toBe(1);
      expect(result?.room.questions).toHaveLength(5);
      expect(result?.room.startedAt).toBeTypeOf('number');
      expect(result?.gameState.currentQuestion).toBe(1);
      expect(result?.gameState.timeRemaining).toBe(30000);
      expect(mockUpdateRoom).toHaveBeenCalled();
    });

    it('should throw error when room not found', async () => {
      mockGetRoom.mockResolvedValue(null);

      await expect(startGame('nonexistent-room')).rejects.toThrow('Room not found');
    });

    it('should throw error when cannot start game', async () => {
      const singlePlayerRoom = {
        ...mockRoom,
        status: 'waiting' as const,
        players: [mockRoom.players[0]],
      };
      mockGetRoom.mockResolvedValue(singlePlayerRoom);

      await expect(startGame('test-room')).rejects.toThrow('Need at least 2 connected players');
    });

    it('should throw error when insufficient questions', async () => {
      const validRoom = { ...mockRoom, status: 'waiting' as const };
      mockGetRoom.mockResolvedValue(validRoom);
      mockSelectRandomQuestions.mockReturnValue([mockQuestions[0]]); // Only 1 question

      await expect(startGame('test-room')).rejects.toThrow('Not enough questions available');
    });

    it('should reset player scores and answers', async () => {
      const roomWithScores = {
        ...mockRoom,
        status: 'waiting' as const,
        players: [
          { ...mockRoom.players[0], score: 100, answers: [{ questionId: 'old', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 5000 }] },
          { ...mockRoom.players[1], score: 50, answers: [] },
        ],
      };
      mockGetRoom.mockResolvedValue(roomWithScores);

      const result = await startGame('test-room');

      expect(result?.room.players[0].score).toBe(0);
      expect(result?.room.players[0].answers).toEqual([]);
      expect(result?.room.players[1].score).toBe(0);
    });
  });

  describe('advanceToNextQuestion', () => {
    const playingRoom: GameRoom = {
      ...mockRoom,
      status: 'playing',
      currentQuestion: 1,
      questions: Array(5).fill(null).map((_, i) => ({
        ...mockQuestions[0],
        id: `q${i + 1}`,
      })),
    };

    const gameState: GameState = {
      roomId: 'test-room',
      currentQuestion: 1,
      questionStartTime: Date.now(),
      timeRemaining: 0,
      playersAnswered: ['player1', 'player2'],
      leaderboard: [],
    };

    beforeEach(() => {
      mockGetRoom.mockResolvedValue(playingRoom);
      mockRedis.get.mockResolvedValue(JSON.stringify(gameState));
      mockUpdateRoom.mockResolvedValue();
      mockRedis.setex.mockResolvedValue('OK');
    });

    it('should advance to next question', async () => {
      const result = await advanceToNextQuestion('test-room');

      expect(result.isGameFinished).toBe(false);
      expect(result.room.currentQuestion).toBe(2);
      expect(result.gameState.currentQuestion).toBe(2);
      expect(result.gameState.playersAnswered).toEqual([]);
      expect(result.gameState.timeRemaining).toBe(30000);
    });

    it('should finish game after last question', async () => {
      const lastQuestionRoom = { ...playingRoom, currentQuestion: 5 };
      mockGetRoom.mockResolvedValue(lastQuestionRoom);

      const result = await advanceToNextQuestion('test-room');

      expect(result.isGameFinished).toBe(true);
      expect(result.room.status).toBe('finished');
      expect(result.room.finishedAt).toBeTypeOf('number');
    });

    it('should throw error when room not found', async () => {
      mockGetRoom.mockResolvedValue(null);

      await expect(advanceToNextQuestion('test-room')).rejects.toThrow('Room or game state not found');
    });

    it('should throw error when game not playing', async () => {
      const waitingRoom = { ...playingRoom, status: 'waiting' as const };
      mockGetRoom.mockResolvedValue(waitingRoom);

      await expect(advanceToNextQuestion('test-room')).rejects.toThrow('Game is not in playing state');
    });
  });

  describe('getCurrentQuestion', () => {
    it('should return current question when game is playing', () => {
      const playingRoom: GameRoom = {
        ...mockRoom,
        status: 'playing',
        currentQuestion: 1,
        questions: mockQuestions,
      };

      const result = getCurrentQuestion(playingRoom);

      expect(result).toEqual(mockQuestions[0]);
    });

    it('should return null when game is not playing', () => {
      const waitingRoom = { ...mockRoom, status: 'waiting' as const, questions: mockQuestions };
      const result = getCurrentQuestion(waitingRoom);

      expect(result).toBeNull();
    });

    it('should return null when question index is invalid', () => {
      const playingRoom: GameRoom = {
        ...mockRoom,
        status: 'playing',
        currentQuestion: 10,
        questions: mockQuestions,
      };

      const result = getCurrentQuestion(playingRoom);

      expect(result).toBeNull();
    });
  });

  describe('isQuestionTimeExpired', () => {
    it('should return true when time has expired', () => {
      const gameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now() - 35000, // 35 seconds ago
        timeRemaining: 0,
        playersAnswered: [],
        leaderboard: [],
      };

      const result = isQuestionTimeExpired(gameState);

      expect(result).toBe(true);
    });

    it('should return false when time has not expired', () => {
      const gameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now() - 15000, // 15 seconds ago
        timeRemaining: 15000,
        playersAnswered: [],
        leaderboard: [],
      };

      const result = isQuestionTimeExpired(gameState);

      expect(result).toBe(false);
    });
  });

  describe('updateQuestionTimer', () => {
    it('should update remaining time', async () => {
      const gameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now() - 10000, // 10 seconds ago
        timeRemaining: 30000,
        playersAnswered: [],
        leaderboard: [],
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(gameState));
      mockRedis.setex.mockResolvedValue('OK');

      const result = await updateQuestionTimer('test-room');

      expect(result?.timeRemaining).toBeLessThanOrEqual(20000);
      expect(result?.timeRemaining).toBeGreaterThanOrEqual(19000);
      expect(mockRedis.setex).toHaveBeenCalled();
    });

    it('should not allow negative time remaining', async () => {
      const gameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now() - 35000, // 35 seconds ago
        timeRemaining: 30000,
        playersAnswered: [],
        leaderboard: [],
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(gameState));
      mockRedis.setex.mockResolvedValue('OK');

      const result = await updateQuestionTimer('test-room');

      expect(result?.timeRemaining).toBe(0);
    });
  });

  describe('haveAllPlayersAnswered', () => {
    beforeEach(() => {
      mockGetRoom.mockResolvedValue(mockRoom);
    });

    it('should return true when all connected players have answered', async () => {
      const gameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 20000,
        playersAnswered: ['player1', 'player2'],
        leaderboard: [],
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(gameState));

      const result = await haveAllPlayersAnswered('test-room');

      expect(result).toBe(true);
    });

    it('should return false when not all players have answered', async () => {
      const gameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 20000,
        playersAnswered: ['player1'],
        leaderboard: [],
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(gameState));

      const result = await haveAllPlayersAnswered('test-room');

      expect(result).toBe(false);
    });

    it('should only count connected players', async () => {
      const roomWithDisconnectedPlayer = {
        ...mockRoom,
        players: [
          mockRoom.players[0],
          { ...mockRoom.players[1], isConnected: false },
        ],
      };

      const gameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 20000,
        playersAnswered: ['player1'],
        leaderboard: [],
      };

      mockGetRoom.mockResolvedValue(roomWithDisconnectedPlayer);
      mockRedis.get.mockResolvedValue(JSON.stringify(gameState));

      const result = await haveAllPlayersAnswered('test-room');

      expect(result).toBe(true);
    });
  });

  describe('getGameSessionConfig', () => {
    it('should return game session configuration', () => {
      const config = getGameSessionConfig();

      expect(config).toEqual({
        questionsPerGame: 5,
        questionTimeLimitMs: 30000,
        minPlayersToStart: 2,
      });
    });
  });

  describe('resetGameSession', () => {
    beforeEach(() => {
      mockUpdateRoom.mockResolvedValue();
      mockRedis.del.mockResolvedValue(1);
    });

    it('should reset room to waiting state', async () => {
      const finishedRoom: GameRoom = {
        ...mockRoom,
        status: 'finished',
        currentQuestion: 5,
        questions: mockQuestions,
        startedAt: Date.now() - 300000,
        finishedAt: Date.now(),
        players: [
          { ...mockRoom.players[0], score: 200, answers: [{ questionId: 'q1', selectedOption: 1, submittedAt: Date.now(), isCorrect: true, timeToAnswer: 5000 }] },
          { ...mockRoom.players[1], score: 150, answers: [] },
        ],
      };

      mockGetRoom.mockResolvedValue(finishedRoom);

      const result = await resetGameSession('test-room');

      expect(result?.status).toBe('waiting');
      expect(result?.currentQuestion).toBe(0);
      expect(result?.questions).toEqual([]);
      expect(result?.startedAt).toBeUndefined();
      expect(result?.finishedAt).toBeUndefined();
      expect(result?.players[0].score).toBe(0);
      expect(result?.players[0].answers).toEqual([]);
      expect(mockUpdateRoom).toHaveBeenCalled();
      expect(mockRedis.del).toHaveBeenCalledWith('gamestate:test-room');
    });

    it('should return null when room not found', async () => {
      mockGetRoom.mockResolvedValue(null);

      const result = await resetGameSession('nonexistent-room');

      expect(result).toBeNull();
    });
  });
});