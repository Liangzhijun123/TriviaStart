import React from 'react';
import { Player } from './types';

interface PlayerAvatarProps {
  player: Player;
  size?: 'sm' | 'md' | 'lg';
  showScore?: boolean;
  isOnBoard?: boolean;
}

const PlayerAvatar: React.FC<PlayerAvatarProps> = ({ 
  player, 
  size = 'md', 
  showScore = false,
  isOnBoard = false 
}) => {
  const sizeClasses = {
    sm: 'w-10 h-10 text-lg',
    md: 'w-14 h-14 text-xl',
    lg: 'w-20 h-20 text-3xl'
  };

  const scoreBadgeSize = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base'
  };

  // Bright, energetic colors
  const getPlayerColor = () => {
    const colors = {
      'bg-red-500': 'from-red-400 to-red-600',
      'bg-blue-500': 'from-blue-400 to-blue-600', 
      'bg-green-500': 'from-green-400 to-green-600',
      'bg-yellow-500': 'from-yellow-400 to-yellow-600',
      'bg-purple-500': 'from-purple-400 to-purple-600',
      'bg-pink-500': 'from-pink-400 to-pink-600',
      'bg-indigo-500': 'from-indigo-400 to-indigo-600',
      'bg-orange-500': 'from-orange-400 to-orange-600'
    };
    return colors[player.color as keyof typeof colors] || 'from-gray-400 to-gray-600';
  };

  const currentTurnClasses = player.isCurrentTurn 
    ? 'ring-4 ring-yellow-300 ring-opacity-100 animate-pulse shadow-2xl shadow-yellow-300/50 scale-110' 
    : 'ring-3 ring-white shadow-xl hover:scale-105';

  return (
    <div className={`relative ${isOnBoard ? 'z-20' : ''} transition-all duration-300`}>
      {/* Main Avatar Circle */}
      <div
        className={`
          ${sizeClasses[size]} 
          bg-gradient-to-br ${getPlayerColor()}
          ${currentTurnClasses}
          rounded-full flex items-center justify-center
          transform transition-all duration-500 ease-out
          cursor-pointer relative overflow-hidden
        `}
        title={`${player.username} - Score: ${player.score}`}
      >
        {/* Shine effect for current turn */}
        {player.isCurrentTurn && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse rounded-full" />
        )}
        
        <span className="text-white font-bold select-none drop-shadow-lg relative z-10">
          {player.avatar}
        </span>
      </div>
      
      {/* Score Badge */}
      {showScore && (
        <div className={`
          absolute -bottom-1 -right-1 
          ${scoreBadgeSize[size]}
          bg-gradient-to-br from-yellow-300 to-yellow-500
          rounded-full flex items-center justify-center
          font-bold text-yellow-900 shadow-lg
          ring-2 ring-white transform transition-all duration-300
          ${player.isCurrentTurn ? 'animate-bounce' : ''}
        `}>
          {player.score}
        </div>
      )}
      
      {/* Current Turn Indicator */}
      {player.isCurrentTurn && !isOnBoard && (
        <div className="absolute -top-2 -right-2 flex items-center justify-center">
          <div className="w-6 h-6 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full animate-bounce shadow-lg">
            <div className="w-full h-full bg-yellow-200 rounded-full animate-ping opacity-75"></div>
          </div>
          <span className="absolute text-xs font-bold text-yellow-900">⭐</span>
        </div>
      )}

      {/* Glow effect for current player */}
      {player.isCurrentTurn && (
        <div className="absolute inset-0 rounded-full bg-yellow-300 opacity-20 animate-pulse -z-10 scale-150" />
      )}
    </div>
  );
};

export default PlayerAvatar;