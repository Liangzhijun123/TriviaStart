import {
  GameState,
  PollResponse,
  LeaderboardResponse,
  PlayerStatusResponse,
  ErrorResponse,
  CreateRoomRequest,
  CreateRoomResponse,
  JoinRoomRequest,
  JoinRoomResponse,
  StartGameResponse,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
  QuestionResponse,
  GameStatusResponse,
  RoomListResponse,
} from '../../shared/types/api';

// Base API configuration
const API_BASE = '';
const DEFAULT_TIMEOUT = 10000;
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

// API Error class
export class ApiError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Retry utility function
async function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Generic API request function with retry logic
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  retryCount = 0
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT);

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorData: ErrorResponse;
      try {
        errorData = await response.json();
      } catch {
        throw new ApiError(
          `HTTP ${response.status}: ${response.statusText}`,
          'HTTP_ERROR',
          response.status
        );
      }

      throw new ApiError(
        errorData.message,
        errorData.code,
        response.status,
        errorData.details
      );
    }

    // Validate response structure
    const data = await response.json();
    if (data && typeof data === 'object' && 'status' in data) {
      if (data.status === 'error') {
        throw new ApiError(
          data.message || 'Server returned error status',
          data.code || 'SERVER_ERROR',
          response.status,
          data.details
        );
      }
    }

    return data;
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error instanceof ApiError) {
      // Retry on network errors or server errors (5xx), but not client errors (4xx)
      if (retryCount < MAX_RETRIES && (error.status === 0 || error.status >= 500)) {
        console.warn(`API request failed, retrying (${retryCount + 1}/${MAX_RETRIES}):`, error.message);
        await delay(RETRY_DELAY * Math.pow(2, retryCount)); // Exponential backoff
        return apiRequest<T>(endpoint, options, retryCount + 1);
      }
      throw error;
    }
    
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('Request timeout', 'TIMEOUT', 408);
    }
    
    // Retry on network errors
    if (retryCount < MAX_RETRIES) {
      console.warn(`Network error, retrying (${retryCount + 1}/${MAX_RETRIES}):`, error);
      await delay(RETRY_DELAY * Math.pow(2, retryCount));
      return apiRequest<T>(endpoint, options, retryCount + 1);
    }
    
    throw new ApiError(
      error instanceof Error ? error.message : 'Unknown error',
      'NETWORK_ERROR',
      0
    );
  }
}

// Room Management API
export const roomApi = {
  async listRooms(): Promise<RoomListResponse> {
    const response = await apiRequest<RoomListResponse>('/api/rooms');
    return {
      ...response,
      rooms: responseTransform.transformRoomList(response.rooms),
    };
  },

  async createRoom(request: CreateRoomRequest): Promise<CreateRoomResponse> {
    const validatedUsername = requestValidation.validateUsername(request.playerUsername);
    return apiRequest<CreateRoomResponse>('/api/rooms/create', {
      method: 'POST',
      body: JSON.stringify({
        ...request,
        playerUsername: validatedUsername,
      }),
    });
  },

  async joinRoom(roomId: string, request: JoinRoomRequest): Promise<JoinRoomResponse> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    const validatedUsername = requestValidation.validateUsername(request.playerUsername);
    
    return apiRequest<JoinRoomResponse>(`/api/rooms/${validatedRoomId}/join`, {
      method: 'POST',
      body: JSON.stringify({
        ...request,
        roomId: validatedRoomId,
        playerUsername: validatedUsername,
      }),
    });
  },

  async leaveRoom(roomId: string, playerUsername: string): Promise<void> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    const validatedUsername = requestValidation.validateUsername(playerUsername);
    
    await apiRequest(`/api/rooms/${validatedRoomId}/leave`, {
      method: 'POST',
      body: JSON.stringify({ 
        roomId: validatedRoomId,
        playerUsername: validatedUsername 
      }),
    });
  },
};

