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
        return 'bg-gradient-to-br from-green-400 to-green-600 ring-4 ring-green-300';
      case 'finish':
        return 'bg-gradient-to-br from-yellow-400 to-yellow-600 ring-4 ring-yellow-300';
      case 'special':
        return 'bg-gradient-to-br from-purple-400 to-purple-600 ring-2 ring-purple-300';
      default:
        return tile.color;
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

  return (
    <div
      className={`
        relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl
        border-3 border-gray-800 flex flex-col items-center justify-center
        cursor-pointer transition-all duration-300
        ${getSpecialTileStyle()}
        ${isHighlighted ? 'ring-4 ring-blue-400 ring-opacity-75 scale-110 z-20' : ''}
        hover:scale-105 shadow-lg hover:shadow-xl
      `}
      title={`${tile.category} - Tile ${tile.id + 1}`}
    >
      {/* Tile Number */}
      <div className="absolute -top-2 -left-2 w-6 h-6 bg-white border-2 border-gray-800 rounded-full flex items-center justify-center text-xs font-bold text-gray-800 z-10">
        {tile.id + 1}
      </div>

      {/* Category Icon */}
      <div className="text-2xl sm:text-3xl mb-1 filter drop-shadow-sm">
        {getTileIcon()}
      </div>

      {/* Category Label (for larger screens) */}
      <div className="hidden sm:block text-xs font-bold text-white text-center leading-tight">
        {tile.category}
      </div>

      {/* Players on this tile */}
      {players.length > 0 && (
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-1 z-10">
          {players.slice(0, 3).map((player) => (
            <PlayerAvatar
              key={player.id}
              player={player}
              size="sm"
              isOnBoard={true}
            />
          ))}
          {players.length > 3 && (
            <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-white">
              +{players.length - 3}
            </div>
          )}
        </div>
      )}

      {/* Special tile effects */}
      {tile.type === 'start' && (
        <div className="absolute inset-0 rounded-xl bg-green-300 opacity-30 animate-pulse"></div>
      )}
      {tile.type === 'finish' && (
        <div className="absolute inset-0 rounded-xl bg-yellow-300 opacity-30 animate-pulse"></div>
      )}
      {tile.type === 'special' && (
        <div className="absolute inset-0 rounded-xl bg-purple-300 opacity-20 animate-ping"></div>
      )}
    </div>
  );
};

export default Tile;