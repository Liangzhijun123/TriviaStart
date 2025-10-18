import React from 'react';

type BoardTileProps = {
  position: number;
  isStart: boolean;
  isFinish: boolean;
  isActive: boolean;
  players: string[];
  category: string;
};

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
  'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
  'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-orange-500'
];

export default function BoardTile({ 
  position, 
  isStart, 
  isFinish, 
  isActive, 
  players, 
  category 
}: BoardTileProps) {
  const getTileColor = () => {
    if (isStart) return 'bg-gradient-to-br from-green-400 to-green-600';
    if (isFinish) return 'bg-gradient-to-br from-yellow-400 to-yellow-600';
    
    switch (category) {
      case 'Science': return 'bg-gradient-to-br from-blue-400 to-blue-600';
      case 'History': return 'bg-gradient-to-br from-amber-600 to-amber-800';
      case 'Sports': return 'bg-gradient-to-br from-orange-400 to-orange-600';
      case 'Entertainment': return 'bg-gradient-to-br from-pink-400 to-pink-600';
      case 'Geography': return 'bg-gradient-to-br from-green-400 to-green-600';
      case 'Art': return 'bg-gradient-to-br from-purple-400 to-purple-600';
      case 'Music': return 'bg-gradient-to-br from-yellow-400 to-yellow-600';
      case 'Literature': return 'bg-gradient-to-br from-gray-500 to-gray-700';
      default: return 'bg-gradient-to-br from-gray-400 to-gray-600';
    }
  };

  const getIcon = () => {
    if (isStart) return '🏁';
    if (isFinish) return '🏆';
    return categoryIcons[category] || '❓';
  };

  return (
    <div 
      className={`
        relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-3 border-gray-800 
        flex flex-col items-center justify-center cursor-pointer transition-all duration-300
        ${getTileColor()}
        ${isActive ? 'ring-4 ring-blue-400 ring-opacity-75 scale-110 z-10' : ''}
        hover:scale-105 hover:shadow-lg
      `}
      title={`Position ${position + 1} - ${category}`}
    >
      {/* Position Number */}
      <div className="absolute -top-2 -left-2 w-6 h-6 bg-white border-2 border-gray-800 rounded-full flex items-center justify-center text-xs font-bold text-gray-800">
        {position + 1}
      </div>

      {/* Category Icon */}
      <div className="text-2xl sm:text-3xl mb-1 filter drop-shadow-sm">
        {getIcon()}
      </div>

      {/* Player Pieces */}
      {players.length > 0 && (
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 flex gap-1">
          {players.slice(0, 4).map((player, index) => (
            <div
              key={player}
              className={`w-4 h-4 rounded-full border-2 border-white shadow-md ${
                playerColors[index % playerColors.length]
              }`}
              title={player}
            />
          ))}
          {players.length > 4 && (
            <div className="w-4 h-4 rounded-full border-2 border-white bg-gray-600 text-white text-xs flex items-center justify-center">
              +{players.length - 4}
            </div>
          )}
        </div>
      )}

      {/* Special Effects */}
      {isStart && (
        <div className="absolute inset-0 rounded-xl animate-pulse bg-green-300 opacity-30" />
      )}
      {isFinish && (
        <div className="absolute inset-0 rounded-xl animate-pulse bg-yellow-300 opacity-30" />
      )}
      {isActive && (
        <div className="absolute inset-0 rounded-xl animate-ping bg-blue-300 opacity-50" />
      )}
    </div>
  );
}