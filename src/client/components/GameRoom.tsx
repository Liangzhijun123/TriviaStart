import { useEffect, useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { gameApi, PollingManager, ApiError } from "../api/gameApi";
import { GameState, Question, PlayerScore, GameRoom as GameRoomType } from "../../shared/types/api";
import LoadingScreen from "./LoadingScreen";
import PlayerList from "./PlayerList";
import Scoreboard from "./Scoreboard";
import Results from "./Results";

type GamePhase = 'waiting' | 'playing' | 'finished' | 'loading';

export default function GameRoom() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const roomId = searchParams.get('roomId');
  const username = searchParams.get('username');
  
  // Game state
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [room, setRoom] = useState<GameRoomType | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [phase, setPhase] = useState<GamePhase>('loading');
  
  // UI state
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [showResults, setShowResults] = useState(false);
  const [correctAnswer, setCorrectAnswer] = useState<number | null>(null);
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
    let timerInterval: number | null = null;

    const initializeGame = async () => {
      try {
        // Get initial game status
        const statusResponse = await gameApi.getGameStatus(roomId);
        setGameState(statusResponse.gameState);
        setRoom(statusResponse.room);
        setPhase(statusResponse.room.status);

        // If game is playing, get current question
        if (statusResponse.room.status === 'playing') {
          try {
            const questionResponse = await gameApi.getCurrentQuestion(roomId);
            setCurrentQuestion(questionResponse.question);
            setTimeRemaining(questionResponse.timeRemaining);
          } catch (err) {
            console.warn('Failed to get current question:', err);
          }
        }

        // Set up polling for real-time updates
        pollingManager = new PollingManager(roomId, username);
        
        const handleGameUpdates = (pollResponse: any) => {
          if (pollResponse.gameState) {
            setGameState(pollResponse.gameState);
            
            // Update timer
            if (pollResponse.gameState.timeRemaining !== undefined) {
              setTimeRemaining(pollResponse.gameState.timeRemaining);
            }
          }
          
          if (pollResponse.room) {
            setRoom(pollResponse.room);
            setPhase(pollResponse.room.status);
            
            // If game just started, load the first question
            if (pollResponse.room.status === 'playing' && phase !== 'playing') {
              loadCurrentQuestion();
            }
          }
        };

        const handlePollingError = (error: ApiError) => {
          console.warn('Polling error:', error);
          setError('Connection issues. Trying to reconnect...');
        };

        pollingManager.start(handleGameUpdates, handlePollingError);

        // Set up timer countdown
        timerInterval = window.setInterval(() => {
          setTimeRemaining(prev => {
            if (prev <= 1) {
              setShowResults(true);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);

        setError(null);
      } catch (err) {
        console.error('Failed to initialize game:', err);
        setError(err instanceof ApiError ? err.message : 'Failed to load game');
      }
    };

    const loadCurrentQuestion = async () => {
      try {
        const questionResponse = await gameApi.getCurrentQuestion(roomId);
        setCurrentQuestion(questionResponse.question);
        setTimeRemaining(questionResponse.timeRemaining);
        setSelectedAnswer(null);
        setHasSubmitted(false);
        setShowResults(false);
        setCorrectAnswer(null);
      } catch (err) {
        console.error('Failed to load question:', err);
      }
    };

    initializeGame();

    return () => {
      if (pollingManager) {
        pollingManager.stop();
      }
      if (timerInterval) {
        clearInterval(timerInterval);
      }
    };
  }, [roomId, username, phase, navigate]);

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

  const handleAnswerSelect = (optionIndex: number) => {
    if (hasSubmitted || showResults) return;
    setSelectedAnswer(optionIndex);
  };

  const handleSubmitAnswer = async () => {
    if (!roomId || !username || !currentQuestion || selectedAnswer === null || hasSubmitted) return;

    setHasSubmitted(true);
    setError(null);

    try {
      const response = await gameApi.submitAnswer(roomId, {
        roomId,
        playerUsername: username,
        questionId: currentQuestion.id,
        selectedOption: selectedAnswer,
        submittedAt: Date.now()
      });

      // Show results immediately for this player
      setCorrectAnswer(response.correctAnswer);
      setShowResults(true);
    } catch (err) {
      console.error('Failed to submit answer:', err);
      setError(err instanceof ApiError ? err.message : 'Failed to submit answer');
      setHasSubmitted(false);
    }
  };

  const handleReturnToLobby = () => {
    navigate('/');
  };

  const handlePlayAgain = () => {
    // Reset game state and return to waiting phase
    setPhase('waiting');
    setCurrentQuestion(null);
    setSelectedAnswer(null);
    setHasSubmitted(false);
    setShowResults(false);
    setCorrectAnswer(null);
    setTimeRemaining(30);
  };

  const getAnswerButtonClass = (optionIndex: number) => {
    const baseClass = "w-full p-4 sm:p-4 text-left border-2 rounded-lg transition-all duration-200 font-medium touch-button flex items-start";
    
    if (showResults) {
      if (optionIndex === correctAnswer) {
        return `${baseClass} bg-green-100 border-green-500 text-green-800`;
      } else if (optionIndex === selectedAnswer && optionIndex !== correctAnswer) {
        return `${baseClass} bg-red-100 border-red-500 text-red-800`;
      } else {
        return `${baseClass} bg-gray-100 border-gray-300 text-gray-600`;
      }
    }
    
    if (selectedAnswer === optionIndex) {
      return `${baseClass} bg-blue-100 border-blue-500 text-blue-800 ring-2 ring-blue-200`;
    }
    
    return `${baseClass} bg-white border-gray-300 text-gray-800 hover:bg-gray-50 hover:border-gray-400 active:bg-gray-100`;
  };

  if (!roomId || !username) {
    return null; // Will redirect
  }

  if (phase === 'loading') {
    return <LoadingScreen message="Loading game..." showTips={true} />;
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-2 sm:p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 mb-3 sm:mb-4 animate-fade-in" role="banner">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">🎯 Trivia Showdown</h1>
              <p className="text-gray-600 text-xs sm:text-sm truncate" aria-label={`Room ${roomId?.slice(-6)}, Player ${username}`}>
                Room: {roomId?.slice(-6)} | Player: {username}
              </p>
            </div>
            <button
              onClick={handleReturnToLobby}
              className="px-3 py-2 sm:px-4 text-gray-600 hover:text-gray-800 transition-colors text-sm touch-button self-start sm:self-auto focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 rounded"
              aria-label="Leave room and return to lobby"
            >
              ← Leave Room
            </button>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
          {/* Main Game Area */}
          <div className="lg:col-span-2">
            {phase === 'waiting' ? (
              <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 text-center animate-fade-in" role="main">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">Waiting for Game to Start</h2>
                <div className="text-4xl mb-4 animate-pulse-glow" aria-hidden="true">⏳</div>
                <p className="text-gray-600 mb-6 text-sm sm:text-base px-2" aria-live="polite">
                  {room && room.players.length >= 2 
                    ? "Ready to start! Click the button below to begin the game."
                    : "Waiting for more players to join. Need at least 2 players to start."}
                </p>
                
                {room && room.players.length >= 2 && (
                  <button
                    onClick={handleStartGame}
                    disabled={isStartingGame}
                    className="w-full sm:w-auto px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors touch-button font-medium focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                    aria-describedby="start-game-help"
                  >
                    {isStartingGame ? 'Starting...' : 'Start Game'}
                  </button>
                )}
                <div id="start-game-help" className="sr-only">
                  Start the trivia game with all current players in the room.
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 animate-fade-in" role="main">
                {/* Question Header */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-2">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-base sm:text-lg font-semibold text-gray-800" aria-live="polite">
                        Question {gameState?.currentQuestion || 1} of 5
                      </span>
                      {/* Progress dots */}
                      <div className="flex gap-1" role="progressbar" aria-valuenow={gameState?.currentQuestion || 1} aria-valuemin={1} aria-valuemax={5} aria-label="Question progress">
                        {Array.from({ length: 5 }, (_, i) => (
                          <div
                            key={i}
                            className={`w-2 h-2 rounded-full transition-colors ${
                              i < (gameState?.currentQuestion || 1) ? 'bg-blue-600' : 'bg-gray-300'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>
                    {currentQuestion && (
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs sm:text-sm font-medium self-start" aria-label={`Category: ${currentQuestion.category}`}>
                        {currentQuestion.category}
                      </span>
                    )}
                  </div>
                  <div 
                    className={`text-xl sm:text-2xl font-bold self-start sm:self-auto transition-colors ${
                      timeRemaining <= 10 ? 'text-red-600 animate-pulse' : 
                      timeRemaining <= 20 ? 'text-yellow-600' : 'text-blue-600'
                    }`}
                    aria-live="polite"
                    aria-label={`${timeRemaining} seconds remaining`}
                  >
                    {timeRemaining}s
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-3 sm:h-2 mb-4 sm:mb-6" role="progressbar" aria-valuenow={timeRemaining} aria-valuemin={0} aria-valuemax={30} aria-label="Time remaining">
                  <div 
                    className={`h-3 sm:h-2 rounded-full transition-all duration-1000 ${
                      timeRemaining <= 10 ? 'bg-red-500' : 'bg-blue-500'
                    }`}
                    style={{ width: `${(timeRemaining / 30) * 100}%` }}
                  ></div>
                </div>

                {/* Question */}
                {currentQuestion ? (
                  <>
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4 sm:mb-6 leading-relaxed" id="current-question">
                      {currentQuestion.text}
                    </h2>

                    {/* Answer Options */}
                    <fieldset className="space-y-3 mb-4 sm:mb-6" aria-labelledby="current-question">
                      <legend className="sr-only">Select your answer</legend>
                      {currentQuestion.options.map((option, index) => (
                        <button
                          key={index}
                          onClick={() => handleAnswerSelect(index)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleAnswerSelect(index);
                            }
                            // Arrow key navigation
                            if (e.key === 'ArrowDown' && index < currentQuestion.options.length - 1) {
                              e.preventDefault();
                              const nextButton = e.currentTarget.parentElement?.children[index + 1] as HTMLButtonElement;
                              nextButton?.focus();
                            }
                            if (e.key === 'ArrowUp' && index > 0) {
                              e.preventDefault();
                              const prevButton = e.currentTarget.parentElement?.children[index - 1] as HTMLButtonElement;
                              prevButton?.focus();
                            }
                          }}
                          disabled={hasSubmitted || showResults}
                          className={getAnswerButtonClass(index)}
                          aria-pressed={selectedAnswer === index}
                          aria-describedby={showResults ? `answer-${index}-result` : undefined}
                        >
                          <span className="font-semibold mr-2 sm:mr-3 text-sm sm:text-base" aria-hidden="true">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <span className="text-sm sm:text-base text-left">{option}</span>
                          {showResults && (
                            <span id={`answer-${index}-result`} className="sr-only">
                              {index === correctAnswer ? 'Correct answer' : 
                               index === selectedAnswer && index !== correctAnswer ? 'Your incorrect answer' : 
                               'Not selected'}
                            </span>
                          )}
                        </button>
                      ))}
                    </fieldset>

                    {/* Submit Button */}
                    {!hasSubmitted && !showResults && (
                      <button
                        onClick={handleSubmitAnswer}
                        disabled={selectedAnswer === null}
                        className="w-full py-4 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-semibold touch-button focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        aria-describedby="submit-help"
                      >
                        {selectedAnswer !== null ? 'Submit Answer' : 'Select an answer first'}
                      </button>
                    )}
                    <div id="submit-help" className="sr-only">
                      Submit your selected answer for the current question.
                    </div>

                    {/* Results */}
                    {showResults && (
                      <div className="text-center animate-fade-in" role="status" aria-live="polite">
                        <div className={`text-base sm:text-lg font-semibold mb-2 ${
                          selectedAnswer === correctAnswer ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {selectedAnswer === correctAnswer ? '✅ Correct!' : '❌ Incorrect'}
                        </div>
                        <p className="text-gray-600 text-sm sm:text-base">
                          The correct answer was: <strong>{currentQuestion.options[correctAnswer || 0]}</strong>
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-sm sm:text-base">Loading question...</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-3 sm:space-y-4">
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
      </div>
    </div>
  );
}
