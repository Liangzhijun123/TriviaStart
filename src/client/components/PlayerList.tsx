import { Player, GameState } from "../../shared/types/api";

type PlayerListProps = {
  players: Player[];
  currentPlayer: string;
  gameState?: GameState | null;
};

export default function PlayerList({ players, currentPlayer, gameState }: PlayerListProps) {
  const getPlayerStatus = (player: Player) => {
    if (!gameState) return null;
    
    const hasAnswered = gameState.playersAnswered.includes(player.username);
    return hasAnswered;
  };

  const getConnectionStatusIcon = (player: Player) => {
    return player.isConnected ? '🟢' : '🔴';
  };

  const getAnswerStatusIcon = (player: Player) => {
    if (!gameState) return null;
    
    const hasAnswered = getPlayerStatus(player);
    if (hasAnswered === null) return null;
    
    return hasAnswered ? '✅' : '⏳';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-3 sm:p-4" role="region" aria-labelledby="players-heading">
      <h3 id="players-heading" className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
        👥 Players ({players.length})
      </h3>
      
      <div className="space-y-2" role="list" aria-label="Player list">
        {players.map((player) => (
          <div
            key={player.username}
            className={`flex items-center justify-between p-2 sm:p-3 rounded-lg border transition-colors ${
              player.username === currentPlayer
                ? 'bg-blue-50 border-blue-200'
                : 'bg-gray-50 border-gray-200'
            }`}
            role="listitem"
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span 
                className="text-xs sm:text-sm" 
                aria-label={player.isConnected ? 'Online' : 'Offline'}
                title={player.isConnected ? 'Online' : 'Offline'}
              >
                {getConnectionStatusIcon(player)}
              </span>
              <span 
                className={`font-medium truncate text-xs sm:text-sm ${
                  player.username === currentPlayer ? 'text-blue-800' : 'text-gray-800'
                }`}
                title={player.username}
              >
                {player.username}
                {player.username === currentPlayer && ' (You)'}
              </span>
            </div>
            
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Answer status during gameplay */}
              {gameState && (
                <span 
                  className="text-xs sm:text-sm"
                  aria-label={getPlayerStatus(player) ? 'Has answered' : 'Still thinking'}
                  title={getPlayerStatus(player) ? 'Has answered' : 'Still thinking'}
                >
                  {getAnswerStatusIcon(player)}
                </span>
              )}
              
              {/* Score */}
              <span 
                className="text-xs sm:text-sm font-semibold text-gray-600 bg-gray-200 px-2 py-1 rounded min-w-[2rem] text-center"
                aria-label={`Score: ${player.score} points`}
              >
                {player.score}
              </span>
            </div>
          </div>
        ))}
      </div>
      
      {/* Legend */}
      <div className="mt-3 sm:mt-4 pt-2 sm:pt-3 border-t border-gray-200" role="note" aria-label="Status indicators legend">
        <div className="text-xs text-gray-500 space-y-1">
          <div className="flex items-center gap-3 sm:gap-2 flex-wrap">
            <span aria-label="Green circle indicates online">🟢 Online</span>
            <span aria-label="Red circle indicates offline">🔴 Offline</span>
          </div>
          {gameState && (
            <div className="flex items-center gap-3 sm:gap-2 flex-wrap">
              <span aria-label="Check mark indicates answered">✅ Answered</span>
              <span aria-label="Hourglass indicates still thinking">⏳ Thinking</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}