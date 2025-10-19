import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { gameApi, PollingManager, ApiError } from "../api/gameApi";
import { GameState, Question, GameRoom as GameRoomType } from "../../shared/types/api";
import LoadingScreen from "./LoadingScreen";
import CSSGameBoard from "./CSSGameBoard";
import CSSWaitingRoom from "./CSSWaitingRoom";
import PlayerList from "./PlayerList";
import Scoreboard from "./Scoreboard";
import Results from "./Results";
import ThemeToggle from "./ThemeToggle";
import { useTheme } from "../contexts/ThemeContext";

type GamePhase = 'waiting' | 'playing' | 'finished' | 'loading';

export default function BoardGameRoom() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  
  const roomId = searchParams.get('roomId');
  const username = searchParams.get('username');
  
  // Game state
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [room, setRoom] = useState<GameRoomType | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [phase, setPhase] = useState<GamePhase>('loading');
  
  // Board game specific state
  const [diceValue, setDiceValue] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [showQuestion, setShowQuestion] = useState(false);
  const [isMyTurn, setIsMyTurn] = useState(false);
  
  // UI state
  const [error, setError] = useState<string | null>(null);
  const [isStartingGame, setIsStartingGame] = useState(false);

  // Redirect if missing required params
  useEffect(() => {
    if (!roomId || !username) {
      navigate('/');
      return;
    }
  }, [roomId, username, navigate]);

  // Initialize game state and polling
  useEffect(() => {
    if (!roomId || !username) return;

    let pollingManager: PollingManager | null = null;

    const initializeGame = async () => {
      try {
        // Get initial game status
        const statusResponse = await gameApi.getGameStatus(roomId);
        setGameState(statusResponse.gameState);
        setRoom(statusResponse.room);
        setPhase(statusResponse.room.status);

        // Check if it's my turn
        if (statusResponse.gameState.currentTurn) {
          setIsMyTurn(statusResponse.gameState.currentTurn === username);
        }

        // Set up polling for real-time updates
        pollingManager = new PollingManager(roomId, username);
        
        const handleGameUpdates = (pollResponse: any) => {
          if (pollResponse.gameState) {
            setGameState(pollResponse.gameState);
            
            // Update board game specific state
            if (pollResponse.gameState.currentTurn) {
              setIsMyTurn(pollResponse.gameState.currentTurn === username);
            }
            if (pollResponse.gameState.diceValue) {
              setDiceValue(pollResponse.gameState.diceValue);
            }
            if (pollResponse.gameState.isRolling !== undefined) {
              setIsRolling(pollResponse.gameState.isRolling);
            }
            if (pollResponse.gameState.showQuestion !== undefined) {
              setShowQuestion(pollResponse.gameState.showQuestion);
            }
          }
          
          if (pollResponse.room) {
            setRoom(pollResponse.room);
            setPhase(pollResponse.room.status);
          }
        };

        const handlePollingError = (error: ApiError) => {
          console.warn('Polling error:', error);
          setError('Connection issues. Trying to reconnect...');
        };

        pollingManager.start(handleGameUpdates, handlePollingError);

        setError(null);
      } catch (err) {
        console.error('Failed to initialize game:', err);
        setError(err instanceof ApiError ? err.message : 'Failed to load game');
      }
    };

    initializeGame();

    return () => {
      if (pollingManager) {
        pollingManager.stop();
      }
    };
  }, [roomId, username, navigate]);

  const handleStartGame = async () => {
    if (!roomId) return;
    
    setIsStartingGame(true);
    setError(null);
    
    try {
      await gameApi.startGame(roomId);
      // Polling will handle the state update
    } catch (err) {
      console.error('Failed to start game:', err);
      setError(err instanceof ApiError ? err.message : 'Failed to start game');
    } finally {
      setIsStartingGame(false);
    }
  };

  const handleRollDice = async () => {
    if (!roomId || !username || !isMyTurn) return;

    setIsRolling(true);
    setError(null);

    try {
      const result = await gameApi.rollDice(roomId, username);
      setDiceValue(result.diceValue);
      
      // Show question after dice roll animation
      setTimeout(() => {
        setIsRolling(false);
        setShowQuestion(true);
        // Get a random question for the board game
        loadRandomQuestion();
      }, 1500);
    } catch (err) {
      console.error('Failed to roll dice:', err);
      setError(err instanceof ApiError ? err.message : 'Failed to roll dice');
      setIsRolling(false);
    }
  };

  const loadRandomQuestion = async () => {
    try {
      // For now, we'll use the existing question endpoint
      // In a real implementation, you'd have a separate endpoint for board game questions
      const questionResponse = await gameApi.getCurrentQuestion(roomId!);
      setCurrentQuestion(questionResponse.question);
    } catch (err) {
      console.error('Failed to load question:', err);
      // Generate a simple fallback question
      setCurrentQuestion({
        id: `q_${Date.now()}`,
        text: "What is 2 + 2?",
        options: ["3", "4", "5", "6"],
        correctAnswer: 1,
        category: "Math",
        difficulty: "easy"
      });
    }
  };

  const handleAnswerQuestion = async (selectedOption: number) => {
    if (!roomId || !username || !currentQuestion) return;

    setError(null);

    try {
      const response = await gameApi.submitBoardAnswer(roomId, {
        roomId,
        playerUsername: username,
        questionId: currentQuestion.id,
        selectedOption,
        submittedAt: Date.now()
      });

      // Hide question and update game state
      setShowQuestion(false);
      setCurrentQuestion(null);
      
      // Update local state based on response
      if (gameState) {
        const updatedGameState = {
          ...gameState,
          leaderboard: response.leaderboard
        };
        setGameState(updatedGameState);
      }

      // Update room with new player positions
      if (room) {
        const updatedRoom = { ...room };
        const player = updatedRoom.players.find(p => p.username === username);
        if (player && response.playerPosition !== undefined) {
          player.position = response.playerPosition;
          player.score = response.playerScore;
        }
        setRoom(updatedRoom);
      }

    } catch (err) {
      console.error('Failed to submit answer:', err);
      setError(err instanceof ApiError ? err.message : 'Failed to submit answer');
    }
  };

  const handleReturnToLobby = () => {
    navigate('/');
  };

  const handlePlayAgain = () => {
    // Reset game state and return to waiting phase
    setPhase('waiting');
    setCurrentQuestion(null);
    setShowQuestion(false);
    setDiceValue(1);
    setIsRolling(false);
  };

  if (!roomId || !username) {
    return null; // Will redirect
  }

  if (phase === 'loading') {
    return <LoadingScreen message="Loading board game..." showTips={true} />;
  }

  if (phase === 'finished') {
    return (
      <Results
        leaderboard={gameState?.leaderboard || []}
        players={room?.players || []}
        currentPlayer={username}
        onPlayAgain={handlePlayAgain}
        onReturnToLobby={handleReturnToLobby}
      />
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 p-2 sm:p-4 ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900' 
        : 'bg-gradient-to-br from-green-50 to-blue-50'
    }`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className={`rounded-lg shadow-md p-3 sm:p-4 mb-3 sm:mb-4 animate-fade-in transition-colors duration-300 ${
          isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`} role="banner">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
            <div className="min-w-0 flex-1">
              <h1 className={`text-xl sm:text-2xl font-bold truncate transition-colors duration-300 ${
                isDark ? 'text-white' : 'text-gray-800'
              }`}>
                🎲 Trivia Board Game
              </h1>
              <p className={`text-xs sm:text-sm truncate transition-colors duration-300 ${
                isDark ? 'text-gray-300' : 'text-gray-600'
              }`} aria-label={`Room ${roomId?.slice(-6)}, Player ${username}`}>
                Room: {roomId?.slice(-6)} | Player: {username}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle size="md" />
              <button
                onClick={handleReturnToLobby}
                className={`px-3 py-2 sm:px-4 transition-colors text-sm touch-button self-start sm:self-auto focus:outline-none focus:ring-2 focus:ring-offset-2 rounded ${
                  isDark 
                    ? 'text-gray-300 hover:text-white focus:ring-purple-500' 
                    : 'text-gray-600 hover:text-gray-800 focus:ring-gray-500'
                }`}
                aria-label="Leave room and return to lobby"
              >
                ← Leave Room
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div 
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-3 sm:mb-4 animate-fade-in"
            role="alert"
            aria-live="assertive"
          >
            {error}
          </div>
        )}

        {phase === 'waiting' ? (
          <CSSWaitingRoom
            players={room?.players || []}
            currentPlayer={username}
            onStartGame={handleStartGame}
            isStartingGame={isStartingGame}
          />
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
            {/* Main Game Board */}
            <CSSGameBoard
              players={room?.players || []}
              currentPlayer={gameState?.currentTurn || ''}
              isMyTurn={isMyTurn}
              onRollDice={handleRollDice}
              onAnswerQuestion={handleAnswerQuestion}
              currentQuestion={currentQuestion}
              showQuestion={showQuestion}
              diceValue={diceValue}
              isRolling={isRolling}
              boardSize={gameState?.boardSize || 30}
            />

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Player List */}
              {room && (
                <div className="animate-fade-in">
                  <PlayerList 
                    players={room.players} 
                    currentPlayer={username}
                    gameState={gameState}
                  />
                </div>
              )}

              {/* Scoreboard */}
              {gameState && gameState.leaderboard.length > 0 && (
                <div className="animate-fade-in">
                  <Scoreboard 
                    leaderboard={gameState.leaderboard} 
                    currentPlayer={username}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}