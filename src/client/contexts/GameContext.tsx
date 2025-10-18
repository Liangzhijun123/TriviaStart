import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { GameState, GameRoom, Question } from '../../shared/types/api';
import { PollingManager, gameApi, ApiError } from '../api/gameApi';
import { useNotifications } from '../components/Notifications';
import { useConnectionManager } from '../hooks/useConnectionManager';

// Game Context State
type GameContextState = {
  // Core game data
  gameState: GameState | null;
  room: GameRoom | null;
  currentQuestion: Question | null;
  
  // UI state
  phase: 'loading' | 'waiting' | 'playing' | 'finished';
  error: string | null;
  isLoading: boolean;
  
  // Player state
  currentPlayer: string | null;
  selectedAnswer: number | null;
  hasSubmitted: boolean;
  showResults: boolean;
  correctAnswer: number | null;
  
  // Connection state
  isConnected: boolean;
  pollingManager: PollingManager | null;
};

// Game Actions
type GameAction = 
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_GAME_STATE'; payload: GameState }
  | { type: 'SET_ROOM'; payload: GameRoom }
  | { type: 'SET_CURRENT_QUESTION'; payload: Question | null }
  | { type: 'SET_PHASE'; payload: GameContextState['phase'] }
  | { type: 'SET_CURRENT_PLAYER'; payload: string }
  | { type: 'SET_SELECTED_ANSWER'; payload: number | null }
  | { type: 'SET_HAS_SUBMITTED'; payload: boolean }
  | { type: 'SET_SHOW_RESULTS'; payload: boolean }
  | { type: 'SET_CORRECT_ANSWER'; payload: number | null }
  | { type: 'SET_CONNECTION_STATUS'; payload: boolean }
  | { type: 'SET_POLLING_MANAGER'; payload: PollingManager | null }
  | { type: 'RESET_QUESTION_STATE' }
  | { type: 'RESET_GAME_STATE' };

// Initial state
const initialState: GameContextState = {
  gameState: null,
  room: null,
  currentQuestion: null,
  phase: 'loading',
  error: null,
  isLoading: false,
  currentPlayer: null,
  selectedAnswer: null,
  hasSubmitted: false,
  showResults: false,
  correctAnswer: null,
  isConnected: false,
  pollingManager: null,
};

// Reducer
function gameReducer(state: GameContextState, action: GameAction): GameContextState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_GAME_STATE':
      return { ...state, gameState: action.payload };
    
    case 'SET_ROOM':
      return { 
        ...state, 
        room: action.payload,
        phase: action.payload.status as GameContextState['phase']
      };
    
    case 'SET_CURRENT_QUESTION':
      return { ...state, currentQuestion: action.payload };
    
    case 'SET_PHASE':
      return { ...state, phase: action.payload };
    
    case 'SET_CURRENT_PLAYER':
      return { ...state, currentPlayer: action.payload };
    
    case 'SET_SELECTED_ANSWER':
      return { ...state, selectedAnswer: action.payload };
    
    case 'SET_HAS_SUBMITTED':
      return { ...state, hasSubmitted: action.payload };
    
    case 'SET_SHOW_RESULTS':
      return { ...state, showResults: action.payload };
    
    case 'SET_CORRECT_ANSWER':
      return { ...state, correctAnswer: action.payload };
    
    case 'SET_CONNECTION_STATUS':
      return { ...state, isConnected: action.payload };
    
    case 'SET_POLLING_MANAGER':
      return { ...state, pollingManager: action.payload };
    
    case 'RESET_QUESTION_STATE':
      return {
        ...state,
        selectedAnswer: null,
        hasSubmitted: false,
        showResults: false,
        correctAnswer: null,
      };
    
    case 'RESET_GAME_STATE':
      return {
        ...initialState,
        currentPlayer: state.currentPlayer, // Preserve current player
      };
    
    default:
      return state;
  }
}

// Game Context Actions
type GameContextActions = {
  // Core actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setGameState: (gameState: GameState) => void;
  setRoom: (room: GameRoom) => void;
  setCurrentQuestion: (question: Question | null) => void;
  setPhase: (phase: GameContextState['phase']) => void;
  setCurrentPlayer: (player: string) => void;
  
  // Answer actions
  selectAnswer: (answer: number | null) => void;
  setHasSubmitted: (submitted: boolean) => void;
  setShowResults: (show: boolean) => void;
  setCorrectAnswer: (answer: number | null) => void;
  resetQuestionState: () => void;
  
  // Connection actions
  setConnectionStatus: (connected: boolean) => void;
  
  // Game flow actions
  initializeGame: (roomId: string, username: string) => Promise<void>;
  startPolling: (roomId: string, username: string) => void;
  stopPolling: () => void;
  submitAnswer: (roomId: string, questionId: string, selectedOption: number) => Promise<void>;
  startGame: (roomId: string) => Promise<void>;
  resetGame: () => void;
};

