import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { roomApi, gameApi, pollingApi, ApiError } from '../../api/gameApi';
import type { 
  GameRoom, 
  GameState, 
  Question,
  CreateRoomResponse,
  JoinRoomResponse,
  StartGameResponse,
  GameStatusResponse,
  QuestionResponse,
  SubmitAnswerResponse,
  LeaderboardResponse,
  PollResponse,
  RoomListResponse
} from '../../../shared/types/api';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('API Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Room Management API', () => {
    it('should list available rooms', async () => {
      const mockResponse: RoomListResponse = {
        status: 'success',
        rooms: [
          {
            id: 'room-1',
            playerCount: 2,
            status: 'waiting',
            createdAt: Date.now(),
          },
          {
            id: 'room-2',
            playerCount: 1,
            status: 'playing',
            createdAt: Date.now(),
          },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await roomApi.listRooms();

      expect(mockFetch).toHaveBeenCalledWith('/api/rooms', {
        signal: expect.any(AbortSignal),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should create a new room', async () => {
      const mockRoom: GameRoom = {
        id: 'new-room-id',
        players: [
          {
            username: 'testuser',
            score: 0,
            answers: [],
            joinedAt: Date.now(),
            isConnected: true,
          },
        ],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      };

      const mockResponse: CreateRoomResponse = {
        status: 'success',
        room: mockRoom,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await roomApi.createRoom({
        playerUsername: 'testuser',
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/rooms/create', {
        method: 'POST',
        body: JSON.stringify({
          playerUsername: 'testuser',
        }),
        signal: expect.any(AbortSignal),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should join an existing room', async () => {
      const mockRoom: GameRoom = {
        id: 'existing-room',
        players: [
          {
            username: 'player1',
            score: 0,
            answers: [],
            joinedAt: Date.now() - 1000,
            isConnected: true,
          },
          {
            username: 'testuser',
            score: 0,
            answers: [],
            joinedAt: Date.now(),
            isConnected: true,
          },
        ],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now() - 1000,
      };

      const mockResponse: JoinRoomResponse = {
        status: 'success',
        room: mockRoom,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await roomApi.joinRoom('existing-room', {
        roomId: 'existing-room',
        playerUsername: 'testuser',
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/rooms/existing-room/join', {
        method: 'POST',
        body: JSON.stringify({
          roomId: 'existing-room',
          playerUsername: 'testuser',
        }),
        signal: expect.any(AbortSignal),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should handle room creation errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({
          status: 'error',
          code: 'INVALID_USERNAME',
          message: 'Username is required',
        }),
      });

      await expect(roomApi.createRoom({
        playerUsername: '',
      })).rejects.toThrow(ApiError);
    });
  });

  describe('Game Flow API', () => {
    it('should start a game', async () => {
      const mockGameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 30,
        playersAnswered: [],
        leaderboard: [
          { username: 'player1', score: 0, position: 1 },
          { username: 'player2', score: 0, position: 1 },
        ],
      };

      const mockResponse: StartGameResponse = {
        status: 'success',
        gameState: mockGameState,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await gameApi.startGame('test-room');

      expect(mockFetch).toHaveBeenCalledWith('/api/game/test-room/start', {
        method: 'POST',
        body: JSON.stringify({ roomId: 'test-room' }),
        signal: expect.any(AbortSignal),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result.gameState).toEqual(mockGameState);
    });

    it('should get game status', async () => {
      const mockGameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 2,
        questionStartTime: Date.now() - 5000,
        timeRemaining: 25,
        playersAnswered: ['player1'],
        leaderboard: [
          { username: 'player1', score: 100, position: 1 },
          { username: 'player2', score: 0, position: 2 },
        ],
      };

      const mockRoom: GameRoom = {
        id: 'test-room',
        players: [
          {
            username: 'player1',
            score: 100,
            answers: [
              {
                questionId: 'q1',
                selectedOption: 2,
                submittedAt: Date.now() - 35000,
                isCorrect: true,
                timeToAnswer: 5000,
              },
            ],
            joinedAt: Date.now() - 60000,
            isConnected: true,
          },
          {
            username: 'player2',
            score: 0,
            answers: [],
            joinedAt: Date.now() - 50000,
            isConnected: true,
          },
        ],
        status: 'playing',
        currentQuestion: 2,
        questions: [],
        createdAt: Date.now() - 60000,
        startedAt: Date.now() - 30000,
      };

      const mockResponse: GameStatusResponse = {
        status: 'success',
        gameState: mockGameState,
        room: mockRoom,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await gameApi.getGameStatus('test-room');

      expect(mockFetch).toHaveBeenCalledWith('/api/game/test-room/status', {
        signal: expect.any(AbortSignal),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should get current question', async () => {
      const mockQuestion: Question = {
        id: 'q2',
        text: 'What is the largest planet in our solar system?',
        options: ['Earth', 'Jupiter', 'Saturn', 'Mars'],
        correctAnswer: 1,
        category: 'Science',
        difficulty: 'easy',
      };

      const mockResponse: QuestionResponse = {
        status: 'success',
        question: mockQuestion,
        timeRemaining: 25,
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await gameApi.getCurrentQuestion('test-room');

      expect(mockFetch).toHaveBeenCalledWith('/api/game/test-room/question', {
        signal: expect.any(AbortSignal),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should submit an answer', async () => {
      const mockResponse: SubmitAnswerResponse = {
        status: 'success',
        isCorrect: true,
        correctAnswer: 1,
        playerScore: 100,
        leaderboard: [
          { username: 'testuser', score: 100, position: 1 },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const submissionTime = Date.now();
      const result = await gameApi.submitAnswer('test-room', {
        roomId: 'test-room',
        playerUsername: 'testuser',
        questionId: 'q2',
        selectedOption: 1,
        submittedAt: submissionTime,
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/game/test-room/answer', {
        method: 'POST',
        body: JSON.stringify({
          roomId: 'test-room',
          playerUsername: 'testuser',
          questionId: 'q2',
          selectedOption: 1,
          submittedAt: submissionTime,
        }),
        signal: expect.any(AbortSignal),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockResponse);
    });

    it('should get leaderboard', async () => {
      const mockResponse: LeaderboardResponse = {
        status: 'success',
        leaderboard: [
          { username: 'player1', score: 200, position: 1 },
          { username: 'player2', score: 100, position: 2 },
          { username: 'player3', score: 50, position: 3 },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await gameApi.getLeaderboard('test-room');

      expect(mockFetch).toHaveBeenCalledWith('/api/leaderboard/test-room', {
        signal: expect.any(AbortSignal),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(result).toEqual(mockResponse);
    });
  });

  describe('Real-time Polling API', () => {
    it('should poll for updates', async () => {
      const mockGameState: GameState = {
        roomId: 'test-room',
        currentQuestion: 3,
        questionStartTime: Date.now(),
        timeRemaining: 30,
        playersAnswered: [],
        leaderboard: [
          { username: 'player1', score: 200, position: 1 },
          { username: 'player2', score: 150, position: 2 },
        ],
      };

      const mockResponse: PollResponse = {
        status: 'success',
        gameState: mockGameState,
        hasUpdates: true,
        timestamp: Date.now(),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const lastUpdate = Date.now() - 5000;
      const result = await pollingApi.poll('test-room', lastUpdate, 5000);

      expect(mockFetch).toHaveBeenCalledWith(
        `/api/game/test-room/poll?lastUpdate=${lastUpdate}&timeout=5000`,
        {
          signal: expect.any(AbortSignal),
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
      expect(result.gameState).toEqual(mockGameState);
      expect(result.hasUpdates).toBe(true);
    });

    it('should handle polling timeout', async () => {
      const mockResponse: PollResponse = {
        status: 'success',
        gameState: {
          roomId: 'test-room',
          currentQuestion: 3,
          questionStartTime: Date.now() - 10000,
          timeRemaining: 20,
          playersAnswered: [],
          leaderboard: [],
        },
        hasUpdates: false,
        timestamp: Date.now(),
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await pollingApi.poll('test-room', Date.now(), 1000);

      expect(result.hasUpdates).toBe(false);
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors with retry', async () => {
      // First call fails with network error
      mockFetch.mockRejectedValueOnce(new Error('Network error'));
      
      // Second call succeeds
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'success',
          rooms: [],
        }),
      });

      const result = await roomApi.listRooms();

      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(result.status).toBe('success');
    });

    it('should handle server errors without retry', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        }),
      });

      await expect(gameApi.getGameStatus('nonexistent-room')).rejects.toThrow(ApiError);
      expect(mockFetch).toHaveBeenCalledTimes(1); // No retry for 4xx errors
    });



    it('should validate request parameters', async () => {
      // Test invalid username
      await expect(roomApi.createRoom({
        playerUsername: '',
      })).rejects.toThrow('Username is required');

      // Test invalid room ID
      await expect(gameApi.getGameStatus('')).rejects.toThrow('Room ID is required');

      // Test invalid answer option
      await expect(gameApi.submitAnswer('test-room', {
        roomId: 'test-room',
        playerUsername: 'testuser',
        questionId: 'q1',
        selectedOption: 5, // Invalid option (should be 0-3)
        submittedAt: Date.now(),
      })).rejects.toThrow('Selected option must be a number between 0 and 3');
    });
  });

  describe('Response Transformation', () => {
    it('should transform and validate game state responses', async () => {
      const mockResponse = {
        status: 'success',
        gameState: {
          roomId: 'test-room',
          currentQuestion: -1, // Invalid, should be normalized to 0
          questionStartTime: null, // Invalid, should be normalized to 0
          timeRemaining: -5, // Invalid, should be normalized to 0
          playersAnswered: null, // Invalid, should be normalized to []
          leaderboard: null, // Invalid, should be normalized to []
        },
        room: {
          id: 'test-room',
          players: [],
          status: 'waiting',
          currentQuestion: 0,
          questions: [],
          createdAt: Date.now(),
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await gameApi.getGameStatus('test-room');

      expect(result.gameState.currentQuestion).toBe(0);
      expect(result.gameState.questionStartTime).toBe(0);
      expect(result.gameState.timeRemaining).toBe(0);
      expect(result.gameState.playersAnswered).toEqual([]);
      expect(result.gameState.leaderboard).toEqual([]);
    });

    it('should filter invalid rooms from room list', async () => {
      const mockResponse = {
        status: 'success',
        rooms: [
          {
            id: 'valid-room',
            playerCount: 2,
            status: 'waiting',
            createdAt: Date.now(),
          },
          {
            // Missing required fields - should be filtered out
            playerCount: 1,
            status: 'playing',
          },
          null, // Invalid room - should be filtered out
          {
            id: 'another-valid-room',
            playerCount: 3,
            status: 'playing',
            createdAt: Date.now(),
          },
        ],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await roomApi.listRooms();

      expect(result.rooms).toHaveLength(2);
      expect(result.rooms[0].id).toBe('valid-room');
      expect(result.rooms[1].id).toBe('another-valid-room');
    });
  });
});