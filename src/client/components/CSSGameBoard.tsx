import { useState, useEffect } from 'react';
import { Player, Question } from '../../shared/types/api';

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
    <div className="board-game-container">
      {/* Game Header */}
      <div className="game-header">
        <h1 className="game-title">🎲 Trivia Board Game 🎯</h1>
        <div className="game-subtitle">
          {winner ? `🎉 ${winner.username} Wins!` : `Current Turn: ${currentPlayer}`}
        </div>
      </div>

      {/* Main Game Board */}
      <div className="game-board">
        <div className="board-path">
          {generateBoardTiles()}
        </div>
      </div>

      {/* Game Controls */}
      {!winner && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
          {/* Dice Section */}
          <div className="dice-container">
            <div className={`dice ${isRolling ? 'rolling' : ''}`}>
              {['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][diceValue - 1]}
            </div>
            {isMyTurn && !showQuestion && !isRolling && (
              <button onClick={onRollDice} className="roll-button">
                🎲 Roll Dice
              </button>
            )}
            {isRolling && <div style={{ color: '#FFD700', fontWeight: 'bold' }}>Rolling...</div>}
          </div>

          {/* Player Status */}
          <div className="player-status">
            <div className="status-title">🏆 Player Positions</div>
            <div className="player-list">
              {players.map((player, index) => (
                <div
                  key={player.username}
                  className={`player-item ${player.username === currentPlayer ? 'current-turn' : ''}`}
                >
                  <div className={`player-piece ${playerColors[index % playerColors.length]}`} />
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#333' }}>
                      {player.username}
                      {player.username === currentPlayer && ' (You)'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      Position: {(playerPositions[player.username] || 0) + 1}/{boardSize} | Score: {player.score}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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