// Context type
type GameContextType = GameContextState & GameContextActions;

// Create context
const GameContext = createContext<GameContextType | null>(null);

// Provider component
type GameProviderProps = {
  children: ReactNode;
};

export function GameProvider({ children }: GameProviderProps) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const notifications = useNotifications();
  const connectionManager = useConnectionManager({
    maxRetries: 5,
    retryDelay: 2000,
    onConnectionChange: (connectionState) => {
      dispatch({ type: 'SET_CONNECTION_STATUS', payload: connectionState === 'connected' });
    },
    onError: (error) => {
      notifications.error('Connection Error', error.message);
    },
  });

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (state.pollingManager) {
        state.pollingManager.stop();
      }
    };
  }, [state.pollingManager]);

  // Actions
  const actions: GameContextActions = {
    setLoading: (loading: boolean) => {
      dispatch({ type: 'SET_LOADING', payload: loading });
    },

    setError: (error: string | null) => {
      dispatch({ type: 'SET_ERROR', payload: error });
    },

    setGameState: (gameState: GameState) => {
      dispatch({ type: 'SET_GAME_STATE', payload: gameState });
    },

    setRoom: (room: GameRoom) => {
      dispatch({ type: 'SET_ROOM', payload: room });
    },

    setCurrentQuestion: (question: Question | null) => {
      dispatch({ type: 'SET_CURRENT_QUESTION', payload: question });
    },

    setPhase: (phase: GameContextState['phase']) => {
      dispatch({ type: 'SET_PHASE', payload: phase });
    },

    setCurrentPlayer: (player: string) => {
      dispatch({ type: 'SET_CURRENT_PLAYER', payload: player });
    },

    selectAnswer: (answer: number | null) => {
      dispatch({ type: 'SET_SELECTED_ANSWER', payload: answer });
    },

    setHasSubmitted: (submitted: boolean) => {
      dispatch({ type: 'SET_HAS_SUBMITTED', payload: submitted });
    },

    setShowResults: (show: boolean) => {
      dispatch({ type: 'SET_SHOW_RESULTS', payload: show });
    },

    setCorrectAnswer: (answer: number | null) => {
      dispatch({ type: 'SET_CORRECT_ANSWER', payload: answer });
    },

    resetQuestionState: () => {
      dispatch({ type: 'RESET_QUESTION_STATE' });
    },

    setConnectionStatus: (connected: boolean) => {
      dispatch({ type: 'SET_CONNECTION_STATUS', payload: connected });
    },

    initializeGame: async (roomId: string, username: string) => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        dispatch({ type: 'SET_ERROR', payload: null });
        dispatch({ type: 'SET_CURRENT_PLAYER', payload: username });

        // Get initial game status
        const statusResponse = await gameApi.getGameStatus(roomId);
        dispatch({ type: 'SET_GAME_STATE', payload: statusResponse.gameState });
        dispatch({ type: 'SET_ROOM', payload: statusResponse.room });

        // If game is playing, get current question
        if (statusResponse.room.status === 'playing') {
          try {
            const questionResponse = await gameApi.getCurrentQuestion(roomId);
            dispatch({ type: 'SET_CURRENT_QUESTION', payload: questionResponse.question });
          } catch (err) {
            console.warn('Failed to get current question:', err);
            notifications.warning('Question Loading', 'Failed to load current question');
          }
        }

        connectionManager.setConnected();
        notifications.success('Connected', 'Successfully joined the game');
      } catch (error) {
        console.error('Failed to initialize game:', error);
        const errorMessage = error instanceof ApiError ? error.message : 'Failed to load game';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        connectionManager.setDisconnected(error instanceof ApiError ? error : undefined);
        notifications.error('Connection Failed', errorMessage);
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },

    startPolling: (roomId: string, username: string) => {
      // Stop existing polling
      if (state.pollingManager) {
        state.pollingManager.stop();
      }

      const pollingManager = new PollingManager(roomId, username);
      
      const handleGameUpdates = (pollResponse: any) => {
        if (pollResponse.gameState) {
          dispatch({ type: 'SET_GAME_STATE', payload: pollResponse.gameState });
        }
        
        if (pollResponse.room) {
          dispatch({ type: 'SET_ROOM', payload: pollResponse.room });
          
          // If game just started, load the first question
          if (pollResponse.room.status === 'playing' && state.phase !== 'playing') {
            loadCurrentQuestion(roomId);
          }
        }

        connectionManager.setConnected();
        dispatch({ type: 'SET_ERROR', payload: null });
      };

      const handlePollingError = (error: ApiError) => {
        console.warn('Polling error:', error);
        connectionManager.setDisconnected(error);
        
        // Start auto-retry for polling
        connectionManager.startAutoRetry(async () => {
          // Try to reconnect by reinitializing polling
          actions.startPolling(roomId, username);
        });
      };

      pollingManager.start(handleGameUpdates, handlePollingError);
      dispatch({ type: 'SET_POLLING_MANAGER', payload: pollingManager });
    },

    stopPolling: () => {
      if (state.pollingManager) {
        state.pollingManager.stop();
        dispatch({ type: 'SET_POLLING_MANAGER', payload: null });
      }
    },

    submitAnswer: async (roomId: string, questionId: string, selectedOption: number) => {
      if (!state.currentPlayer || state.hasSubmitted) return;

      try {
        dispatch({ type: 'SET_HAS_SUBMITTED', payload: true });
        dispatch({ type: 'SET_ERROR', payload: null });

        const response = await gameApi.submitAnswer(roomId, {
          roomId,
          playerUsername: state.currentPlayer,
          questionId,
          selectedOption,
          submittedAt: Date.now()
        });

        // Show results immediately for this player
        dispatch({ type: 'SET_CORRECT_ANSWER', payload: response.correctAnswer });
        dispatch({ type: 'SET_SHOW_RESULTS', payload: true });
        
        if (response.isCorrect) {
          notifications.success('Correct!', 'Great job! You got it right.');
        } else {
          notifications.info('Incorrect', 'Better luck with the next question!');
        }
      } catch (error) {
        console.error('Failed to submit answer:', error);
        const errorMessage = error instanceof ApiError ? error.message : 'Failed to submit answer';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        dispatch({ type: 'SET_HAS_SUBMITTED', payload: false });
        notifications.error('Submission Failed', errorMessage);
      }
    },

    startGame: async (roomId: string) => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });
        dispatch({ type: 'SET_ERROR', payload: null });
        
        await gameApi.startGame(roomId);
        notifications.success('Game Started!', 'Get ready for the first question.');
        // Polling will handle the state update
      } catch (error) {
        console.error('Failed to start game:', error);
        const errorMessage = error instanceof ApiError ? error.message : 'Failed to start game';
        dispatch({ type: 'SET_ERROR', payload: errorMessage });
        notifications.error('Start Game Failed', errorMessage);
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },

    resetGame: () => {
      if (state.pollingManager) {
        state.pollingManager.stop();
      }
      connectionManager.reset();
      dispatch({ type: 'RESET_GAME_STATE' });
    },
  };

  // Helper method to load current question
  const loadCurrentQuestion = async (roomId: string) => {
    try {
      const questionResponse = await gameApi.getCurrentQuestion(roomId);
      dispatch({ type: 'SET_CURRENT_QUESTION', payload: questionResponse.question });
      dispatch({ type: 'RESET_QUESTION_STATE' });
    } catch (error) {
      console.error('Failed to load question:', error);
    }
  };

  const contextValue: GameContextType = {
    ...state,
    ...actions,
  };

  return (
    <GameContext.Provider value={contextValue}>
      {children}
    </GameContext.Provider>
  );
}

