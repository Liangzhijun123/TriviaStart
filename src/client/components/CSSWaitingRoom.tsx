import { Player } from '../../shared/types/api';

type CSSWaitingRoomProps = {
  players: Player[];
  currentPlayer: string;
  onStartGame: () => void;
  isStartingGame: boolean;
};

const playerColors = [
  'player-red', 'player-blue', 'player-green', 'player-yellow',
  'player-purple', 'player-orange', 'player-cyan', 'player-pink'
];

export default function CSSWaitingRoom({ players, currentPlayer, onStartGame, isStartingGame }: CSSWaitingRoomProps) {
  const canStart = players.length >= 2;

  return (
    <div className="board-game-container">
      {/* Game Header */}
      <div className="game-header">
        <h1 className="game-title">🎲 Trivia Board Game 🎯</h1>
        <div className="game-subtitle">Waiting for Players...</div>
      </div>

      {/* Waiting Area */}
      <div className="game-board" style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ fontSize: '4rem', marginBottom: '20px' }}>⏳</div>
        
        <div style={{ 
          background: 'linear-gradient(145deg, #F5DEB3, #DEB887)',
          border: '4px solid #8B4513',
          borderRadius: '15px',
          padding: '30px',
          marginBottom: '30px',
          boxShadow: '0 8px 16px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{ 
            color: '#8B4513', 
            fontSize: '1.5rem', 
            fontWeight: 'bold', 
            marginBottom: '20px' 
          }}>
            {canStart 
              ? "Ready to start! Click the button below to begin the game."
              : "Waiting for more players to join. Need at least 2 players to start."}
          </h2>
          
          {canStart && (
            <button
              onClick={onStartGame}
              disabled={isStartingGame}
              className="roll-button"
              style={{ 
                fontSize: '1.2rem',
                padding: '15px 30px',
                background: isStartingGame 
                  ? 'linear-gradient(145deg, #888, #666)' 
                  : 'linear-gradient(145deg, #32CD32, #228B22)'
              }}
            >
              {isStartingGame ? 'Starting Game...' : '🎮 Start Trivia Board Game'}
            </button>
          )}
        </div>

        {/* Player List */}
        <div className="player-status">
          <div className="status-title">👥 Players in Room ({players.length}/8)</div>
          <div className="player-list">
            {players.map((player, index) => (
              <div
                key={player.username}
                className="player-item"
                style={{
                  background: player.username === currentPlayer 
                    ? 'linear-gradient(145deg, #87CEEB, #4682B4)' 
                    : 'linear-gradient(145deg, #F5DEB3, #DEB887)',
                  border: player.username === currentPlayer 
                    ? '3px solid #000080' 
                    : '2px solid #8B4513'
                }}
              >
                <div className={`player-piece ${playerColors[index % playerColors.length]}`} />
                <div>
                  <div style={{ fontWeight: 'bold', color: '#333' }}>
                    {player.username}
                    {player.username === currentPlayer && ' (You)'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#666' }}>
                    {player.isConnected ? '🟢 Online' : '🔴 Offline'}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Empty slots */}
            {Array.from({ length: Math.max(0, 8 - players.length) }, (_, i) => (
              <div
                key={`empty-${i}`}
                className="player-item"
                style={{
                  background: 'linear-gradient(145deg, #E0E0E0, #C0C0C0)',
                  border: '2px dashed #999',
                  opacity: 0.5
                }}
              >
                <div style={{ 
                  width: '16px', 
                  height: '16px', 
                  borderRadius: '50%', 
                  background: '#999',
                  border: '2px solid #FFF'
                }} />
                <div>
                  <div style={{ fontWeight: 'bold', color: '#666' }}>
                    Waiting for player...
                  </div>
                  <div style={{ fontSize: '12px', color: '#999' }}>
                    Empty slot
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Game Rules */}
        <div style={{
          background: 'linear-gradient(145deg, #4169E1, #6495ED)',
          border: '3px solid #000080',
          borderRadius: '15px',
          padding: '20px',
          marginTop: '30px',
          color: 'white',
          boxShadow: '0 8px 16px rgba(0,0,0,0.3)'
        }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '15px' }}>
            🎯 How to Play
          </h3>
          <div style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
            <p style={{ marginBottom: '10px' }}>
              🎲 <strong>Roll the dice</strong> to move forward on the board
            </p>
            <p style={{ marginBottom: '10px' }}>
              ❓ <strong>Answer trivia questions</strong> when you land on a space
            </p>
            <p style={{ marginBottom: '10px' }}>
              ✅ <strong>Correct answers</strong> earn points and let you move forward
            </p>
            <p style={{ marginBottom: '10px' }}>
              🏆 <strong>First player to reach the end</strong> wins the game!
            </p>
            <p style={{ marginTop: '15px', fontSize: '0.9rem', opacity: '0.9' }}>
              Categories: Science 🔬, History 📚, Sports ⚽, Entertainment 🎬, Geography 🌍, Art 🎨, Music 🎵, Literature 📖
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}