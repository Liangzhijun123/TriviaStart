import { useState, useEffect } from 'react';
import BoardTile from './BoardTile';
import Dice from './Dice';
import { Player, Question } from '../../shared/types/api';

type GameBoardProps = {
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

export default function GameBoard({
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
}: GameBoardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [playerPositions, setPlayerPositions] = useState<{ [key: string]: number }>({});

  // Initialize player positions
  useEffect(() => {
    const positions: { [key: string]: number } = {};
    players.forEach(player => {
      // Calculate position based on player score (each correct answer = 1 space forward)
      positions[player.username] = Math.min(player.score, boardSize - 1);
    });
    setPlayerPositions(positions);
  }, [players, boardSize]);

  // Generate board path (spiral or linear)
  const generateBoardPath = () => {
    const tiles = [];
    for (let i = 0; i < boardSize; i++) {
      const category = categories[i % categories.length];
      const playersOnTile = players.filter(p => playerPositions[p.username] === i).map(p => p.username);
      
      tiles.push(
        <BoardTile
          key={i}
          position={i}
          isStart={i === 0}
          isFinish={i === boardSize - 1}
          isActive={playersOnTile.includes(currentPlayer)}
          players={playersOnTile}
          category={category}
        />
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
    return players.find(p => playerPositions[p.username] >= boardSize - 1);
  };

  const winner = getWinner();

  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      {/* Game Status */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-center sm:text-left">
            <h2 className="text-xl font-bold text-gray-800">
              {winner ? `🎉 ${winner.username} Wins!` : `Current Turn: ${currentPlayer}`}
            </h2>
            <p className="text-gray-600">
              {winner ? 'Game Complete!' : isMyTurn ? "It's your turn!" : 'Waiting for other players...'}
            </p>
          </div>
          
          {/* Dice Section */}
          {!winner && (
            <div className="flex items-center gap-4">
              <Dice
                isRolling={isRolling}
                value={diceValue}
                disabled={!isMyTurn || showQuestion}
                size="lg"
              />
              {isMyTurn && !showQuestion && !isRolling && (
                <button
                  onClick={onRollDice}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                >
                  🎲 Roll Dice
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Game Board */}
      <div className="bg-gradient-to-br from-green-100 to-blue-100 rounded-2xl shadow-2xl p-6 mb-6">
        <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-3 justify-items-center">
          {generateBoardPath()}
        </div>
      </div>

      {/* Player Scores */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">🏆 Player Positions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {players.map((player, index) => (
            <div
              key={player.username}
              className={`p-3 rounded-lg border-2 transition-all ${
                player.username === currentPlayer
                  ? 'border-blue-400 bg-blue-50'
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full ${
                  ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 
                   'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-orange-500'][index % 8]
                }`} />
                <span className="font-medium text-sm truncate">{player.username}</span>
              </div>
              <div className="text-xs text-gray-600 mt-1">
                Position: {playerPositions[player.username] + 1}/{boardSize}
              </div>
              <div className="text-xs text-gray-600">
                Score: {player.score} points
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Question Modal */}
      {showQuestion && currentQuestion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Question Header */}
              <div className="text-center mb-6">
                <div className="text-4xl mb-2">❓</div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Trivia Question</h3>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  {currentQuestion.category}
                </span>
              </div>

              {/* Question Text */}
              <div className="mb-6">
                <p className="text-lg text-gray-800 text-center leading-relaxed">
                  {currentQuestion.text}
                </p>
              </div>

              {/* Answer Options */}
              <div className="space-y-3 mb-6">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    className={`w-full p-4 text-left rounded-xl border-2 transition-all duration-200 ${
                      selectedAnswer === index
                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                        : 'border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    <span className="font-semibold mr-3 text-blue-600">
                      {String.fromCharCode(65 + index)}.
                    </span>
                    {option}
                  </button>
                ))}
              </div>

              {/* Submit Button */}
              <div className="text-center">
                <button
                  onClick={handleSubmitAnswer}
                  disabled={selectedAnswer === null}
                  className="px-8 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {selectedAnswer !== null ? 'Submit Answer' : 'Select an answer first'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}