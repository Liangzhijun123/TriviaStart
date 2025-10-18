import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';

// Notification types
type NotificationType = 'success' | 'error' | 'warning' | 'info';

type Notification = {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
  persistent?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
};

// Notification state
type NotificationState = {
  notifications: Notification[];
};

// Notification actions
type NotificationAction = 
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'REMOVE_NOTIFICATION'; payload: string }
  | { type: 'CLEAR_ALL' };

// Notification context actions
type NotificationContextActions = {
  addNotification: (notification: Omit<Notification, 'id'>) => string;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  
  // Convenience methods
  success: (title: string, message?: string, options?: Partial<Notification>) => string;
  error: (title: string, message?: string, options?: Partial<Notification>) => string;
  warning: (title: string, message?: string, options?: Partial<Notification>) => string;
  info: (title: string, message?: string, options?: Partial<Notification>) => string;
};

type NotificationContextType = NotificationState & NotificationContextActions;

// Initial state
const initialState: NotificationState = {
  notifications: [],
};

// Reducer
function notificationReducer(state: NotificationState, action: NotificationAction): NotificationState {
  switch (action.type) {
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [...state.notifications, action.payload],
      };
    
    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload),
      };
    
    case 'CLEAR_ALL':
      return {
        ...state,
        notifications: [],
      };
    
    default:
      return state;
  }
}

// Context
const NotificationContext = createContext<NotificationContextType | null>(null);

// Provider
type NotificationProviderProps = {
  children: ReactNode;
};

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [state, dispatch] = useReducer(notificationReducer, initialState);

  // Auto-remove notifications after duration
  useEffect(() => {
    const timers: Record<string, NodeJS.Timeout> = {};

    state.notifications.forEach(notification => {
      if (!notification.persistent && notification.duration !== 0) {
        const duration = notification.duration || 5000; // Default 5 seconds
        
        if (!timers[notification.id]) {
          timers[notification.id] = setTimeout(() => {
            dispatch({ type: 'REMOVE_NOTIFICATION', payload: notification.id });
            delete timers[notification.id];
          }, duration);
        }
      }
    });

    return () => {
      Object.values(timers).forEach(timer => clearTimeout(timer));
    };
  }, [state.notifications]);

  const actions: NotificationContextActions = {
    addNotification: (notification) => {
      const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const fullNotification: Notification = {
        id,
        duration: 5000,
        persistent: false,
        ...notification,
      };
      
      dispatch({ type: 'ADD_NOTIFICATION', payload: fullNotification });
      return id;
    },

    removeNotification: (id) => {
      dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
    },

    clearAll: () => {
      dispatch({ type: 'CLEAR_ALL' });
    },

    success: (title, message, options = {}) => {
      return actions.addNotification({
        type: 'success',
        title,
        ...(message && { message }),
        ...options,
      });
    },

    error: (title, message, options = {}) => {
      return actions.addNotification({
        type: 'error',
        title,
        ...(message && { message }),
        persistent: true, // Errors are persistent by default
        ...options,
      });
    },

    warning: (title, message, options = {}) => {
      return actions.addNotification({
        type: 'warning',
        title,
        ...(message && { message }),
        ...options,
      });
    },

    info: (title, message, options = {}) => {
      return actions.addNotification({
        type: 'info',
        title,
        ...(message && { message }),
        ...options,
      });
    },
  };

  const contextValue: NotificationContextType = {
    ...state,
    ...actions,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
      <NotificationContainer />
    </NotificationContext.Provider>
  );
}

// Hook to use notifications
export function useNotifications(): NotificationContextType {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

// Notification container component
function NotificationContainer() {
  const { notifications, removeNotification } = useNotifications();

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full">
      {notifications.map(notification => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onRemove={() => removeNotification(notification.id)}
        />
      ))}
    </div>
  );
}

// Individual notification item
type NotificationItemProps = {
  notification: Notification;
  onRemove: () => void;
};

function NotificationItem({ notification, onRemove }: NotificationItemProps) {
  const getNotificationStyles = (type: NotificationType) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'info':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return '📢';
    }
  };

  return (
    <div className={`
      border rounded-lg p-4 shadow-lg transition-all duration-300 transform
      ${getNotificationStyles(notification.type)}
      animate-slide-in-right
    `}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          <span className="text-lg">{getIcon(notification.type)}</span>
          <div className="flex-1">
            <h4 className="font-semibold text-sm">{notification.title}</h4>
            {notification.message && (
              <p className="text-sm mt-1 opacity-90">{notification.message}</p>
            )}
            {notification.action && (
              <button
                onClick={notification.action.onClick}
                className="text-sm font-medium underline mt-2 hover:no-underline"
              >
                {notification.action.label}
              </button>
            )}
          </div>
        </div>
        
        {!notification.persistent && (
          <button
            onClick={onRemove}
            className="text-lg opacity-60 hover:opacity-100 transition-opacity ml-2"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}

// Connection status component
type ConnectionStatusProps = {
  isConnected: boolean;
  isReconnecting?: boolean;
  onRetry?: () => void;
};

export function ConnectionStatus({ isConnected, isReconnecting = false, onRetry }: ConnectionStatusProps) {
  if (isConnected) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 bg-red-600 text-white p-2 text-center z-40">
      <div className="flex items-center justify-center space-x-2">
        {isReconnecting ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            <span className="text-sm">Reconnecting...</span>
          </>
        ) : (
          <>
            <span className="text-sm">⚠️ Connection lost</span>
            {onRetry && (
              <button
                onClick={onRetry}
                className="text-sm underline hover:no-underline ml-2"
              >
                Retry
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// Loading states component
type LoadingStateProps = {
  isLoading: boolean;
  message?: string;
  overlay?: boolean;
};

export function LoadingState({ isLoading, message = 'Loading...', overlay = false }: LoadingStateProps) {
  if (!isLoading) {
    return null;
  }

  const content = (
    <div className="flex items-center justify-center space-x-3">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      <span className="text-gray-600">{message}</span>
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-4">
      {content}
    </div>
  );
}