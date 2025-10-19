import React, { useState, useEffect } from 'react';
import { Player, Question, GameState, GameRoom } from './types';
import { mockPlayers, mockQuestions } from './mockData';
import Lobby from './Lobby';
import Board from './Board';
import Dice from './Dice';
import QuestionCard from './QuestionCard';
import Dashboard from './Dashboard';
import Results from './Results';

type GamePhase = 'lobby' | 'playing' | 'question' | 'results';

const GameApp: React.FC = () => {
  // Game State
  const [gamePhase, setGamePhase] = useState<GamePhase>('lobby');
  const [players, setPlayers] = useState<Player[]>(mockPlayers);
  const [currentPlayer, setCurrentPlayer] = useState<Player>(mockPlayers[0]);
  const [gameState, setGameState] = useState<GameState>({
    currentPlayer: mockPlayers[0].id,
    diceValue: 1,
    isRolling: false,
    showQuestion: false,
    boardSize: 30,
  });
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [highlightedTile, setHighlightedTile] = useState<number | undefined>();

  // Game Statistics
  const [gameStats, setGameStats] = useState({
    totalQuestions: 0,
    averageScore: 0,
    gameTime: 0,
    startTime: Date.now(),
  });

  // Update current player when game state changes
  useEffect(() => {
    const player = players.find(p => p.id === gameState.currentPlayer);
    if (player) {
      setPlayers(prev => prev.map(p => ({ ...p, isCurrentTurn: p.id === player.id })));
    }
  }, [gameState.currentPlayer, players]);

  // Simulate real-time game state updates
  useEffect(() => {
    if (gamePhase === 'playing') {
      const interval = setInterval(() => {
        // Simulate other players' moves or game state changes
        // In a real app, this would be replaced with WebSocket or polling
        console.log('Checking for game state updates...');
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [gamePhase]);

  // Handle joining a room
  const handleJoinRoom = (roomId: string) => {
    console.log('Joining room:', roomId);
    // In a real app, this would make an API call
    setGamePhase('playing');
    setGameStats(prev => ({ ...prev, startTime: Date.now() }));
  };

  // Handle creating a room
  const handleCreateRoom = (roomName: string) => {
    console.log('Creating room:', roomName);
    // In a real app, this would make an API call
    setGamePhase('playing');
    setGameStats(prev => ({ ...prev, startTime: Date.now() }));
  };

  // Handle dice roll
  const handleDiceRoll = () => {
    if (gameState.isRolling) return;

    setGameState(prev => ({ ...prev, isRolling: true }));

    // Simulate dice roll animation
    setTimeout(() => {
      const diceValue = Math.floor(Math.random() * 6) + 1;
      const currentPlayerObj = players.find(p => p.id === gameState.currentPlayer);
      
      if (currentPlayerObj) {
        const newPosition = Math.min(currentPlayerObj.position + diceValue, gameState.boardSize - 1);
        
        // Update player position
        setPlayers(prev => prev.map(p => 
          p.id === gameState.currentPlayer 
            ? { ...p, position: newPosition }
            : p
        ));

        // Highlight the new tile
        setHighlightedTile(newPosition);

        // Show question after a brief delay
        setTimeout(() => {
          const question = mockQuestions[Math.floor(Math.random() * mockQuestions.length)];
          setCurrentQuestion(question);
          setGameState(prev => ({
            ...prev,
            diceValue,
            isRolling: false,
            showQuestion: true,
          }));
          setGamePhase('question');
        }, 1500);
      }
    }, 1000);
  };

  // Handle question answer
  const handleQuestionAnswer = (answerIndex: number) => {
    if (!currentQuestion) return;

    const isCorrect = answerIndex === currentQuestion.correctAnswer;
    const currentPlayerObj = players.find(p => p.id === gameState.currentPlayer);

    if (currentPlayerObj) {
      // Update score if correct
      if (isCorrect) {
        setPlayers(prev => prev.map(p => 
          p.id === gameState.currentPlayer 
            ? { ...p, score: p.score + 100 }
            : p
        ));
      }

      // Check for winner
      if (currentPlayerObj.position >= gameState.boardSize - 1) {
        const winner = players.find(p => p.id === gameState.currentPlayer)!;
        setGameState(prev => ({ ...prev, winner }));
        setGameStats(prev => ({
          ...prev,
          totalQuestions: prev.totalQuestions + 1,
          averageScore: players.reduce((sum, p) => sum + p.score, 0) / players.length,
          gameTime: Math.floor((Date.now() - prev.startTime) / 1000),
        }));
        setGamePhase('results');
        return;
      }

      // Move to next player
      const currentIndex = players.findIndex(p => p.id === gameState.currentPlayer);
      const nextIndex = (currentIndex + 1) % players.length;
      const nextPlayer = players[nextIndex];

      setGameState(prev => ({
        ...prev,
        currentPlayer: nextPlayer.id,
        showQuestion: false,
        diceValue: 1,
      }));

      setGameStats(prev => ({ ...prev, totalQuestions: prev.totalQuestions + 1 }));
      setCurrentQuestion(null);
      setHighlightedTile(undefined);
      setGamePhase('playing');
    }
  };

  // Handle play again
  const handlePlayAgain = () => {
    // Reset game state
    setPlayers(prev => prev.map(p => ({ ...p, position: 0, score: 0, isCurrentTurn: p.id === mockPlayers[0].id })));
    setGameState({
      currentPlayer: mockPlayers[0].id,
      diceValue: 1,
      isRolling: false,
      showQuestion: false,
      boardSize: 30,
    });
    setCurrentQuestion(null);
    setHighlightedTile(undefined);
    setGameStats({
      totalQuestions: 0,
      averageScore: 0,
      gameTime: 0,
      startTime: Date.now(),
    });
    setGamePhase('playing');
  };

  // Handle return to lobby
  const handleReturnToLobby = () => {
    setGamePhase('lobby');
  };

  // Render current phase
  const renderCurrentPhase = () => {
    switch (gamePhase) {
      case 'lobby':
        return (
          <Lobby
            onJoinRoom={handleJoinRoom}
            onCreateRoom={handleCreateRoom}
            currentPlayer={currentPlayer}
          />
        );

      case 'playing':
        return (
          <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-purple-100 to-blue-100 p-4 relative overflow-hidden">
            {/* Background decorative elements */}
            <div className="absolute top-10 left-10 text-6xl animate-float opacity-20">⭐</div>
            <div className="absolute top-20 right-20 text-4xl animate-bounce opacity-20">🎯</div>
            <div className="absolute bottom-20 left-20 text-5xl animate-wiggle opacity-20">🎲</div>
            <div className="absolute bottom-10 right-10 text-3xl animate-sparkle opacity-20">✨</div>
            
            <div className="max-w-7xl mx-auto relative z-10">
              <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                {/* Main Game Area */}
                <div className="xl:col-span-3 space-y-8">
                  {/* Board */}
                  <Board
                    players={players}
                    highlightedTile={highlightedTile}
                  />

                  {/* Dice Section */}
                  <div className="flex justify-center">
                    <div className="bg-gradient-to-br from-white via-yellow-50 to-purple-50 rounded-3xl shadow-2xl p-8 border-4 border-yellow-300">
                      <Dice
                        value={gameState.diceValue}
                        isRolling={gameState.isRolling}
                        onRoll={handleDiceRoll}
                        disabled={gameState.isRolling || players.find(p => p.id === gameState.currentPlayer)?.id !== currentPlayer.id}
                      />
                    </div>
                  </div>
                </div>

                {/* Dashboard */}
                <div className="xl:col-span-1">
                  <Dashboard
                    players={players}
                    currentRound={gameStats.totalQuestions + 1}
                    totalRounds={20}
                    gameStatus="playing"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'question':
        return (
          <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-purple-100 to-blue-100 p-4 relative overflow-hidden">
            {/* Background decorative elements */}
            <div className="absolute top-10 left-10 text-6xl animate-float opacity-20">⭐</div>
            <div className="absolute top-20 right-20 text-4xl animate-bounce opacity-20">🎯</div>
            <div className="absolute bottom-20 left-20 text-5xl animate-wiggle opacity-20">🎲</div>
            <div className="absolute bottom-10 right-10 text-3xl animate-sparkle opacity-20">✨</div>
            
            <div className="max-w-7xl mx-auto relative z-10">
              <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                {/* Main Game Area */}
                <div className="xl:col-span-3 space-y-8">
                  <Board
                    players={players}
                    highlightedTile={highlightedTile}
                  />
                </div>

                {/* Dashboard */}
                <div className="xl:col-span-1">
                  <Dashboard
                    players={players}
                    currentRound={gameStats.totalQuestions + 1}
                    totalRounds={20}
                    gameStatus="playing"
                  />
                </div>
              </div>
            </div>

            {/* Question Modal */}
            {currentQuestion && (
              <QuestionCard
                question={currentQuestion}
                onAnswer={handleQuestionAnswer}
                onClose={() => setGamePhase('playing')}
                isVisible={true}
              />
            )}
          </div>
        );

      case 'results':
        const winner = gameState.winner || players.reduce((prev, current) => 
          prev.score > current.score ? prev : current
        );
        
        return (
          <Results
            players={players}
            winner={winner}
            onPlayAgain={handlePlayAgain}
            onReturnToLobby={handleReturnToLobby}
            gameStats={gameStats}
          />
        );

      default:
        return <div>Loading...</div>;
    }
  };

  return (
    <div className="font-sans antialiased">
      {renderCurrentPhase()}
    </div>
  );
};

export default GameApp;