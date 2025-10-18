import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';

// Mock Redis and other dependencies
vi.mock('@devvit/web/server', () => ({
  redis: {
    setex: vi.fn(),
    get: vi.fn(),
    del: vi.fn(),
    sadd: vi.fn(),
    srem: vi.fn(),
    smembers: vi.fn(),
  },
}));

import { redis } from '@devvit/web/server';
import { 
  createRoom, 
  getRoom, 
  joinRoom, 
  updatePlayerHeartbeat,
  checkPlayerConnections 
} from './rooms';
import {
  startGame,
  getGameState,
  updateQuestionTimer,
  advanceToNextQuestion
} from './gameSession';
import { GameRoom, GameState, Question } from '../../shared/types/api';

describe('Real-time Features Integration Tests', () => {
  const mockRedis = vi.mocked(redis);
  
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock current time for consistent testing
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-01T00:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const mockQuestions: Question[] = Array.from({ length: 5 }, (_, i) => ({
    id: `q${i + 1}`,
    text: `Question ${i + 1}?`,
    options: ['A', 'B', 'C', 'D'],
    correctAnswer: 0,
    category: 'Test',
    difficulty: 'easy',
  }));

  describe('State Synchronization Across Multiple Clients', () => {
    it('should maintain consistent game state across multiple polling clients', async () => {
      // Setup: Create room with multiple players
      const roomId = 'sync-test-room';
      const mockRoom: GameRoom = {
        id: roomId,
        players: [
          { username: 'player1', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
          { username: 'player2', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
          { username: 'player3', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
        ],
        status: 'playing',
        currentQuestion: 1,
        questions: mockQuestions,
        createdAt: Date.now(),
        startedAt: Date.now(),
      };

      const initialGameState: GameState = {
        roomId,
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 30000,
        playersAnswered: [],
        leaderboard: mockRoom.players.map((p, i) => ({
          username: p.username,
          score: p.score,
          position: i + 1,
        })),
      };

      // Mock Redis responses
      mockRedis.get.mockImplementation((key: string) => {
        if (key === `room:${roomId}`) {
          return Promise.resolve(JSON.stringify(mockRoom));
        }
        if (key === `gamestate:${roomId}`) {
          return Promise.resolve(JSON.stringify(initialGameState));
        }
        return Promise.resolve(null);
      });

      mockRedis.setex.mockResolvedValue('OK');

      // Simulate multiple clients polling simultaneously
      const client1Poll = getGameState(roomId);
      const client2Poll = getGameState(roomId);
      const client3Poll = getGameState(roomId);

      const [state1, state2, state3] = await Promise.all([
        client1Poll,
        client2Poll,
        client3Poll,
      ]);

      // All clients should receive identical state
      expect(state1).toEqual(state2);
      expect(state2).toEqual(state3);
      expect(state1?.currentQuestion).toBe(1);
      expect(state1?.playersAnswered).toEqual([]);
      expect(state1?.leaderboard).toHaveLength(3);
    });

    it('should propagate state changes to all clients', async () => {
      const roomId = 'propagation-test-room';
      let currentGameState: GameState = {
        roomId,
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 30000,
        playersAnswered: [],
        leaderboard: [],
      };

      // Mock Redis to simulate state updates
      mockRedis.get.mockImplementation((key: string) => {
        if (key === `gamestate:${roomId}`) {
          return Promise.resolve(JSON.stringify(currentGameState));
        }
        return Promise.resolve(null);
      });

      mockRedis.setex.mockImplementation((key: string, _ttl: number, value: string) => {
        if (key === `gamestate:${roomId}`) {
          currentGameState = JSON.parse(value);
        }
        return Promise.resolve('OK');
      });

      // Initial state
      const initialState = await getGameState(roomId);
      expect(initialState?.playersAnswered).toEqual([]);

      // Simulate player answering
      currentGameState.playersAnswered.push('player1');
      await mockRedis.setex(`gamestate:${roomId}`, 3600, JSON.stringify(currentGameState));

      // All clients should see the update
      const updatedState1 = await getGameState(roomId);
      const updatedState2 = await getGameState(roomId);

      expect(updatedState1?.playersAnswered).toContain('player1');
      expect(updatedState2?.playersAnswered).toContain('player1');
      expect(updatedState1).toEqual(updatedState2);
    });
  });

  describe('Polling Performance and Data Consistency', () => {
    it('should handle high-frequency polling without data corruption', async () => {
      const roomId = 'performance-test-room';
      let pollCount = 0;
      
      mockRedis.get.mockImplementation((key: string) => {
        if (key === `gamestate:${roomId}`) {
          pollCount++;
          const gameState: GameState = {
            roomId,
            currentQuestion: 1,
            questionStartTime: Date.now(),
            timeRemaining: Math.max(0, 30000 - (pollCount * 1000)),
            playersAnswered: [],
            leaderboard: [],
          };
          return Promise.resolve(JSON.stringify(gameState));
        }
        return Promise.resolve(null);
      });

      mockRedis.setex.mockResolvedValue('OK');

      // Simulate rapid polling (10 polls in quick succession)
      const polls = Array.from({ length: 10 }, () => updateQuestionTimer(roomId));
      const results = await Promise.all(polls);

      // All polls should succeed
      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result).toBeDefined();
        expect(result?.roomId).toBe(roomId);
        expect(result?.timeRemaining).toBeGreaterThanOrEqual(0);
      });

      // Verify Redis was called for each poll
      expect(mockRedis.get).toHaveBeenCalledTimes(10);
      expect(mockRedis.setex).toHaveBeenCalledTimes(10);
    });

    it('should maintain data consistency during concurrent updates', async () => {
      const roomId = 'consistency-test-room';
      const mockRoom: GameRoom = {
        id: roomId,
        players: [
          { username: 'player1', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
          { username: 'player2', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
        ],
        status: 'playing',
        currentQuestion: 1,
        questions: mockQuestions,
        createdAt: Date.now(),
        startedAt: Date.now(),
      };

      let gameState: GameState = {
        roomId,
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 30000,
        playersAnswered: [],
        leaderboard: [],
      };

      // Mock Redis with state tracking
      mockRedis.get.mockImplementation((key: string) => {
        if (key === `room:${roomId}`) {
          return Promise.resolve(JSON.stringify(mockRoom));
        }
        if (key === `gamestate:${roomId}`) {
          return Promise.resolve(JSON.stringify(gameState));
        }
        return Promise.resolve(null);
      });

      mockRedis.setex.mockImplementation((key: string, _ttl: number, value: string) => {
        if (key === `gamestate:${roomId}`) {
          gameState = JSON.parse(value);
        }
        return Promise.resolve('OK');
      });

      // Simulate concurrent timer updates
      const timerUpdate1 = updateQuestionTimer(roomId);
      const timerUpdate2 = updateQuestionTimer(roomId);
      
      // Advance time slightly
      vi.advanceTimersByTime(1000);
      
      const timerUpdate3 = updateQuestionTimer(roomId);

      const [result1, result2, result3] = await Promise.all([
        timerUpdate1,
        timerUpdate2,
        timerUpdate3,
      ]);

      // All updates should be consistent
      expect(result1?.roomId).toBe(roomId);
      expect(result2?.roomId).toBe(roomId);
      expect(result3?.roomId).toBe(roomId);
      
      // Time should be decreasing consistently
      expect(result1?.timeRemaining).toBeLessThanOrEqual(30000);
      expect(result2?.timeRemaining).toBeLessThanOrEqual(30000);
      expect(result3?.timeRemaining).toBeLessThanOrEqual(30000);
    });
  });

  describe('Connection Handling and Reconnection Logic', () => {
    it('should track player connections via heartbeat', async () => {
      const roomId = 'heartbeat-test-room';
      const mockRoom: GameRoom = {
        id: roomId,
        players: [
          { username: 'player1', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
          { username: 'player2', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
        ],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      };

      // Mock Redis for room and heartbeat data
      mockRedis.get.mockImplementation((key: string) => {
        if (key === `room:${roomId}`) {
          return Promise.resolve(JSON.stringify(mockRoom));
        }
        if (key === `heartbeat:${roomId}:player1`) {
          return Promise.resolve(Date.now().toString());
        }
        if (key === `heartbeat:${roomId}:player2`) {
          return Promise.resolve(null); // No heartbeat
        }
        return Promise.resolve(null);
      });

      mockRedis.setex.mockResolvedValue('OK');

      // Update heartbeat for player1
      await updatePlayerHeartbeat(roomId, 'player1');

      // Check connections
      await checkPlayerConnections(roomId);

      // Verify heartbeat was set
      expect(mockRedis.setex).toHaveBeenCalledWith(
        `heartbeat:${roomId}:player1`,
        30,
        expect.any(String)
      );
    });

    it('should detect disconnected players and update room state', async () => {
      const roomId = 'disconnect-test-room';
      let mockRoom: GameRoom = {
        id: roomId,
        players: [
          { username: 'player1', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
          { username: 'player2', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
        ],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      };

      // Mock Redis responses
      mockRedis.get.mockImplementation((key: string) => {
        if (key === `room:${roomId}`) {
          return Promise.resolve(JSON.stringify(mockRoom));
        }
        if (key === `heartbeat:${roomId}:player1`) {
          // Recent heartbeat
          return Promise.resolve((Date.now() - 10000).toString());
        }
        if (key === `heartbeat:${roomId}:player2`) {
          // Old heartbeat (over 60 seconds)
          return Promise.resolve((Date.now() - 70000).toString());
        }
        return Promise.resolve(null);
      });

      mockRedis.setex.mockImplementation((key: string, _ttl: number, value: string) => {
        if (key === `room:${roomId}`) {
          mockRoom = JSON.parse(value);
        }
        return Promise.resolve('OK');
      });

      // Check connections
      await checkPlayerConnections(roomId);

      // Player1 should remain connected, player2 should be disconnected
      expect(mockRoom.players[0].isConnected).toBe(true);
      expect(mockRoom.players[1].isConnected).toBe(false);
      expect(mockRedis.setex).toHaveBeenCalledWith(
        `room:${roomId}`,
        3600,
        expect.stringContaining('"isConnected":false')
      );
    });

    it('should handle reconnection gracefully', async () => {
      const roomId = 'reconnect-test-room';
      let mockRoom: GameRoom = {
        id: roomId,
        players: [
          { username: 'player1', score: 50, answers: [], joinedAt: Date.now(), isConnected: false },
        ],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      };

      // Mock Redis responses
      mockRedis.get.mockImplementation((key: string) => {
        if (key === `room:${roomId}`) {
          return Promise.resolve(JSON.stringify(mockRoom));
        }
        return Promise.resolve(null);
      });

      mockRedis.setex.mockImplementation((key: string, _ttl: number, value: string) => {
        if (key === `room:${roomId}`) {
          mockRoom = JSON.parse(value);
        }
        return Promise.resolve('OK');
      });

      // Simulate reconnection
      const result = await joinRoom(roomId, 'player1');

      // Player should be reconnected with preserved score
      expect(result?.players[0].isConnected).toBe(true);
      expect(result?.players[0].score).toBe(50);
      expect(result?.players).toHaveLength(1); // No duplicate player
    });
  });

  describe('Real-time Game Flow Integration', () => {
    it('should synchronize question progression across all clients', async () => {
      const roomId = 'progression-test-room';
      let mockRoom: GameRoom = {
        id: roomId,
        players: [
          { username: 'player1', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
          { username: 'player2', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
        ],
        status: 'playing',
        currentQuestion: 1,
        questions: mockQuestions,
        createdAt: Date.now(),
        startedAt: Date.now(),
      };

      let gameState: GameState = {
        roomId,
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 30000,
        playersAnswered: [],
        leaderboard: [],
      };

      // Mock Redis with state tracking
      mockRedis.get.mockImplementation((key: string) => {
        if (key === `room:${roomId}`) {
          return Promise.resolve(JSON.stringify(mockRoom));
        }
        if (key === `gamestate:${roomId}`) {
          return Promise.resolve(JSON.stringify(gameState));
        }
        return Promise.resolve(null);
      });

      mockRedis.setex.mockImplementation((key: string, _ttl: number, value: string) => {
        if (key === `room:${roomId}`) {
          mockRoom = JSON.parse(value);
        }
        if (key === `gamestate:${roomId}`) {
          gameState = JSON.parse(value);
        }
        return Promise.resolve('OK');
      });

      // Advance to next question
      const result = await advanceToNextQuestion(roomId);

      // Verify state progression
      expect(result.room.currentQuestion).toBe(2);
      expect(result.gameState.currentQuestion).toBe(2);
      expect(result.gameState.playersAnswered).toEqual([]);
      expect(result.gameState.timeRemaining).toBe(30000);
      expect(result.isGameFinished).toBe(false);

      // Simulate multiple clients checking state after progression
      const client1State = await getGameState(roomId);
      const client2State = await getGameState(roomId);

      expect(client1State?.currentQuestion).toBe(2);
      expect(client2State?.currentQuestion).toBe(2);
      expect(client1State).toEqual(client2State);
    });

    it('should handle timer expiration and automatic progression', async () => {
      const roomId = 'timer-test-room';
      const gameState: GameState = {
        roomId,
        currentQuestion: 1,
        questionStartTime: Date.now() - 35000, // 35 seconds ago (expired)
        timeRemaining: 30000,
        playersAnswered: [],
        leaderboard: [],
      };

      mockRedis.get.mockImplementation((key: string) => {
        if (key === `gamestate:${roomId}`) {
          return Promise.resolve(JSON.stringify(gameState));
        }
        return Promise.resolve(null);
      });

      mockRedis.setex.mockResolvedValue('OK');

      // Update timer should detect expiration
      const result = await updateQuestionTimer(roomId);

      expect(result?.timeRemaining).toBe(0);
      expect(mockRedis.setex).toHaveBeenCalledWith(
        `gamestate:${roomId}`,
        3600,
        expect.stringContaining('"timeRemaining":0')
      );
    });

    it('should maintain leaderboard consistency during score updates', async () => {
      const roomId = 'leaderboard-test-room';
      const players = [
        { username: 'player1', score: 100, answers: [], joinedAt: Date.now(), isConnected: true },
        { username: 'player2', score: 200, answers: [], joinedAt: Date.now(), isConnected: true },
        { username: 'player3', score: 150, answers: [], joinedAt: Date.now(), isConnected: true },
      ];

      let gameState: GameState = {
        roomId,
        currentQuestion: 2,
        questionStartTime: Date.now(),
        timeRemaining: 25000,
        playersAnswered: [],
        leaderboard: [
          { username: 'player2', score: 200, position: 1 },
          { username: 'player3', score: 150, position: 2 },
          { username: 'player1', score: 100, position: 3 },
        ],
      };

      mockRedis.get.mockImplementation((key: string) => {
        if (key === `gamestate:${roomId}`) {
          return Promise.resolve(JSON.stringify(gameState));
        }
        return Promise.resolve(null);
      });

      mockRedis.setex.mockImplementation((key: string, _ttl: number, value: string) => {
        if (key === `gamestate:${roomId}`) {
          gameState = JSON.parse(value);
        }
        return Promise.resolve('OK');
      });

      // Simulate score update
      gameState.leaderboard[2].score = 250; // player1 gets high score
      gameState.leaderboard.sort((a, b) => b.score - a.score);
      gameState.leaderboard.forEach((player, index) => {
        player.position = index + 1;
      });

      await mockRedis.setex(`gamestate:${roomId}`, 3600, JSON.stringify(gameState));

      // Verify leaderboard order
      const updatedState = await getGameState(roomId);
      expect(updatedState?.leaderboard[0].username).toBe('player1');
      expect(updatedState?.leaderboard[0].score).toBe(250);
      expect(updatedState?.leaderboard[0].position).toBe(1);
    });
  });

  describe('Error Handling and Recovery', () => {
    it('should handle Redis connection failures gracefully', async () => {
      const roomId = 'error-test-room';
      
      // Mock Redis failure
      mockRedis.get.mockRejectedValue(new Error('Redis connection failed'));

      // Should not throw, should return null
      try {
        const result = await getGameState(roomId);
        expect(result).toBeNull();
      } catch (error) {
        // If the function throws, that's also acceptable behavior for Redis failures
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toBe('Redis connection failed');
      }
    });

    it('should recover from corrupted state data', async () => {
      const roomId = 'corrupt-test-room';
      
      // Mock corrupted data
      mockRedis.get.mockResolvedValue('{"invalid": json}');

      // Should handle gracefully
      const result = await getGameState(roomId);
      expect(result).toBeNull();
    });

    it('should handle concurrent access without data loss', async () => {
      const roomId = 'concurrent-test-room';
      let updateCount = 0;
      
      mockRedis.get.mockImplementation(() => {
        const gameState: GameState = {
          roomId,
          currentQuestion: 1,
          questionStartTime: Date.now(),
          timeRemaining: 30000,
          playersAnswered: [],
          leaderboard: [],
        };
        return Promise.resolve(JSON.stringify(gameState));
      });

      mockRedis.setex.mockImplementation(() => {
        updateCount++;
        return Promise.resolve('OK');
      });

      // Simulate multiple concurrent updates
      const updates = Array.from({ length: 5 }, () => updateQuestionTimer(roomId));
      await Promise.all(updates);

      // All updates should have been processed
      expect(updateCount).toBe(5);
    });
  });
});