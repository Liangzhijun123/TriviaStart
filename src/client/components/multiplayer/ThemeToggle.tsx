import React from 'react';
import { useMultiplayerTheme } from '../../contexts/MultiplayerThemeContext';

const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useMultiplayerTheme();

  return (
    <button
      onClick={toggleTheme}
      className="relative inline-flex items-center justify-center w-12 h-6 bg-gray-300 dark:bg-gray-600 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {/* Toggle Track */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 dark:from-purple-600 dark:to-blue-600 transition-all duration-200" />
      
      {/* Toggle Button */}
      <div
        className={`relative w-5 h-5 bg-white rounded-full shadow-lg transform transition-transform duration-200 flex items-center justify-center ${
          theme === 'dark' ? 'translate-x-3' : '-translate-x-3'
        }`}
      >
        {/* Icon */}
        <span className="text-xs">
          {theme === 'light' ? '☀️' : '🌙'}
        </span>
      </div>
      
      {/* Background Icons */}
      <div className="absolute inset-0 flex items-center justify-between px-1 pointer-events-none">
        <span className={`text-xs transition-opacity duration-200 ${theme === 'light' ? 'opacity-100' : 'opacity-0'}`}>
          ☀️
        </span>
        <span className={`text-xs transition-opacity duration-200 ${theme === 'dark' ? 'opacity-100' : 'opacity-0'}`}>
          🌙
        </span>
      </div>
    </button>
  );
};

export default ThemeToggle;