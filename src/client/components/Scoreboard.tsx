import { PlayerScore } from "../../shared/types/api";

type ScoreboardProps = {
  leaderboard: PlayerScore[];
  currentPlayer: string;
};

export default function Scoreboard({ leaderboard, currentPlayer }: ScoreboardProps) {
  const getMedalIcon = (position: number) => {
    switch (position) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `${position}.`;
    }
  };

  const getPositionClass = (position: number, isCurrentPlayer: boolean) => {
    let baseClass = "flex items-center justify-between p-2 sm:p-3 rounded-lg border transition-colors";
    
    if (isCurrentPlayer) {
      baseClass += " bg-blue-50 border-blue-200";
    } else {
      baseClass += " bg-gray-50 border-gray-200";
    }
    
    if (position === 1) {
      baseClass += " ring-2 ring-yellow-300";
    }
    
    return baseClass;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-3 sm:p-4" role="region" aria-labelledby="leaderboard-heading">
      <h3 id="leaderboard-heading" className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
        🏆 Leaderboard
      </h3>
      
      <div className="space-y-2" role="list" aria-label="Player rankings">
        {leaderboard.map((player) => (
          <div
            key={player.username}
            className={getPositionClass(player.position, player.username === currentPlayer)}
            role="listitem"
          >
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
              <span 
                className="text-base sm:text-lg font-bold text-gray-600 min-w-[1.5rem] sm:min-w-[2rem] text-center"
                aria-label={`Position ${player.position}`}
              >
                {getMedalIcon(player.position)}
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
              <span 
                className="text-sm sm:text-lg font-bold text-gray-800"
                aria-label={`${player.score} points`}
              >
                {player.score}
              </span>
              <span className="text-xs sm:text-sm text-gray-500" aria-hidden="true">pts</span>
            </div>
          </div>
        ))}
      </div>
      
      {leaderboard.length === 0 && (
        <div className="text-center py-4 text-gray-500" role="status" aria-live="polite">
          <div className="text-2xl mb-2" aria-hidden="true">📊</div>
          <p className="text-xs sm:text-sm">Scores will appear here during the game</p>
        </div>
      )}
    </div>
  );
}