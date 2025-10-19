import { 
  GameRoom, 
  CreateRoomRequest, 
  JoinRoomRequest, 
  GameResult,
  KiroAPI 
} from '../../shared/types/multiplayer';



class KiroAPIService implements KiroAPI {
  private stateChangeCallbacks: Map<string, ((state: any) => void)[]> = new Map();

  async createRoom(request: CreateRoomRequest): Promise<GameRoom> {
    try {
      const response = await fetch('/api/kiro/rooms/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log('🎮 Kiro API: Room created', data.room);
      
      return data.room;
    } catch (error) {
      console.error('Error creating room:', error);
      throw error;
    }
  }

  async joinRoom(request: JoinRoomRequest): Promise<GameRoom> {
    try {
      const response = await fetch('/api/kiro/rooms/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log('👥 Kiro API: Player joined room', data.room);
      
      // Notify state change listeners
      this.notifyStateChange(data.room.id, data.room);
      
      return data.room;
    } catch (error) {
      console.error('Error joining room:', error);
      throw error;
    }
  }

  async leaveRoom(roomId: string, playerId: string): Promise<void> {
    try {
      const response = await fetch(`/api/kiro/rooms/${roomId}/leave/${playerId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      console.log('👋 Kiro API: Player left room', { playerId, roomId });
      
      // Notify state change listeners
      this.notifyStateChange(roomId, null);
    } catch (error) {
      console.error('Error leaving room:', error);
      throw error;
    }
  }

  async getRooms(): Promise<GameRoom[]> {
    try {
      const response = await fetch('/api/kiro/rooms', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log('📋 Kiro API: Fetched public rooms', data.rooms.length);
      return data.rooms;
    } catch (error) {
      console.error('Error fetching rooms:', error);
      throw error;
    }
  }

  async syncState(roomId: string, state: any): Promise<void> {
    try {
      const response = await fetch(`/api/kiro/rooms/${roomId}/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(state),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      console.log('🔄 Kiro API: State synced', { roomId, state });
      
      // Notify state change listeners
      this.notifyStateChange(roomId, state);
    } catch (error) {
      console.error('Error syncing state:', error);
      throw error;
    }
  }

  onStateChange(roomId: string, callback: (state: any) => void): void {
    if (!this.stateChangeCallbacks.has(roomId)) {
      this.stateChangeCallbacks.set(roomId, []);
    }
    this.stateChangeCallbacks.get(roomId)!.push(callback);
    console.log('👂 Kiro API: State change listener added for room', roomId);
  }

  async postGameResult(result: GameResult): Promise<void> {
    try {
      const response = await fetch('/api/kiro/games/results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(result),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Kiro API: Game result posted', data.result);
    } catch (error) {
      console.error('Error posting game result:', error);
      throw error;
    }
  }

  private notifyStateChange(roomId: string, state: any): void {
    const callbacks = this.stateChangeCallbacks.get(roomId);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(state);
        } catch (error) {
          console.error('Error in state change callback:', error);
        }
      });
    }
  }

  // Utility method to simulate game completion (for testing)
  async simulateGameEnd(roomId: string, winnerId: string): Promise<void> {
    try {
      const response = await fetch(`/api/kiro/games/${roomId}/simulate-end`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ winnerId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      console.log('🎮 Kiro API: Game simulation completed');
    } catch (error) {
      console.error('Error simulating game end:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const kiroAPI = new KiroAPIService();
export default kiroAPI;