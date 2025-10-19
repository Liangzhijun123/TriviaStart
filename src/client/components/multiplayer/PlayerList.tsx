import React from 'react';
import { Player } from '../../../shared/types/multiplayer';

interface PlayerListProps {
  players: Player[];
  maxPlayers: number;
  showTitle?: boolean;
  className?: string;
}

const PlayerList: React.FC<PlayerListProps> = ({ 
  players, 
  maxPlayers, 
  showTitle = true,
  className = '' 
}) => {
  const emptySlots = Math.max(0, maxPlayers - players.length);

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {showTitle && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 flex items-center space-x-2">
            <span>👥</span>
            <span>Players</span>
          </h3>
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
            {players.length}/{maxPlayers}
          </span>
        </div>
      )}

      <div className="space-y-3">
        {/* Connected Players */}
        {players.map((player) => (
          <div
            key={player.id}
            className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg transition-colors"
          >
            {/* Avatar */}
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                <span className="text-lg">{player.avatar}</span>
              </div>
              
              {/* Host Crown */}
              {player.isHost && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-xs">👑</span>
                </div>
              )}
              
              {/* Connection Status */}
              <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${
                player.isConnected ? 'bg-green-500' : 'bg-red-500'
              }`} />
            </div>

            {/* Player Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                  {player.username}
                </p>
                {player.isHost && (
                  <span className="text-xs bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded-full font-medium">
                    Host
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Joined {new Date(player.joinedAt).toLocaleTimeString()}
              </p>
            </div>

            {/* Connection Indicator */}
            <div className="flex items-center space-x-1">
              <div className={`w-2 h-2 rounded-full ${
                player.isConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
              }`} />
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {player.isConnected ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        ))}

        {/* Empty Slots */}
        {Array.from({ length: emptySlots }, (_, index) => (
          <div
            key={`empty-${index}`}
            className="flex items-center space-x-3 p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg"
          >
            <div className="w-10 h-10 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
              <span className="text-gray-400 dark:text-gray-500 text-lg">+</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                Waiting for player...
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Room Status */}
      {players.length >= maxPlayers && (
        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 rounded-lg">
          <div className="flex items-center space-x-2">
            <span className="text-green-600 dark:text-green-400">🚀</span>
            <p className="text-sm font-medium text-green-800 dark:text-green-200">
              Room is full! Game will start automatically.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayerList;