import React from 'react';
import { Player } from './types';
import PlayerAvatar from './PlayerAvatar';

interface DashboardProps {
  players: Player[];
  currentRound?: number;
  totalRounds?: number;
  gameStatus: 'waiting' | 'playing' | 'finished';
}

const Dashboard: React.FC<DashboardProps> = ({
  players,
  currentRound = 1,
  totalRounds = 10,
  gameStatus
}) => {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const currentPlayer = players.find(p => p.isCurrentTurn);

  const getStatusIcon = () => {
    switch (gameStatus) {
      case 'waiting': return '⏳';
      case 'playing': return '🎮';
      case 'finished': return '🏁';
      default: return '🎯';
    }
  };

  const getStatusText = () => {
    switch (gameStatus) {
      case 'waiting': return 'Waiting for players...';
      case 'playing': return `Round ${currentRound} of ${totalRounds}`;
      case 'finished': return 'Game Complete!';
      default: return 'Ready to play';
    }
  };

  return (
    <div className="bg-gradient-to-br from-white via-purple-50 to-blue-50 rounded-3xl shadow-2xl p-6 border-4 border-purple-200">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="text-5xl mb-3 animate-bounce">{getStatusIcon()}</div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
          Game Dashboard
        </h2>
        <p className="text-gray-700 font-semibold text-lg">{getStatusText()}</p>
      </div>

      {/* Current Turn Indicator */}
      {gameStatus === 'playing' && currentPlayer && (
        <div className="bg-gradient-to-r from-yellow-200 via-orange-200 to-yellow-300 rounded-2xl p-5 mb-6 border-4 border-yellow-400 shadow-xl shadow-yellow-300/50 animate-pulse">
          <div className="flex items-center justify-center space-x-4">
            <PlayerAvatar player={currentPlayer} size="lg" />
            <div className="text-center">
              <p className="text-sm font-bold text-orange-800 uppercase tracking-wide">🎯 Current Turn</p>
              <p className="text-2xl font-bold text-gray-800 drop-shadow-sm">{currentPlayer.username}</p>
            </div>
            <div className="animate-bounce text-3xl">👈</div>
          </div>
          
          {/* Sparkle effects */}
          <div className="absolute top-2 right-2 text-yellow-500 animate-ping">✨</div>
          <div className="absolute bottom-2 left-2 text-orange-500 animate-ping delay-500">⭐</div>
        </div>
      )}

      {/* Leaderboard */}
      <div className="mb-6">
        <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center justify-center space-x-3">
          <span className="text-3xl">🏆</span>
          <span className="bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">Leaderboard</span>
        </h3>
        <div className="space-y-4">
          {sortedPlayers.map((player, index) => (
            <div
              key={player.id}
              className={`
                flex items-center justify-between p-4 rounded-2xl transition-all duration-300 transform hover:scale-[1.02]
                border-3 shadow-lg relative overflow-hidden
                ${player.isCurrentTurn 
                  ? 'bg-gradient-to-r from-yellow-100 via-orange-100 to-yellow-100 border-yellow-400 shadow-yellow-300/50 scale-[1.02]' 
                  : index === 0
                  ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300 shadow-yellow-200/30'
                  : 'bg-gradient-to-r from-white to-purple-50 border-purple-200 hover:border-purple-300 hover:shadow-purple-200/30'
                }
              `}
            >
              {/* Rank badge with special effects */}
              <div className="flex items-center space-x-4">
                <div className={`
                  w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-lg
                  transform transition-all duration-300
                  ${index === 0 
                    ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-white animate-pulse scale-110' 
                    : index === 1 
                    ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-white' 
                    : index === 2 
                    ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white' 
                    : 'bg-gradient-to-br from-purple-400 to-purple-600 text-white'
                  }
                `}>
                  {index === 0 ? '👑' : index + 1}
                </div>
                
                {/* Player Info */}
                <PlayerAvatar player={player} size="md" showScore={false} />
                <div>
                  <p className="font-bold text-gray-800 text-lg">{player.username}</p>
                  <p className="text-sm text-gray-600 font-medium">
                    🎯 Position: {player.position + 1} | 🎮 Tiles to go: {30 - player.position - 1}
                  </p>
                </div>
              </div>

              {/* Score with enhanced styling */}
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-800">{player.score}</p>
                <p className="text-sm text-gray-600 font-medium">points</p>
              </div>

              {/* Winner crown effect */}
              {index === 0 && (
                <div className="absolute top-1 right-1 text-yellow-500 animate-bounce">
                  ✨
                </div>
              )}

              {/* Current turn glow */}
              {player.isCurrentTurn && (
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-yellow-200/20 via-orange-200/20 to-yellow-200/20 animate-pulse"></div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Game Progress */}
      {gameStatus === 'playing' && (
        <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl p-5 border-3 border-purple-200 shadow-lg">
          <div className="flex justify-between items-center mb-3">
            <span className="text-lg font-bold text-purple-800">🎯 Game Progress</span>
            <span className="text-lg font-bold text-purple-900 bg-white px-3 py-1 rounded-full shadow-md">
              {currentRound}/{totalRounds}
            </span>
          </div>
          <div className="w-full bg-white rounded-full h-4 overflow-hidden shadow-inner border-2 border-purple-200">
            <div
              className="h-full bg-gradient-to-r from-yellow-400 via-orange-500 to-purple-600 transition-all duration-1000 ease-out shadow-lg relative"
              style={{ width: `${(currentRound / totalRounds) * 100}%` }}
            >
              {/* Progress bar shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
            </div>
          </div>
          <div className="mt-2 text-center text-sm font-medium text-purple-700">
            {Math.round((currentRound / totalRounds) * 100)}% Complete
          </div>
        </div>
      )}

      {/* Player Stats Summary */}
      <div className="mt-6 grid grid-cols-2 gap-4 text-center">
        <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl p-4 border-3 border-blue-300 shadow-lg transform hover:scale-105 transition-all duration-300">
          <div className="text-3xl font-bold text-blue-700 mb-1">{players.length}</div>
          <div className="text-sm text-blue-800 font-bold uppercase tracking-wide">👥 Players</div>
        </div>
        <div className="bg-gradient-to-br from-green-100 to-green-200 rounded-2xl p-4 border-3 border-green-300 shadow-lg transform hover:scale-105 transition-all duration-300">
          <div className="text-3xl font-bold text-green-700 mb-1">
            {Math.max(...players.map(p => p.score))}
          </div>
          <div className="text-sm text-green-800 font-bold uppercase tracking-wide">🏆 High Score</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;