// Game Flow API
export const gameApi = {
  async startGame(roomId: string): Promise<StartGameResponse> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    
    const response = await apiRequest<StartGameResponse>(`/api/game/${validatedRoomId}/start`, {
      method: 'POST',
      body: JSON.stringify({ roomId: validatedRoomId }),
    });
    
    return {
      ...response,
      gameState: responseTransform.transformGameState(response.gameState),
    };
  },

  async getGameStatus(roomId: string): Promise<GameStatusResponse> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    
    const response = await apiRequest<GameStatusResponse>(`/api/game/${validatedRoomId}/status`);
    
    return {
      ...response,
      gameState: responseTransform.transformGameState(response.gameState),
    };
  },

  async getCurrentQuestion(roomId: string): Promise<QuestionResponse> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    return apiRequest<QuestionResponse>(`/api/game/${validatedRoomId}/question`);
  },

  async submitAnswer(roomId: string, request: SubmitAnswerRequest): Promise<SubmitAnswerResponse> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    const validatedUsername = requestValidation.validateUsername(request.playerUsername);
    requestValidation.validateAnswerSubmission(request.questionId, request.selectedOption);
    
    return apiRequest<SubmitAnswerResponse>(`/api/game/${validatedRoomId}/answer`, {
      method: 'POST',
      body: JSON.stringify({
        ...request,
        roomId: validatedRoomId,
        playerUsername: validatedUsername,
        submittedAt: request.submittedAt || Date.now(),
      }),
    });
  },

  async getLeaderboard(roomId: string): Promise<LeaderboardResponse> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    return apiRequest<LeaderboardResponse>(`/api/leaderboard/${validatedRoomId}`);
  },

  async getPlayerStatus(roomId: string): Promise<PlayerStatusResponse> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    return apiRequest<PlayerStatusResponse>(`/api/players/${validatedRoomId}`);
  },

  async sendHeartbeat(roomId: string, playerUsername: string): Promise<void> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    const validatedUsername = requestValidation.validateUsername(playerUsername);
    
    await apiRequest(`/api/players/${validatedRoomId}/heartbeat`, {
      method: 'POST',
      body: JSON.stringify({ 
        playerUsername: validatedUsername 
      }),
    });
  },

  // Board Game API Methods
  async rollDice(roomId: string, playerUsername: string): Promise<{ diceValue: number; gameState: any }> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    const validatedUsername = requestValidation.validateUsername(playerUsername);
    
    const response = await apiRequest<{ status: 'success'; diceValue: number; gameState: any }>(`/api/game/${validatedRoomId}/roll`, {
      method: 'POST',
      body: JSON.stringify({ 
        playerUsername: validatedUsername 
      }),
    });
    
    return {
      diceValue: response.diceValue,
      gameState: response.gameState,
    };
  },

  async submitBoardAnswer(roomId: string, request: SubmitAnswerRequest): Promise<SubmitAnswerResponse> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    const validatedUsername = requestValidation.validateUsername(request.playerUsername);
    requestValidation.validateAnswerSubmission(request.questionId, request.selectedOption);
    
    return apiRequest<SubmitAnswerResponse>(`/api/game/${validatedRoomId}/board-answer`, {
      method: 'POST',
      body: JSON.stringify({
        ...request,
        roomId: validatedRoomId,
        playerUsername: validatedUsername,
        submittedAt: request.submittedAt || Date.now(),
      }),
    });
  },
};

