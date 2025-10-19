import React, { useState } from 'react';

interface EnhancedDiceProps {
  value: number;
  isRolling: boolean;
  onRoll: () => void;
  disabled?: boolean;
}

const EnhancedDice: React.FC<EnhancedDiceProps> = ({ value, isRolling, onRoll, disabled = false }) => {
  const [isHovered, setIsHovered] = useState(false);

  // Real dice dot patterns for authentic look
  const diceFaces = [
    // 1 dot
    <div key="1" className="relative w-full h-full flex items-center justify-center">
      <div className="w-3 h-3 bg-gray-800 rounded-full"></div>
    </div>,
    // 2 dots
    <div key="2" className="relative w-full h-full flex items-center justify-between p-2">
      <div className="w-2.5 h-2.5 bg-gray-800 rounded-full"></div>
      <div className="w-2.5 h-2.5 bg-gray-800 rounded-full"></div>
    </div>,
    // 3 dots
    <div key="3" className="relative w-full h-full flex flex-col justify-between p-2">
      <div className="w-2 h-2 bg-gray-800 rounded-full self-start"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full self-center"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full self-end"></div>
    </div>,
    // 4 dots
    <div key="4" className="relative w-full h-full grid grid-cols-2 gap-1 p-2">
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
    </div>,
    // 5 dots
    <div key="5" className="relative w-full h-full grid grid-cols-2 gap-1 p-2">
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full col-span-2 justify-self-center"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
    </div>,
    // 6 dots
    <div key="6" className="relative w-full h-full grid grid-cols-2 gap-1 p-2">
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
      <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
    </div>
  ];
  
  const getRandomFace = () => diceFaces[Math.floor(Math.random() * 6)];

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* 3D Dice */}
      <div
        className={`
          relative w-24 h-24 
          bg-gradient-to-br from-white via-gray-50 to-gray-200
          border-4 border-gray-700 rounded-2xl
          flex items-center justify-center
          cursor-pointer select-none
          transform transition-all duration-300 ease-out
          shadow-2xl
          ${isRolling ? 'animate-spin' : ''}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 active:scale-95'}
          ${isHovered && !disabled ? 'shadow-yellow-300/50 shadow-2xl' : ''}
          ${!disabled ? 'hover:shadow-purple-300/50' : ''}
        `}
        onClick={!disabled ? onRoll : undefined}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        role="button"
        aria-label={`Dice showing ${value}. Click to roll.`}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onRoll();
          }
        }}
      >
        {/* 3D Edge Effects */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/40 to-transparent pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-full h-full rounded-2xl bg-gradient-to-tl from-gray-400/30 to-transparent pointer-events-none"></div>
        
        {/* Dice Face */}
        <div className="relative z-10 w-full h-full">
          {isRolling ? getRandomFace() : diceFaces[value - 1]}
        </div>

        {/* Glow effect when hovered */}
        {isHovered && !disabled && (
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-yellow-200/30 to-purple-200/30 animate-pulse"></div>
        )}
      </div>
      
      {/* Roll Button */}
      <button
        onClick={onRoll}
        disabled={disabled || isRolling}
        className={`
          px-8 py-4 rounded-2xl font-bold text-lg
          transform transition-all duration-300 ease-out
          shadow-xl relative overflow-hidden
          ${disabled || isRolling
            ? 'bg-gradient-to-r from-gray-400 to-gray-500 text-gray-200 cursor-not-allowed'
            : 'bg-gradient-to-r from-yellow-400 via-orange-500 to-purple-600 text-white hover:from-yellow-300 hover:via-orange-400 hover:to-purple-500 hover:scale-105 active:scale-95 hover:shadow-2xl hover:shadow-purple-300/50'
          }
        `}
      >
        {/* Button shine effect */}
        {!disabled && !isRolling && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 animate-pulse"></div>
        )}
        
        <span className="relative z-10 flex items-center space-x-3">
          {isRolling ? (
            <>
              <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Rolling...</span>
            </>
          ) : (
            <>
              <span className="text-2xl">🎲</span>
              <span>Roll Dice!</span>
            </>
          )}
        </span>
      </button>
    </div>
  );
};

export default EnhancedDice;