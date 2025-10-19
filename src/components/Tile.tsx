import React from 'react';
import { TileData, Player } from './types';
import PlayerAvatar from './PlayerAvatar';

interface TileProps {
  tile: TileData;
  players: Player[];
  isHighlighted?: boolean;
}

const Tile: React.FC<TileProps> = ({ tile, players, isHighlighted = false }) => {
  const getSpecialTileStyle = () => {
    switch (tile.type) {
      case 'start':
        return 'bg-gradient-to-br from-green-300 via-green-400 to-green-600 ring-4 ring-green-200 shadow-green-300/50';
      case 'finish':
        return 'bg-gradient-to-br from-yellow-300 via-yellow-400 to-yellow-600 ring-4 ring-yellow-200 shadow-yellow-300/50';
      case 'special':
        return 'bg-gradient-to-br from-purple-300 via-purple-400 to-purple-600 ring-3 ring-purple-200 shadow-purple-300/50';
      default:
        // Enhanced bright category colors
        const categoryColors = {
          'bg-blue-400': 'bg-gradient-to-br from-blue-300 via-blue-400 to-blue-600',
          'bg-green-400': 'bg-gradient-to-br from-green-300 via-green-400 to-green-600', 
          'bg-yellow-400': 'bg-gradient-to-br from-yellow-300 via-yellow-400 to-yellow-600',
          'bg-purple-400': 'bg-gradient-to-br from-purple-300 via-purple-400 to-purple-600',
          'bg-pink-400': 'bg-gradient-to-br from-pink-300 via-pink-400 to-pink-600',
          'bg-indigo-400': 'bg-gradient-to-br from-indigo-300 via-indigo-400 to-indigo-600',
          'bg-red-400': 'bg-gradient-to-br from-red-300 via-red-400 to-red-600',
          'bg-orange-400': 'bg-gradient-to-br from-orange-300 via-orange-400 to-orange-600'
        };
        return categoryColors[tile.color as keyof typeof categoryColors] || 'bg-gradient-to-br from-gray-300 to-gray-500';
    }
  };

  const getTileIcon = () => {
    switch (tile.type) {
      case 'start':
        return '🏁';
      case 'finish':
        return '🏆';
      case 'special':
        return '⭐';
      default:
        return tile.icon;
    }
  };

  const hasPlayers = players.length > 0;

  return (
    <div
      className={`
        relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl
        border-4 border-white flex flex-col items-center justify-center
        cursor-pointer transition-all duration-500 ease-out
        ${getSpecialTileStyle()}
        ${isHighlighted ? 'ring-6 ring-yellow-300 ring-opacity-100 scale-125 z-30 shadow-2xl shadow-yellow-300/60' : 'shadow-xl'}
        ${hasPlayers ? 'scale-105' : 'hover:scale-110'}
        hover:shadow-2xl transform-gpu
      `}
      title={`${tile.category} - Tile ${tile.id + 1}`}
    >
      {/* Tile Number Badge */}
      <div className="absolute -top-3 -left-3 w-8 h-8 bg-gradient-to-br from-white to-gray-100 border-3 border-gray-700 rounded-full flex items-center justify-center text-sm font-bold text-gray-800 z-20 shadow-lg">
        {tile.id + 1}
      </div>

      {/* Shine effect for highlighted tiles */}
      {isHighlighted && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/40 to-transparent animate-pulse"></div>
      )}

      {/* Category Icon */}
      <div className="text-3xl sm:text-4xl mb-1 filter drop-shadow-lg transform transition-transform duration-300 hover:scale-110">
        {getTileIcon()}
      </div>

      {/* Category Label */}
      <div className="hidden sm:block text-xs font-bold text-white text-center leading-tight drop-shadow-md px-1">
        {tile.category}
      </div>

      {/* Players on this tile */}
      {hasPlayers && (
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1 z-20">
          {players.slice(0, 3).map((player) => (
            <div key={player.id} className="transform hover:scale-110 transition-transform duration-200">
              <PlayerAvatar
                player={player}
                size="sm"
                isOnBoard={true}
              />
            </div>
          ))}
          {players.length > 3 && (
            <div className="w-10 h-10 bg-gradient-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center text-white text-xs font-bold border-3 border-white shadow-lg">
              +{players.length - 3}
            </div>
          )}
        </div>
      )}

      {/* Special tile animated effects */}
      {tile.type === 'start' && (
        <>
          <div className="absolute inset-0 rounded-2xl bg-green-200 opacity-40 animate-pulse"></div>
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-green-300/30 to-transparent animate-ping"></div>
        </>
      )}
      {tile.type === 'finish' && (
        <>
          <div className="absolute inset-0 rounded-2xl bg-yellow-200 opacity-40 animate-pulse"></div>
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-yellow-300/20 via-yellow-400/40 to-yellow-300/20 animate-ping"></div>
        </>
      )}
      {tile.type === 'special' && (
        <>
          <div className="absolute inset-0 rounded-2xl bg-purple-200 opacity-30 animate-pulse"></div>
          <div className="absolute -inset-2 rounded-2xl bg-gradient-to-r from-purple-300/20 via-purple-400/30 to-purple-300/20 animate-ping"></div>
        </>
      )}

      {/* Hover glow effect */}
      <div className="absolute inset-0 rounded-2xl bg-white opacity-0 hover:opacity-20 transition-opacity duration-300"></div>
    </div>
  );
};

export default Tile;