import React, { createContext, useContext, useState, useEffect } from 'react';
import { Theme } from '../../shared/types/multiplayer';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useMultiplayerTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useMultiplayerTheme must be used within a MultiplayerThemeProvider');
  }
  return context;
};

interface MultiplayerThemeProviderProps {
  children: React.ReactNode;
}

export const MultiplayerThemeProvider: React.FC<MultiplayerThemeProviderProps> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    // Get theme from localStorage or default to light
    const savedTheme = localStorage.getItem('triviastart-theme') as Theme;
    return savedTheme || 'light';
  });

  useEffect(() => {
    // Apply theme to document root
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // Save to localStorage
    localStorage.setItem('triviastart-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setThemeState(prev => prev === 'light' ? 'dark' : 'light');
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default MultiplayerThemeProvider;