// Hook to use game context
export function useGame(): GameContextType {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}

// Hook for room-specific operations
export function useRoom() {
  const game = useGame();
  
  return {
    room: game.room,
    players: game.room?.players || [],
    isWaiting: game.phase === 'waiting',
    isPlaying: game.phase === 'playing',
    isFinished: game.phase === 'finished',
    canStartGame: game.room && game.room.players.length >= 2,
  };
}

// Hook for question-specific operations
export function useQuestion() {
  const game = useGame();
  
  return {
    currentQuestion: game.currentQuestion,
    selectedAnswer: game.selectedAnswer,
    hasSubmitted: game.hasSubmitted,
    showResults: game.showResults,
    correctAnswer: game.correctAnswer,
    selectAnswer: game.selectAnswer,
    submitAnswer: (roomId: string) => {
      if (game.currentQuestion && game.selectedAnswer !== null) {
        return game.submitAnswer(roomId, game.currentQuestion.id, game.selectedAnswer);
      }
    },
    resetQuestionState: game.resetQuestionState,
  };
}

// Hook for leaderboard operations
export function useLeaderboard() {
  const game = useGame();
  
  return {
    leaderboard: game.gameState?.leaderboard || [],
    currentPlayerScore: game.gameState?.leaderboard.find(p => p.username === game.currentPlayer),
    winner: game.gameState?.leaderboard[0],
  };
}