import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { GameProvider, useGame, useRoom, useQuestion, useLeaderboard } from '../../contexts/GameContext';
import { NavigationProvider, useNavigation } from '../../contexts/NavigationContext';
import { NotificationProvider, useNotifications } from '../../components/Notifications';
import * as gameApi from '../../api/gameApi';

// Mock the gameApi
vi.mock('../../api/gameApi', () => ({
  gameApi: {
    getGameStatus: vi.fn(),
    getCurrentQuestion: vi.fn(),
    startGame: vi.fn(),
    submitAnswer: vi.fn(),
    sendHeartbeat: vi.fn(),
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
}));

// Mock useConnectionManager
vi.mock('../../hooks/useConnectionManager', () => ({
  useConnectionManager: () => ({
    connectionState: 'connected',
    retryCount: 0,
    isReconnecting: false,
    setConnected: vi.fn(),
    setDisconnected: vi.fn(),
    retry: vi.fn(),
    reset: vi.fn(),
    startAutoRetry: vi.fn(),
    stopAutoRetry: vi.fn(),
  }),
}));

// Test wrapper component
const TestWrapper = ({ children }: { children: ReactNode }) => (
  <BrowserRouter>
    <NavigationProvider>
      <NotificationProvider>
        <GameProvider>
          {children}
        </GameProvider>
      </NotificationProvider>
    </NavigationProvider>
  </BrowserRouter>
);

describe('Context Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock window.history for navigation tests
    Object.defineProperty(window, 'history', {
      value: {
        pushState: vi.fn(),
        replaceState: vi.fn(),
        back: vi.fn(),
        forward: vi.fn(),
      },
      writable: true,
    });

    // Mock localStorage
    const localStorageMock = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('GameContext Integration', () => {
    it('should initialize game state correctly', async () => {
      const mockGameStatus = {
        status: 'success' as const,
        gameState: {
          roomId: 'test-room',
          currentQuestion: 1,
          questionStartTime: Date.now(),
          timeRemaining: 30,
          playersAnswered: [],
          leaderboard: [
            { username: 'testuser', score: 0, position: 1 },
          ],
        },
        room: {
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
          status: 'waiting' as const,
          currentQuestion: 0,
          questions: [],
          createdAt: Date.now(),
        },
      };

      vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue(mockGameStatus);

      const { result } = renderHook(() => useGame(), {
        wrapper: TestWrapper,
      });

      await act(async () => {
        await result.current.initializeGame('test-room', 'testuser');
      });

      await waitFor(() => {
        expect(result.current.gameState).toEqual(mockGameStatus.gameState);
        expect(result.current.room).toEqual(mockGameStatus.room);
        expect(result.current.currentPlayer).toBe('testuser');
        expect(result.current.phase).toBe('waiting');
      });
    });

    it('should handle game state updates through polling', async () => {
      const { result } = renderHook(() => useGame(), {
        wrapper: TestWrapper,
      });

      const mockPollResponse = {
        gameState: {
          roomId: 'test-room',
          currentQuestion: 2,
          questionStartTime: Date.now(),
          timeRemaining: 25,
          playersAnswered: ['player1'],
          leaderboard: [
            { username: 'player1', score: 100, position: 1 },
            { username: 'testuser', score: 0, position: 2 },
          ],
        },
        room: {
          id: 'test-room',
          players: [
            {
              username: 'player1',
              score: 100,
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
          status: 'playing' as const,
          currentQuestion: 2,
          questions: [],
          createdAt: Date.now() - 1000,
        },
      };

      act(() => {
        result.current.setGameState(mockPollResponse.gameState);
        result.current.setRoom(mockPollResponse.room);
      });

      expect(result.current.gameState).toEqual(mockPollResponse.gameState);
      expect(result.current.room).toEqual(mockPollResponse.room);
      expect(result.current.phase).toBe('playing');
    });

    it('should handle answer submission with feedback', async () => {
      const mockSubmitResponse = {
        status: 'success' as const,
        isCorrect: true,
        correctAnswer: 2,
        playerScore: 100,
        leaderboard: [
          { username: 'testuser', score: 100, position: 1 },
        ],
      };

      vi.mocked(gameApi.gameApi.submitAnswer).mockResolvedValue(mockSubmitResponse);

      const { result } = renderHook(() => useGame(), {
        wrapper: TestWrapper,
      });

      act(() => {
        result.current.setCurrentPlayer('testuser');
      });

      await act(async () => {
        await result.current.submitAnswer('test-room', 'q1', 2);
      });

      await waitFor(() => {
        expect(result.current.hasSubmitted).toBe(true);
        expect(result.current.showResults).toBe(true);
        expect(result.current.correctAnswer).toBe(2);
      });

      expect(gameApi.gameApi.submitAnswer).toHaveBeenCalledWith('test-room', {
        roomId: 'test-room',
        playerUsername: 'testuser',
        questionId: 'q1',
        selectedOption: 2,
        submittedAt: expect.any(Number),
      });
    });
  });

  describe('Room Hook Integration', () => {
    it('should provide room-specific state and actions', () => {
      const { result } = renderHook(() => {
        const game = useGame();
        const room = useRoom();
        
        // Set up mock room state
        act(() => {
          game.setRoom({
            id: 'test-room',
            players: [
              {
                username: 'player1',
                score: 0,
                answers: [],
                joinedAt: Date.now(),
                isConnected: true,
              },
              {
                username: 'player2',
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
          });
        });

        return room;
      }, {
        wrapper: TestWrapper,
      });

      expect(result.current.room).toBeDefined();
      expect(result.current.players).toHaveLength(2);
      expect(result.current.isWaiting).toBe(true);
      expect(result.current.isPlaying).toBe(false);
      expect(result.current.canStartGame).toBe(true); // 2 players >= minimum
    });
  });

  describe('Question Hook Integration', () => {
    it('should manage question state and interactions', () => {
      const { result } = renderHook(() => {
        const game = useGame();
        const question = useQuestion();

        // Set up mock question state
        act(() => {
          game.setCurrentQuestion({
            id: 'q1',
            text: 'Test question?',
            options: ['A', 'B', 'C', 'D'],
            correctAnswer: 1,
            category: 'Test',
            difficulty: 'easy',
          });
        });

        return question;
      }, {
        wrapper: TestWrapper,
      });

      expect(result.current.currentQuestion).toBeDefined();
      expect(result.current.currentQuestion?.text).toBe('Test question?');
      expect(result.current.selectedAnswer).toBeNull();
      expect(result.current.hasSubmitted).toBe(false);

      // Test answer selection
      act(() => {
        result.current.selectAnswer(1);
      });

      expect(result.current.selectedAnswer).toBe(1);
    });
  });

  describe('Leaderboard Hook Integration', () => {
    it('should provide leaderboard data and current player info', () => {
      const { result } = renderHook(() => {
        const game = useGame();
        const leaderboard = useLeaderboard();

        // Set up mock game state with leaderboard
        act(() => {
          game.setGameState({
            roomId: 'test-room',
            currentQuestion: 2,
            questionStartTime: Date.now(),
            timeRemaining: 20,
            playersAnswered: [],
            leaderboard: [
              { username: 'player1', score: 150, position: 1 },
              { username: 'testuser', score: 100, position: 2 },
              { username: 'player3', score: 50, position: 3 },
            ],
          });
          game.setCurrentPlayer('testuser');
        });

        return leaderboard;
      }, {
        wrapper: TestWrapper,
      });

      expect(result.current.leaderboard).toHaveLength(3);
      expect(result.current.winner?.username).toBe('player1');
      expect(result.current.currentPlayerScore?.username).toBe('testuser');
      expect(result.current.currentPlayerScore?.position).toBe(2);
    });
  });

  describe('Navigation Context Integration', () => {
    it('should handle navigation state and actions', () => {
      // Mock URL search params
      Object.defineProperty(window, 'location', {
        value: {
          pathname: '/game',
          search: '?roomId=test-room&username=testuser',
        },
        writable: true,
      });

      const { result } = renderHook(() => useNavigation(), {
        wrapper: ({ children }) => (
          <BrowserRouter>
            <NavigationProvider>
              {children}
            </NavigationProvider>
          </BrowserRouter>
        ),
      });

      expect(result.current.currentPath).toBe('/game');
      expect(result.current.roomId).toBe('test-room');
      expect(result.current.username).toBe('testuser');
    });

    it('should save and restore game state', () => {
      const { result } = renderHook(() => useNavigation(), {
        wrapper: ({ children }) => (
          <BrowserRouter>
            <NavigationProvider>
              {children}
            </NavigationProvider>
          </BrowserRouter>
        ),
      });

      // Save game state
      act(() => {
        result.current.saveGameState('test-room', 'testuser');
      });

      expect(localStorage.setItem).toHaveBeenCalledWith(
        'trivia-game-state',
        expect.stringContaining('test-room')
      );

      // Mock localStorage return for restore
      vi.mocked(localStorage.getItem).mockReturnValue(
        JSON.stringify({
          roomId: 'test-room',
          username: 'testuser',
          timestamp: Date.now(),
        })
      );

      const restored = result.current.restoreGameState();
      expect(restored).toEqual({
        roomId: 'test-room',
        username: 'testuser',
      });
    });
  });

  describe('Notification Integration', () => {
    it('should handle notifications in game context', async () => {
      const { result } = renderHook(() => {
        const notifications = useNotifications();
        const game = useGame();
        return { notifications, game };
      }, {
        wrapper: TestWrapper,
      });

      // Test success notification
      act(() => {
        result.current.notifications.success('Test Success', 'This is a test');
      });

      expect(result.current.notifications.notifications).toHaveLength(1);
      expect(result.current.notifications.notifications[0].type).toBe('success');
      expect(result.current.notifications.notifications[0].title).toBe('Test Success');

      // Test error notification
      act(() => {
        result.current.notifications.error('Test Error', 'This is an error');
      });

      expect(result.current.notifications.notifications).toHaveLength(2);
      expect(result.current.notifications.notifications[1].type).toBe('error');
      expect(result.current.notifications.notifications[1].persistent).toBe(true);
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle API errors gracefully across contexts', async () => {
      const mockError = new gameApi.ApiError('Connection failed', 'CONNECTION_ERROR', 500);
      vi.mocked(gameApi.gameApi.getGameStatus).mockRejectedValue(mockError);

      const { result } = renderHook(() => {
        const game = useGame();
        const notifications = useNotifications();
        return { game, notifications };
      }, {
        wrapper: TestWrapper,
      });

      await act(async () => {
        try {
          await result.current.game.initializeGame('test-room', 'testuser');
        } catch (error) {
          // Expected to fail
        }
      });

      await waitFor(() => {
        expect(result.current.game.error).toBe('Connection failed');
        expect(result.current.notifications.notifications.some(
          n => n.type === 'error' && n.title === 'Connection Failed'
        )).toBe(true);
      });
    });

    it('should handle validation errors in API calls', async () => {
      const { result } = renderHook(() => useGame(), {
        wrapper: TestWrapper,
      });

      // Test invalid username validation
      await act(async () => {
        try {
          await result.current.initializeGame('test-room', '');
        } catch (error) {
          expect(error).toBeInstanceOf(Error);
        }
      });

      // Test invalid answer submission
      act(() => {
        result.current.setCurrentPlayer('testuser');
      });

      await act(async () => {
        try {
          await result.current.submitAnswer('test-room', 'q1', 5); // Invalid option
        } catch (error) {
          expect(error).toBeInstanceOf(Error);
        }
      });
    });
  });
});