// Real-time Polling API
export const pollingApi = {
  async poll(
    roomId: string,
    lastUpdate: number = 0,
    timeout: number = 5000
  ): Promise<PollResponse> {
    const validatedRoomId = requestValidation.validateRoomId(roomId);
    const params = new URLSearchParams({
      lastUpdate: Math.max(0, lastUpdate).toString(),
      timeout: Math.min(Math.max(1000, timeout), 25000).toString(), // Clamp between 1s and 25s
    });
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout + 2000);
    
    try {
      const response = await apiRequest<PollResponse>(`/api/game/${validatedRoomId}/poll?${params}`, {
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      return {
        ...response,
        gameState: response.gameState ? responseTransform.transformGameState(response.gameState) : response.gameState,
      };
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  },
};

// Polling Manager Class
export class PollingManager {
  private intervalId: number | null = null;
  private heartbeatIntervalId: number | null = null;
  private isPolling = false;
  private lastUpdate = 0;
  private pollInterval = 1000; // 1 second
  private heartbeatInterval = 15000; // 15 seconds
  private onUpdateCallback: ((data: PollResponse) => void) | undefined;
  private onErrorCallback: ((error: ApiError) => void) | undefined;
  private roomId: string;
  private playerUsername: string | undefined;

  constructor(roomId: string, playerUsername?: string) {
    this.roomId = roomId;
    this.playerUsername = playerUsername;
  }

  // Start polling with optimistic updates
  start(
    onUpdate: (data: PollResponse) => void,
    onError?: (error: ApiError) => void
  ): void {
    if (this.isPolling) {
      this.stop();
    }

    this.onUpdateCallback = onUpdate;
    this.onErrorCallback = onError;
    this.isPolling = true;
    this.lastUpdate = Date.now();

    // Start immediate poll
    this.poll();

    // Set up interval polling
    this.intervalId = window.setInterval(() => {
      if (this.isPolling) {
        this.poll();
      }
    }, this.pollInterval);

    // Start heartbeat if player username is provided
    if (this.playerUsername) {
      this.startHeartbeat();
    }
  }

  // Stop polling
  stop(): void {
    this.isPolling = false;
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.stopHeartbeat();
  }

  // Update polling interval
  setInterval(interval: number): void {
    this.pollInterval = Math.max(500, interval); // Minimum 500ms
    if (this.isPolling) {
      this.stop();
      this.start(this.onUpdateCallback!, this.onErrorCallback);
    }
  }

  // Manual poll trigger
  async triggerPoll(): Promise<void> {
    if (this.isPolling) {
      await this.poll();
    }
  }

  // Internal poll method
  private async poll(): Promise<void> {
    try {
      const response = await pollingApi.poll(this.roomId, this.lastUpdate);
      
      if (response.hasUpdates && this.onUpdateCallback) {
        this.lastUpdate = response.timestamp;
        this.onUpdateCallback(response);
      }
    } catch (error) {
      if (this.onErrorCallback && error instanceof ApiError) {
        this.onErrorCallback(error);
      } else {
        console.error('Polling error:', error);
      }
    }
  }

  // Start heartbeat
  private startHeartbeat(): void {
    if (!this.playerUsername) return;

    // Send initial heartbeat
    this.sendHeartbeat();

    // Set up interval heartbeat
    this.heartbeatIntervalId = window.setInterval(() => {
      if (this.isPolling && this.playerUsername) {
        this.sendHeartbeat();
      }
    }, this.heartbeatInterval);
  }

  // Stop heartbeat
  private stopHeartbeat(): void {
    if (this.heartbeatIntervalId !== null) {
      clearInterval(this.heartbeatIntervalId);
      this.heartbeatIntervalId = null;
    }
  }

  // Send heartbeat
  private async sendHeartbeat(): Promise<void> {
    if (!this.playerUsername) return;

    try {
      await gameApi.sendHeartbeat(this.roomId, this.playerUsername);
    } catch (error) {
      console.warn('Heartbeat failed:', error);
    }
  }

  // Update player username for heartbeat
  setPlayerUsername(username: string): void {
    this.playerUsername = username;
    if (this.isPolling) {
      this.stopHeartbeat();
      this.startHeartbeat();
    }
  }

  // Get current status
  getStatus(): { 
    isPolling: boolean; 
    interval: number; 
    lastUpdate: number;
    hasHeartbeat: boolean;
  } {
    return {
      isPolling: this.isPolling,
      interval: this.pollInterval,
      lastUpdate: this.lastUpdate,
      hasHeartbeat: this.heartbeatIntervalId !== null,
    };
  }
}

// Request validation utilities
export const requestValidation = {
  validateUsername(username: string): string {
    if (!username || typeof username !== 'string') {
      throw new ApiError('Username is required', 'INVALID_USERNAME', 400);
    }
    const trimmed = username.trim();
    if (trimmed.length === 0) {
      throw new ApiError('Username cannot be empty', 'INVALID_USERNAME', 400);
    }
    if (trimmed.length > 20) {
      throw new ApiError('Username must be 20 characters or less', 'INVALID_USERNAME', 400);
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
      throw new ApiError('Username can only contain letters, numbers, underscores, and hyphens', 'INVALID_USERNAME', 400);
    }
    return trimmed;
  },

  validateRoomId(roomId: string): string {
    if (!roomId || typeof roomId !== 'string') {
      throw new ApiError('Room ID is required', 'INVALID_ROOM_ID', 400);
    }
    const trimmed = roomId.trim();
    if (trimmed.length === 0) {
      throw new ApiError('Room ID cannot be empty', 'INVALID_ROOM_ID', 400);
    }
    return trimmed;
  },

  validateAnswerSubmission(questionId: string, selectedOption: number): void {
    if (!questionId || typeof questionId !== 'string') {
      throw new ApiError('Question ID is required', 'INVALID_QUESTION_ID', 400);
    }
    if (typeof selectedOption !== 'number' || selectedOption < 0 || selectedOption > 3) {
      throw new ApiError('Selected option must be a number between 0 and 3', 'INVALID_ANSWER_OPTION', 400);
    }
  },
};

// Response transformation utilities
export const responseTransform = {
  transformGameState(gameState: GameState): GameState {
    return {
      ...gameState,
      // Ensure arrays are always arrays
      playersAnswered: Array.isArray(gameState.playersAnswered) ? gameState.playersAnswered : [],
      leaderboard: Array.isArray(gameState.leaderboard) ? gameState.leaderboard : [],
      // Ensure numbers are valid
      currentQuestion: Math.max(0, gameState.currentQuestion || 0),
      questionStartTime: gameState.questionStartTime || 0,
      timeRemaining: Math.max(0, gameState.timeRemaining || 0),
    };
  },

  transformRoomList(rooms: any[]): any[] {
    if (!Array.isArray(rooms)) return [];
    return rooms.filter(room => 
      room && 
      typeof room.id === 'string' && 
      typeof room.playerCount === 'number' &&
      typeof room.status === 'string'
    );
  },
};

// State reconciliation utilities
export const stateUtils = {
  // Merge server state with optimistic client state
  reconcileGameState(
    serverState: GameState,
    clientState: Partial<GameState>
  ): GameState {
    return {
      ...serverState,
      // Server state always takes precedence for critical fields
      roomId: serverState.roomId,
      currentQuestion: serverState.currentQuestion,
      questionStartTime: serverState.questionStartTime,
      timeRemaining: serverState.timeRemaining,
      leaderboard: serverState.leaderboard,
      // Merge player answered status (client might have optimistic updates)
      playersAnswered: [
        ...new Set([
          ...serverState.playersAnswered,
          ...(clientState.playersAnswered || []),
        ]),
      ],
    };
  },

  // Check if game state has meaningful changes
  hasSignificantChanges(
    oldState: GameState | null,
    newState: GameState
  ): boolean {
    if (!oldState) return true;

    return (
      oldState.currentQuestion !== newState.currentQuestion ||
      oldState.questionStartTime !== newState.questionStartTime ||
      oldState.playersAnswered.length !== newState.playersAnswered.length ||
      oldState.leaderboard.length !== newState.leaderboard.length ||
      JSON.stringify(oldState.leaderboard) !== JSON.stringify(newState.leaderboard)
    );
  },
};

// Export all APIs
export default {
  room: roomApi,
  game: gameApi,
  polling: pollingApi,
  PollingManager,
  stateUtils,
  requestValidation,
  responseTransform,
  ApiError,
};