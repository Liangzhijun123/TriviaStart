import React from 'react';

type DiceProps = {
  value: number;
  isRolling: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
};

const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

export default function Dice({ 
  value, 
  isRolling, 
  disabled = false, 
  size = 'md',
  onClick 
}: DiceProps) {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return 'w-12 h-12 text-2xl';
      case 'lg': return 'w-20 h-20 text-4xl';
      default: return 'w-16 h-16 text-3xl';
    }
  };

  const getDisplayValue = () => {
    if (isRolling) {
      // Show random faces while rolling
      const randomFace = Math.floor(Math.random() * 6);
      return diceFaces[randomFace];
    }
    return diceFaces[Math.max(0, Math.min(5, value - 1))];
  };

  return (
    <div
      className={`
        ${getSizeClasses()}
        bg-gradient-to-br from-white to-gray-100
        border-3 border-gray-800 rounded-xl
        flex items-center justify-center
        font-bold text-gray-800
        cursor-pointer transition-all duration-200
        shadow-lg hover:shadow-xl
        ${isRolling ? 'animate-spin' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}
        ${onClick ? 'hover:bg-gradient-to-br hover:from-gray-50 hover:to-gray-200' : ''}
      `}
      onClick={!disabled && onClick ? onClick : undefined}
      role={onClick ? 'button' : 'img'}
      aria-label={isRolling ? 'Rolling dice' : `Dice showing ${value}`}
      tabIndex={onClick && !disabled ? 0 : -1}
      onKeyDown={(e) => {
        if (onClick && !disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <span className="select-none filter drop-shadow-sm">
        {getDisplayValue()}
      </span>
      
      {/* Rolling animation overlay */}
      {isRolling && (
        <div className="absolute inset-0 rounded-xl bg-blue-200 opacity-30 animate-pulse" />
      )}
    </div>
  );
}