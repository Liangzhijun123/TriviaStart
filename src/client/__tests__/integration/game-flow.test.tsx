import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import App from '../../App';
import * as gameApi from '../../api/gameApi';

// Mock the entire gameApi module
vi.mock('../../api/gameApi', () => ({
  roomApi: {
    listRooms: vi.fn(),
    createRoom: vi.fn(),
    joinRoom: vi.fn(),
    leaveRoom: vi.fn(),
  },
  gameApi: {
    getGameStatus: vi.fn(),
    getCurrentQuestion: vi.fn(),
    startGame: vi.fn(),
    submitAnswer: vi.fn(),
    getLeaderboard: vi.fn(),
    getPlayerStatus: vi.fn(),
    sendHeartbeat: vi.fn(),
  },
  pollingApi: {
    poll: vi.fn(),
  },
  PollingManager: vi.fn().mockImplementation(() => ({
    start: vi.fn(),
    stop: vi.fn(),
    setInterval: vi.fn(),
    triggerPoll: vi.fn(),
    setPlayerUsername: vi.fn(),
    getStatus: vi.fn(() => ({
      isPolling: false,
      interval: 1000,
      lastUpdate: 0,
      hasHeartbeat: false,
    })),
  })),
  ApiError: class extends Error {
    constructor(message: string, public code: string, public status: number) {
      super(message);
      this.name = 'ApiError';
    }
  },
  requestValidation: {
    validateUsername: (username: string) => {
      if (!username || username.trim().length === 0) {
        throw new Error('Username cannot be empty');
      }
      return username.trim();
    },
    validateRoomId: (roomId: string) => {
      if (!roomId || roomId.trim().length === 0) {
        throw new Error('Room ID cannot be empty');
      }
      return roomId.trim();
    },
    validateAnswerSubmission: (questionId: string, selectedOption: number) => {
      if (selectedOption < 0 || selectedOption > 3) {
        throw new Error('Selected option must be between 0 and 3');
      }
    },
  },
  responseTransform: {
    transformGameState: (gameState: any) => gameState,
    transformRoomList: (rooms: any[]) => rooms,
  },
  stateUtils: {
    reconcileGameState: (serverState: any, clientState: any) => serverState,
    hasSignificantChanges: () => true,
  },
}));

const renderApp = (initialPath = '/') => {
  window.history.pushState({}, 'Test page', initialPath);
  return render(<App />);
};

