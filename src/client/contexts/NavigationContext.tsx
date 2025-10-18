import { createContext, useContext, useCallback, ReactNode } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';

// Navigation state
type NavigationState = {
  currentPath: string;
  roomId: string | null;
  username: string | null;
  searchParams: URLSearchParams;
};

// Navigation actions
type NavigationActions = {
  // Route navigation
  goToLobby: () => void;
  goToGame: (roomId: string, username: string) => void;
  goToResults: (roomId: string, username: string) => void;
  
  // Navigation guards
  requireAuth: () => boolean;
  requireRoom: () => boolean;
  
  // URL parameter helpers
  getRoomId: () => string | null;
  getUsername: () => string | null;
  updateSearchParams: (params: Record<string, string>) => void;
  
  // State persistence
  saveGameState: (roomId: string, username: string) => void;
  clearGameState: () => void;
  restoreGameState: () => { roomId: string; username: string } | null;
};

type NavigationContextType = NavigationState & NavigationActions;

const NavigationContext = createContext<NavigationContextType | null>(null);

type NavigationProviderProps = {
  children: ReactNode;
};

export function NavigationProvider({ children }: NavigationProviderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Get current state
  const currentPath = location.pathname;
  const roomId = searchParams.get('roomId');
  const username = searchParams.get('username');

  // Local storage keys
  const GAME_STATE_KEY = 'trivia-game-state';

  const actions: NavigationActions = {
    goToLobby: useCallback(() => {
      navigate('/');
    }, [navigate]),

    goToGame: useCallback((roomId: string, username: string) => {
      const params = new URLSearchParams();
      params.set('roomId', roomId);
      params.set('username', username);
      navigate(`/game?${params.toString()}`);
    }, [navigate]),

    goToResults: useCallback((roomId: string, username: string) => {
      const params = new URLSearchParams();
      params.set('roomId', roomId);
      params.set('username', username);
      navigate(`/results?${params.toString()}`);
    }, [navigate]),

    requireAuth: useCallback(() => {
      const currentUsername = searchParams.get('username');
      if (!currentUsername) {
        // Try to restore from saved state
        const saved = actions.restoreGameState();
        if (saved) {
          actions.goToGame(saved.roomId, saved.username);
          return true;
        }
        // Redirect to lobby if no auth
        actions.goToLobby();
        return false;
      }
      return true;
    }, [searchParams]),

    requireRoom: useCallback(() => {
      const currentRoomId = searchParams.get('roomId');
      const currentUsername = searchParams.get('username');
      
      if (!currentRoomId || !currentUsername) {
        // Try to restore from saved state
        const saved = actions.restoreGameState();
        if (saved) {
          actions.goToGame(saved.roomId, saved.username);
          return true;
        }
        // Redirect to lobby if no room
        actions.goToLobby();
        return false;
      }
      return true;
    }, [searchParams]),

    getRoomId: useCallback(() => {
      return searchParams.get('roomId');
    }, [searchParams]),

    getUsername: useCallback(() => {
      return searchParams.get('username');
    }, [searchParams]),

    updateSearchParams: useCallback((params: Record<string, string>) => {
      const newParams = new URLSearchParams(searchParams);
      Object.entries(params).forEach(([key, value]) => {
        if (value) {
          newParams.set(key, value);
        } else {
          newParams.delete(key);
        }
      });
      setSearchParams(newParams);
    }, [searchParams, setSearchParams]),

    saveGameState: useCallback((roomId: string, username: string) => {
      try {
        const gameState = {
          roomId,
          username,
          timestamp: Date.now(),
        };
        localStorage.setItem(GAME_STATE_KEY, JSON.stringify(gameState));
      } catch (error) {
        console.warn('Failed to save game state:', error);
      }
    }, []),

    clearGameState: useCallback(() => {
      try {
        localStorage.removeItem(GAME_STATE_KEY);
      } catch (error) {
        console.warn('Failed to clear game state:', error);
      }
    }, []),

    restoreGameState: useCallback(() => {
      try {
        const saved = localStorage.getItem(GAME_STATE_KEY);
        if (!saved) return null;

        const gameState = JSON.parse(saved);
        
        // Check if state is not too old (1 hour)
        const maxAge = 60 * 60 * 1000; // 1 hour
        if (Date.now() - gameState.timestamp > maxAge) {
          localStorage.removeItem(GAME_STATE_KEY);
          return null;
        }

        return {
          roomId: gameState.roomId,
          username: gameState.username,
        };
      } catch (error) {
        console.warn('Failed to restore game state:', error);
        return null;
      }
    }, []),
  };

  const contextValue: NavigationContextType = {
    currentPath,
    roomId,
    username,
    searchParams,
    ...actions,
  };

  return (
    <NavigationContext.Provider value={contextValue}>
      {children}
    </NavigationContext.Provider>
  );
}

// Hook to use navigation context
export function useNavigation(): NavigationContextType {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}

// Navigation guard component
type NavigationGuardProps = {
  children: ReactNode;
  requireAuth?: boolean;
  requireRoom?: boolean;
  fallback?: ReactNode;
};

export function NavigationGuard({ 
  children, 
  requireAuth = false, 
  requireRoom = false,
  fallback = null 
}: NavigationGuardProps) {
  const navigation = useNavigation();

  // Check auth requirement
  if (requireAuth && !navigation.requireAuth()) {
    return <>{fallback}</>;
  }

  // Check room requirement
  if (requireRoom && !navigation.requireRoom()) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// Route protection hook
export function useRouteProtection() {
  const navigation = useNavigation();

  return {
    protectRoute: (requireAuth = false, requireRoom = false) => {
      if (requireAuth && !navigation.requireAuth()) {
        return false;
      }
      if (requireRoom && !navigation.requireRoom()) {
        return false;
      }
      return true;
    },
    
    redirectToLobby: navigation.goToLobby,
    redirectToGame: navigation.goToGame,
    
    getCurrentParams: () => ({
      roomId: navigation.getRoomId(),
      username: navigation.getUsername(),
    }),
  };
}