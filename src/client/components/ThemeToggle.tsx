import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ size = 'md', className = '' }) => {
  const { theme, toggleTheme, isDark } = useTheme();

  const sizeClasses = {
    sm: 'w-12 h-6',
    md: 'w-16 h-8', 
    lg: 'w-20 h-10'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <button
      onClick={toggleTheme}
      className={`
        relative ${sizeClasses[size]} rounded-full p-1 transition-all duration-300 ease-in-out
        ${isDark 
          ? 'bg-gradient-to-r from-purple-600 to-blue-600 shadow-lg shadow-purple-500/30' 
          : 'bg-gradient-to-r from-yellow-400 to-orange-500 shadow-lg shadow-yellow-400/30'
        }
        hover:scale-110 active:scale-95 focus:outline-none focus:ring-4 
        ${isDark ? 'focus:ring-purple-300' : 'focus:ring-yellow-300'}
        ${className}
      `}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
      title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
    >
      {/* Toggle Track */}
      <div className="relative w-full h-full rounded-full overflow-hidden">
        {/* Background gradient animation */}
        <div className={`
          absolute inset-0 rounded-full transition-all duration-500
          ${isDark 
            ? 'bg-gradient-to-r from-gray-800 to-gray-900' 
            : 'bg-gradient-to-r from-blue-200 to-blue-300'
          }
        `} />
        
        {/* Sliding toggle */}
        <div className={`
          absolute top-0.5 ${size === 'sm' ? 'w-5 h-5' : size === 'md' ? 'w-7 h-7' : 'w-8 h-8'} 
          bg-white rounded-full shadow-lg transform transition-all duration-300 ease-in-out
          flex items-center justify-center
          ${isDark 
            ? `translate-x-${size === 'sm' ? '6' : size === 'md' ? '8' : '10'}` 
            : 'translate-x-0.5'
          }
        `}>
          {/* Theme Icons */}
          <div className={`${iconSizes[size]} relative overflow-hidden`}>
            {/* Sun Icon (Light Mode) */}
            <div className={`
              absolute inset-0 flex items-center justify-center transition-all duration-300
              ${isDark ? 'opacity-0 rotate-180 scale-0' : 'opacity-100 rotate-0 scale-100'}
            `}>
              <svg className={`${iconSizes[size]} text-yellow-500`} fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
              </svg>
            </div>
            
            {/* Moon Icon (Dark Mode) */}
            <div className={`
              absolute inset-0 flex items-center justify-center transition-all duration-300
              ${isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-180 scale-0'}
            `}>
              <svg className={`${iconSizes[size]} text-purple-600`} fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            </div>
          </div>
        </div>
        
        {/* Sparkle effects */}
        <div className={`
          absolute inset-0 pointer-events-none transition-opacity duration-300
          ${isDark ? 'opacity-100' : 'opacity-0'}
        `}>
          <div className="absolute top-1 right-2 w-1 h-1 bg-white rounded-full animate-ping" />
          <div className="absolute bottom-1 left-2 w-0.5 h-0.5 bg-purple-300 rounded-full animate-pulse" />
        </div>
        
        <div className={`
          absolute inset-0 pointer-events-none transition-opacity duration-300
          ${isDark ? 'opacity-0' : 'opacity-100'}
        `}>
          <div className="absolute top-1 left-2 w-1 h-1 bg-yellow-300 rounded-full animate-bounce" />
          <div className="absolute bottom-1 right-2 w-0.5 h-0.5 bg-orange-400 rounded-full animate-pulse" />
        </div>
      </div>
      
      {/* Glow effect */}
      <div className={`
        absolute inset-0 rounded-full transition-all duration-300
        ${isDark 
          ? 'shadow-lg shadow-purple-500/20 hover:shadow-purple-400/40' 
          : 'shadow-lg shadow-yellow-400/20 hover:shadow-yellow-300/40'
        }
      `} />
    </button>
  );
};

export default ThemeToggle;