describe('Complete Game Flow Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Default mock implementations
    vi.mocked(gameApi.roomApi.listRooms).mockResolvedValue({
      status: 'success',
      rooms: [],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Room Creation and Joining Flow', () => {
    it('should complete full room creation flow', async () => {
      // Mock room creation
      const mockRoom = {
        id: 'new-room-123',
        players: [
          {
            username: 'testuser',
            score: 0,
            answers: [],
            joinedAt: Date.now(),
            isConnected: true,
          },
        ],
        status: 'waiting' as const,
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      };

      vi.mocked(gameApi.roomApi.createRoom).mockResolvedValue({
        status: 'success',
        room: mockRoom,
      });

      // Mock game status for the new room
      vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
        status: 'success',
        gameState: {
          roomId: 'new-room-123',
          currentQuestion: 0,
          questionStartTime: 0,
          timeRemaining: 0,
          playersAnswered: [],
          leaderboard: [],
        },
        room: mockRoom,
      });

      renderApp('/');

      // Wait for lobby to load
      await waitFor(() => {
        expect(screen.getByText('🎯 Trivia Showdown')).toBeInTheDocument();
      });

      // Enter username
      const usernameInput = screen.getByLabelText('Your Username');
      fireEvent.change(usernameInput, { target: { value: 'testuser' } });

      // Create room
      const createButton = screen.getByText('Create New Room');
      fireEvent.click(createButton);

      // Should navigate to game room
      await waitFor(() => {
        expect(gameApi.roomApi.createRoom).toHaveBeenCalledWith({
          playerUsername: 'testuser',
        });
      });

      // Verify game room loads
      await waitFor(() => {
        expect(screen.getByText('Waiting for Game to Start')).toBeInTheDocument();
      });
    });

    it('should complete room joining flow', async () => {
      // Mock available rooms
      vi.mocked(gameApi.roomApi.listRooms).mockResolvedValue({
        status: 'success',
        rooms: [
          {
            id: 'existing-room',
            playerCount: 1,
            status: 'waiting',
            createdAt: Date.now(),
          },
        ],
      });

      // Mock joining room
      const mockRoom = {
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
        status: 'waiting' as const,
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now() - 1000,
      };

      vi.mocked(gameApi.roomApi.joinRoom).mockResolvedValue({
        status: 'success',
        room: mockRoom,
      });

      vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
        status: 'success',
        gameState: {
          roomId: 'existing-room',
          currentQuestion: 0,
          questionStartTime: 0,
          timeRemaining: 0,
          playersAnswered: [],
          leaderboard: [],
        },
        room: mockRoom,
      });

      renderApp('/');

      await waitFor(() => {
        expect(screen.getByText('Available Rooms')).toBeInTheDocument();
      });

      // Enter username
      const usernameInput = screen.getByLabelText('Your Username');
      fireEvent.change(usernameInput, { target: { value: 'testuser' } });

      // Join existing room
      const joinButton = screen.getByText('Join');
      fireEvent.click(joinButton);

      await waitFor(() => {
        expect(gameApi.roomApi.joinRoom).toHaveBeenCalledWith('existing-room', {
          roomId: 'existing-room',
          playerUsername: 'testuser',
        });
      });
    });
  });

  describe('Game Start and Question Flow', () => {
    it('should complete game start and question answering flow', async () => {
      const mockRoom = {
        id: 'test-room',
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
        status: 'waiting' as const,
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now() - 1000,
      };

      // Initial game status - waiting
      vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValueOnce({
        status: 'success',
        gameState: {
          roomId: 'test-room',
          currentQuestion: 0,
          questionStartTime: 0,
          timeRemaining: 0,
          playersAnswered: [],
          leaderboard: [],
        },
        room: mockRoom,
      });

      // Mock start game
      vi.mocked(gameApi.gameApi.startGame).mockResolvedValue({
        status: 'success',
        gameState: {
          roomId: 'test-room',
          currentQuestion: 1,
          questionStartTime: Date.now(),
          timeRemaining: 30,
          playersAnswered: [],
          leaderboard: [],
        },
      });

      // Mock playing state after game starts
      const playingRoom = { ...mockRoom, status: 'playing' as const };
      vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
        status: 'success',
        gameState: {
          roomId: 'test-room',
          currentQuestion: 1,
          questionStartTime: Date.now(),
          timeRemaining: 30,
          playersAnswered: [],
          leaderboard: [],
        },
        room: playingRoom,
      });

      // Mock current question
      vi.mocked(gameApi.gameApi.getCurrentQuestion).mockResolvedValue({
        status: 'success',
        question: {
          id: 'q1',
          text: 'What is the capital of France?',
          options: ['London', 'Berlin', 'Paris', 'Madrid'],
          correctAnswer: 2,
          category: 'Geography',
          difficulty: 'easy',
        },
        timeRemaining: 30,
      });

      // Mock answer submission
      vi.mocked(gameApi.gameApi.submitAnswer).mockResolvedValue({
        status: 'success',
        isCorrect: true,
        correctAnswer: 2,
        playerScore: 100,
        leaderboard: [
          { username: 'testuser', score: 100, position: 1 },
          { username: 'player1', score: 0, position: 2 },
        ],
      });

      renderApp('/game?roomId=test-room&username=testuser');

      // Wait for game room to load
      await waitFor(() => {
        expect(screen.getByText('Waiting for Game to Start')).toBeInTheDocument();
        expect(screen.getByText('Ready to start! Click the button below to begin the game.')).toBeInTheDocument();
      });

      // Start the game
      const startButton = screen.getByText('Start Game');
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(gameApi.gameApi.startGame).toHaveBeenCalledWith('test-room');
      });

      // Simulate game state update to playing
      await act(async () => {
        // Update mocks to return playing state
        vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
          status: 'success',
          gameState: {
            roomId: 'test-room',
            currentQuestion: 1,
            questionStartTime: Date.now(),
            timeRemaining: 25,
            playersAnswered: [],
            leaderboard: [],
          },
          room: playingRoom,
        });
      });

      // Wait for question to appear
      await waitFor(() => {
        expect(screen.getByText('What is the capital of France?')).toBeInTheDocument();
        expect(screen.getByText('Paris')).toBeInTheDocument();
      });

      // Select answer
      const parisOption = screen.getByText('Paris').closest('button');
      fireEvent.click(parisOption!);

      // Submit answer
      await waitFor(() => {
        const submitButton = screen.getByText('Submit Answer');
        expect(submitButton).not.toBeDisabled();
        fireEvent.click(submitButton);
      });

      await waitFor(() => {
        expect(gameApi.gameApi.submitAnswer).toHaveBeenCalledWith('test-room', {
          roomId: 'test-room',
          playerUsername: 'testuser',
          questionId: 'q1',
          selectedOption: 2,
          submittedAt: expect.any(Number),
        });
      });
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle room creation errors gracefully', async () => {
      vi.mocked(gameApi.roomApi.createRoom).mockRejectedValue(
        new gameApi.ApiError('Room creation failed', 'CREATION_ERROR', 500)
      );

      renderApp('/');

      await waitFor(() => {
        expect(screen.getByText('🎯 Trivia Showdown')).toBeInTheDocument();
      });

      const usernameInput = screen.getByLabelText('Your Username');
      fireEvent.change(usernameInput, { target: { value: 'testuser' } });

      const createButton = screen.getByText('Create New Room');
      fireEvent.click(createButton);

      await waitFor(() => {
        expect(screen.getByText('Room creation failed')).toBeInTheDocument();
      });
    });

    it('should handle game initialization errors', async () => {
      vi.mocked(gameApi.gameApi.getGameStatus).mockRejectedValue(
        new gameApi.ApiError('Room not found', 'ROOM_NOT_FOUND', 404)
      );

      renderApp('/game?roomId=nonexistent&username=testuser');

      await waitFor(() => {
        expect(screen.getByText('Room not found')).toBeInTheDocument();
      });
    });

    it('should handle answer submission errors', async () => {
      const mockRoom = {
        id: 'test-room',
        players: [
          {
            username: 'testuser',
            score: 0,
            answers: [],
            joinedAt: Date.now(),
            isConnected: true,
          },
        ],
        status: 'playing' as const,
        currentQuestion: 1,
        questions: [],
        createdAt: Date.now(),
      };

      vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
        status: 'success',
        gameState: {
          roomId: 'test-room',
          currentQuestion: 1,
          questionStartTime: Date.now(),
          timeRemaining: 25,
          playersAnswered: [],
          leaderboard: [],
        },
        room: mockRoom,
      });

      vi.mocked(gameApi.gameApi.getCurrentQuestion).mockResolvedValue({
        status: 'success',
        question: {
          id: 'q1',
          text: 'Test question?',
          options: ['A', 'B', 'C', 'D'],
          correctAnswer: 0,
          category: 'Test',
          difficulty: 'easy',
        },
        timeRemaining: 25,
      });

      vi.mocked(gameApi.gameApi.submitAnswer).mockRejectedValue(
        new gameApi.ApiError('Already answered', 'ALREADY_ANSWERED', 409)
      );

      renderApp('/game?roomId=test-room&username=testuser');

      await waitFor(() => {
        expect(screen.getByText('Test question?')).toBeInTheDocument();
      });

      // Select and submit answer
      const optionA = screen.getByText('A').closest('button');
      fireEvent.click(optionA!);

      const submitButton = screen.getByText('Submit Answer');
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Already answered')).toBeInTheDocument();
      });
    });

    it('should handle navigation without required parameters', async () => {
      renderApp('/game'); // Missing roomId and username

      // Should redirect to lobby
      await waitFor(() => {
        expect(screen.getByText('🎯 Trivia Showdown')).toBeInTheDocument();
        expect(screen.getByText('Join a room and test your knowledge!')).toBeInTheDocument();
      });
    });
  });

  describe('Concurrent Player Interactions', () => {
    it('should handle multiple players in the same room', async () => {
      const mockRoom = {
        id: 'multi-room',
        players: [
          {
            username: 'player1',
            score: 100,
            answers: [
              {
                questionId: 'q1',
                selectedOption: 2,
                submittedAt: Date.now() - 5000,
                isCorrect: true,
                timeToAnswer: 3000,
              },
            ],
            joinedAt: Date.now() - 10000,
            isConnected: true,
          },
          {
            username: 'player2',
            score: 0,
            answers: [],
            joinedAt: Date.now() - 8000,
            isConnected: true,
          },
          {
            username: 'testuser',
            score: 50,
            answers: [
              {
                questionId: 'q1',
                selectedOption: 1,
                submittedAt: Date.now() - 4000,
                isCorrect: false,
                timeToAnswer: 4000,
              },
            ],
            joinedAt: Date.now() - 6000,
            isConnected: true,
          },
        ],
        status: 'playing' as const,
        currentQuestion: 2,
        questions: [],
        createdAt: Date.now() - 10000,
        startedAt: Date.now() - 5000,
      };

      vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
        status: 'success',
        gameState: {
          roomId: 'multi-room',
          currentQuestion: 2,
          questionStartTime: Date.now() - 1000,
          timeRemaining: 29,
          playersAnswered: ['player1'],
          leaderboard: [
            { username: 'player1', score: 100, position: 1 },
            { username: 'testuser', score: 50, position: 2 },
            { username: 'player2', score: 0, position: 3 },
          ],
        },
        room: mockRoom,
      });

      vi.mocked(gameApi.gameApi.getCurrentQuestion).mockResolvedValue({
        status: 'success',
        question: {
          id: 'q2',
          text: 'Current question?',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswer: 1,
          category: 'Test',
          difficulty: 'medium',
        },
        timeRemaining: 29,
      });

      renderApp('/game?roomId=multi-room&username=testuser');

      await waitFor(() => {
        expect(screen.getByText('Current question?')).toBeInTheDocument();
        expect(screen.getByText('Question 2 of 5')).toBeInTheDocument();
      });

      // Verify leaderboard shows all players
      await waitFor(() => {
        expect(screen.getByText('player1')).toBeInTheDocument();
        expect(screen.getByText('testuser')).toBeInTheDocument();
        expect(screen.getByText('player2')).toBeInTheDocument();
      });

      // Verify current player can still answer
      const optionB = screen.getByText('Option B').closest('button');
      expect(optionB).not.toBeDisabled();
    });
  });
});