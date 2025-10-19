import { useState, useEffect } from 'react';
import { Player, Question } from '../../shared/types/api';
import EnhancedPlayerAvatar from './EnhancedPlayerAvatar';
import EnhancedDice from './EnhancedDice';
import { useTheme } from '../contexts/ThemeContext';

type CSSGameBoardProps = {
  players: Player[];
  currentPlayer: string;
  isMyTurn: boolean;
  onRollDice: () => void;
  onAnswerQuestion: (answer: number) => void;
  currentQuestion?: Question | null;
  showQuestion: boolean;
  diceValue: number;
  isRolling: boolean;
  boardSize?: number;
};

const categories = [
  'Science', 'History', 'Sports', 'Entertainment', 
  'Geography', 'Art', 'Music', 'Literature'
];

const categoryIcons: { [key: string]: string } = {
  'Science': '🔬',
  'History': '📚',
  'Sports': '⚽',
  'Entertainment': '🎬',
  'Geography': '🌍',
  'Art': '🎨',
  'Music': '🎵',
  'Literature': '📖'
};

const playerColors = [
  'player-red', 'player-blue', 'player-green', 'player-yellow',
  'player-purple', 'player-orange', 'player-cyan', 'player-pink'
];

export default function CSSGameBoard({
  players,
  currentPlayer,
  isMyTurn,
  onRollDice,
  onAnswerQuestion,
  currentQuestion,
  showQuestion,
  diceValue,
  isRolling,
  boardSize = 30
}: CSSGameBoardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [playerPositions, setPlayerPositions] = useState<{ [key: string]: number }>({});
  const { isDark } = useTheme();

  // Initialize player positions
  useEffect(() => {
    const positions: { [key: string]: number } = {};
    players.forEach(player => {
      positions[player.username] = Math.min(player.position || 0, boardSize - 1);
    });
    setPlayerPositions(positions);
  }, [players, boardSize]);

  // Generate board tiles
  const generateBoardTiles = () => {
    const tiles = [];
    for (let i = 0; i < boardSize; i++) {
      const category = categories[i % categories.length] || 'Science';
      const playersOnTile = players.filter(p => playerPositions[p.username] === i);
      
      let tileClass = 'board-tile';
      if (i === 0) tileClass += ' tile-start';
      else if (i === boardSize - 1) tileClass += ' tile-finish';
      else tileClass += ` tile-${category.toLowerCase()}`;
      
      if (playersOnTile.some(p => p.username === currentPlayer)) {
        tileClass += ' tile-active';
      }
      
      tiles.push(
        <div key={i} className={tileClass}>
          <div className="tile-number">{i + 1}</div>
          <div className="tile-icon">
            {i === 0 ? '🏁' : i === boardSize - 1 ? '🏆' : (categoryIcons[category] || '❓')}
          </div>
          {playersOnTile.length > 0 && (
            <div className="player-pieces">
              {playersOnTile.slice(0, 4).map((player) => (
                <div
                  key={player.username}
                  className={`player-piece ${playerColors[players.findIndex(p => p.username === player.username) % playerColors.length]}`}
                  title={player.username}
                />
              ))}
            </div>
          )}
        </div>
      );
    }
    return tiles;
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer !== null) {
      onAnswerQuestion(selectedAnswer);
      setSelectedAnswer(null);
    }
  };

  const getWinner = () => {
    return players.find(p => (playerPositions[p.username] || 0) >= boardSize - 1);
  };

  const winner = getWinner();

  return (
    <div className={`min-h-screen p-4 relative overflow-hidden transition-colors duration-300 ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900' 
        : 'bg-gradient-to-br from-yellow-100 via-purple-100 to-blue-100'
    }`}>
      {/* Background decorative elements */}
      <div className={`absolute top-10 left-10 text-6xl animate-float transition-opacity duration-300 ${
        isDark ? 'opacity-30' : 'opacity-20'
      }`}>⭐</div>
      <div className={`absolute top-20 right-20 text-4xl animate-bounce transition-opacity duration-300 ${
        isDark ? 'opacity-30' : 'opacity-20'
      }`}>🎯</div>
      <div className={`absolute bottom-20 left-20 text-5xl animate-wiggle transition-opacity duration-300 ${
        isDark ? 'opacity-30' : 'opacity-20'
      }`}>🎲</div>
      <div className={`absolute bottom-10 right-10 text-3xl animate-sparkle transition-opacity duration-300 ${
        isDark ? 'opacity-30' : 'opacity-20'
      }`}>✨</div>
      
      <div className="max-w-5xl mx-auto relative z-10">
        {/* Game Header */}
        <div className={`rounded-2xl shadow-2xl p-6 mb-8 border-4 transition-colors duration-300 ${
          isDark 
            ? 'bg-gradient-to-r from-gray-800 via-purple-800 to-blue-800 border-purple-600' 
            : 'bg-gradient-to-r from-white via-purple-50 to-blue-50 border-purple-200'
        }`}>
          <div className="text-center">
            <h1 className="text-4xl sm:text-6xl font-bold bg-gradient-to-r from-yellow-400 via-orange-500 to-purple-600 bg-clip-text text-transparent drop-shadow-lg mb-2">
              🎲 Trivia Board Game 🎯
            </h1>
            <div className={`text-2xl font-bold mb-2 transition-colors duration-300 ${
              isDark ? 'text-white' : 'text-gray-800'
            }`}>
              {winner ? `🎉 ${winner.username} Wins!` : `🎯 Current Turn: ${currentPlayer}`}
            </div>
            <p className={`text-lg font-medium transition-colors duration-300 ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {winner ? '🏆 Game Complete!' : 'Roll the dice and answer questions to reach the finish!'}
            </p>
          </div>
        </div>

        {/* Main Game Board */}
        <div className="bg-gradient-to-br from-yellow-100 via-purple-100 to-blue-100 rounded-3xl p-8 shadow-2xl border-4 border-purple-300 relative overflow-hidden mb-8">
          <div className="grid grid-cols-6 gap-3 sm:gap-4">
            {generateBoardTiles()}
          </div>
        </div>

        {/* Game Controls */}
        {!winner && (
          <div className="flex justify-center mb-8">
            <div className="bg-gradient-to-br from-white via-yellow-50 to-purple-50 rounded-3xl shadow-2xl p-8 border-4 border-yellow-300">
              <EnhancedDice
                value={diceValue}
                isRolling={isRolling}
                onRoll={onRollDice}
                disabled={!isMyTurn || showQuestion || isRolling}
              />
            </div>
          </div>
        )}

        {/* Player Status */}
        <div className="bg-gradient-to-br from-white via-purple-50 to-blue-50 rounded-3xl shadow-2xl p-6 border-4 border-purple-200">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center justify-center space-x-3">
            <span className="text-3xl">🏆</span>
            <span className="bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">Player Positions</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {players.map((player, index) => (
              <div
                key={player.username}
                className={`
                  flex items-center space-x-4 p-4 rounded-2xl transition-all duration-300 transform hover:scale-[1.02]
                  border-3 shadow-lg relative overflow-hidden
                  ${player.username === currentPlayer 
                    ? 'bg-gradient-to-r from-yellow-100 via-orange-100 to-yellow-100 border-yellow-400 shadow-yellow-300/50 scale-[1.02]' 
                    : 'bg-gradient-to-r from-white to-purple-50 border-purple-200 hover:border-purple-300 hover:shadow-purple-200/30'
                  }
                `}
              >
                <EnhancedPlayerAvatar 
                  player={{
                    id: index.toString(),
                    username: player.username,
                    position: playerPositions[player.username] || 0,
                    score: player.score,
                    isCurrentTurn: player.username === currentPlayer
                  }} 
                  size="md" 
                  showScore={true}
                />
                <div className="flex-1">
                  <div className="font-bold text-gray-800 text-lg">
                    {player.username}
                    {player.username === currentPlayer && ' (You)'}
                  </div>
                  <div className="text-sm text-gray-600 font-medium">
                    🎯 Position: {(playerPositions[player.username] || 0) + 1}/{boardSize} | 🎮 Score: {player.score}
                  </div>
                </div>
                
                {/* Current turn glow */}
                {player.username === currentPlayer && (
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-yellow-200/20 via-orange-200/20 to-yellow-200/20 animate-pulse"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Question Modal */}
      {showQuestion && currentQuestion && (
        <div className="question-modal">
          <div className="question-card">
            <div className="question-header">
              <div className="question-icon">❓</div>
              <div className="question-category">{currentQuestion.category}</div>
            </div>

            <div className="question-text">{currentQuestion.text}</div>

            <div className="answer-options">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`answer-option ${selectedAnswer === index ? 'selected' : ''}`}
                >
                  <div className="option-letter">
                    {String.fromCharCode(65 + index)}
                  </div>
                  {option}
                </button>
              ))}
            </div>

            <button
              onClick={handleSubmitAnswer}
              disabled={selectedAnswer === null}
              className="submit-button"
            >
              {selectedAnswer !== null ? 'Submit Answer' : 'Select an answer first'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}