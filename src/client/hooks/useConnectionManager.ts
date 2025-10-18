import { useState, useEffect, useCallback, useRef } from 'react';
import { ApiError } from '../api/gameApi';

type ConnectionState = 'connected' | 'disconnected' | 'reconnecting';

type ConnectionManagerOptions = {
  maxRetries?: number;
  retryDelay?: number;
  backoffMultiplier?: number;
  maxRetryDelay?: number;
  onConnectionChange?: (state: ConnectionState) => void;
  onError?: (error: ApiError) => void;
};

type ConnectionManager = {
  connectionState: ConnectionState;
  retryCount: number;
  isReconnecting: boolean;
  
  // Actions
  setConnected: () => void;
  setDisconnected: (error?: ApiError) => void;
  retry: () => Promise<void>;
  reset: () => void;
  
  // Automatic retry management
  startAutoRetry: (retryFunction: () => Promise<void>) => void;
  stopAutoRetry: () => void;
};

export function useConnectionManager(options: ConnectionManagerOptions = {}): ConnectionManager {
  const {
    maxRetries = 5,
    retryDelay = 1000,
    backoffMultiplier = 2,
    maxRetryDelay = 30000,
    onConnectionChange,
    onError,
  } = options;

  const [connectionState, setConnectionState] = useState<ConnectionState>('connected');
  const [retryCount, setRetryCount] = useState(0);
  const [isReconnecting, setIsReconnecting] = useState(false);
  
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const retryFunctionRef = useRef<(() => Promise<void>) | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  // Notify connection state changes
  useEffect(() => {
    if (onConnectionChange) {
      onConnectionChange(connectionState);
    }
  }, [connectionState, onConnectionChange]);

  const calculateRetryDelay = useCallback((attempt: number): number => {
    const delay = retryDelay * Math.pow(backoffMultiplier, attempt);
    return Math.min(delay, maxRetryDelay);
  }, [retryDelay, backoffMultiplier, maxRetryDelay]);

  const setConnected = useCallback(() => {
    setConnectionState('connected');
    setRetryCount(0);
    setIsReconnecting(false);
    
    // Clear any pending retry
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
  }, []);

  const setDisconnected = useCallback((error?: ApiError) => {
    setConnectionState('disconnected');
    
    if (error && onError) {
      onError(error);
    }
  }, [onError]);

  const retry = useCallback(async (): Promise<void> => {
    if (retryCount >= maxRetries) {
      console.warn('Max retry attempts reached');
      setIsReconnecting(false);
      return;
    }

    if (!retryFunctionRef.current) {
      console.warn('No retry function set');
      return;
    }

    setIsReconnecting(true);
    setConnectionState('reconnecting');

    try {
      await retryFunctionRef.current();
      setConnected();
    } catch (error) {
      console.warn(`Retry attempt ${retryCount + 1} failed:`, error);
      setRetryCount(prev => prev + 1);
      
      if (retryCount + 1 < maxRetries) {
        const delay = calculateRetryDelay(retryCount);
        console.log(`Retrying in ${delay}ms...`);
        
        retryTimeoutRef.current = setTimeout(() => {
          retry();
        }, delay);
      } else {
        setIsReconnecting(false);
        setConnectionState('disconnected');
        
        if (error instanceof ApiError && onError) {
          onError(error);
        }
      }
    }
  }, [retryCount, maxRetries, calculateRetryDelay, setConnected, onError]);

  const reset = useCallback(() => {
    setConnectionState('connected');
    setRetryCount(0);
    setIsReconnecting(false);
    
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
  }, []);

  const startAutoRetry = useCallback((retryFunction: () => Promise<void>) => {
    retryFunctionRef.current = retryFunction;
    
    if (connectionState === 'disconnected' && !isReconnecting) {
      retry();
    }
  }, [connectionState, isReconnecting, retry]);

  const stopAutoRetry = useCallback(() => {
    retryFunctionRef.current = null;
    setIsReconnecting(false);
    
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }
  }, []);

  return {
    connectionState,
    retryCount,
    isReconnecting,
    setConnected,
    setDisconnected,
    retry,
    reset,
    startAutoRetry,
    stopAutoRetry,
  };
}

// Network status hook
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

// Combined connection and network status hook
export function useConnectionStatus() {
  const networkStatus = useNetworkStatus();
  const connectionManager = useConnectionManager();

  const isFullyConnected = networkStatus && connectionManager.connectionState === 'connected';
  const hasConnectionIssues = !networkStatus || connectionManager.connectionState !== 'connected';

  return {
    isOnline: networkStatus,
    connectionState: connectionManager.connectionState,
    isFullyConnected,
    hasConnectionIssues,
    isReconnecting: connectionManager.isReconnecting,
    retryCount: connectionManager.retryCount,
    ...connectionManager,
  };
}