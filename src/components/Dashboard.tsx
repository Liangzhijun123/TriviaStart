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
    <div className="bg-white rounded-2xl shadow-xl p-6 border-2 border-gray-200">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="text-4xl mb-2">{getStatusIcon()}</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">Game Dashboard</h2>
        <p className="text-gray-600 font-medium">{getStatusText()}</p>
      </div>

      {/* Current Turn Indicator */}
      {gameStatus === 'playing' && currentPlayer && (
        <div className="bg-gradient-to-r from-yellow-100 to-orange-100 rounded-xl p-4 mb-6 border-2 border-yellow-300">
          <div className="flex items-center justify-center space-x-3">
            <PlayerAvatar player={currentPlayer} size="md" />
            <div className="text-center">
              <p className="text-sm font-medium text-gray-600">Current Turn</p>
              <p className="text-lg font-bold text-gray-800">{currentPlayer.username}</p>
            </div>
            <div className="animate-bounce text-2xl">👈</div>
          </div>
        </div>
      )}

      {/* Leaderboard */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
          <span>🏆</span>
          <span>Leaderboard</span>
        </h3>
        <div className="space-y-3">
          {sortedPlayers.map((player, index) => (
            <div
              key={player.id}
              className={`
                flex items-center justify-between p-3 rounded-xl transition-all duration-200
                ${player.isCurrentTurn 
                  ? 'bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-300 shadow-md' 
                  : 'bg-gray-50 border-2 border-gray-200 hover:bg-gray-100'
                }
              `}
            >
              <div className="flex items-center space-x-3">
                {/* Rank */}
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center font-bold text-white
                  ${index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-600' : 'bg-gray-500'}
                `}>
                  {index + 1}
                </div>
                
                {/* Player Info */}
                <PlayerAvatar player={player} size="md" />
                <div>
                  <p className="font-bold text-gray-800">{player.username}</p>
                  <p className="text-sm text-gray-600">Position: {player.position + 1}</p>
                </div>
              </div>

              {/* Score */}
              <div className="text-right">
                <p className="text-xl font-bold text-gray-800">{player.score}</p>
                <p className="text-sm text-gray-600">points</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Game Progress */}
      {gameStatus === 'playing' && (
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">Game Progress</span>
            <span className="text-sm font-bold text-gray-800">{currentRound}/{totalRounds}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-400 to-blue-500 transition-all duration-500 ease-out"
              style={{ width: `${(currentRound / totalRounds) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Player Stats Summary */}
      <div className="mt-6 grid grid-cols-2 gap-4 text-center">
        <div className="bg-blue-50 rounded-xl p-3 border-2 border-blue-200">
          <div className="text-2xl font-bold text-blue-600">{players.length}</div>
          <div className="text-sm text-blue-800 font-medium">Players</div>
        </div>
        <div className="bg-green-50 rounded-xl p-3 border-2 border-green-200">
          <div className="text-2xl font-bold text-green-600">
            {Math.max(...players.map(p => p.score))}
          </div>
          <div className="text-sm text-green-800 font-medium">High Score</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;