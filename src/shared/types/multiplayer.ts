// Multiplayer Game Types
export type RoomType = 'public' | 'private';
export type RoomStatus = 'waiting' | 'active' | 'finished';
export type Theme = 'light' | 'dark';

export interface Player {
  id: string;
  username: string;
  avatar: string;
  isHost: boolean;
  joinedAt: number;
  isConnected: boolean;
}

export interface GameRoom {
  id: string;
  name: string;
  type: RoomType;
  code?: string | undefined; // For private rooms
  host: Player;
  players: Player[];
  maxPlayers: number;
  status: RoomStatus;
  createdAt: number;
  startedAt?: number | undefined;
  finishedAt?: number | undefined;
  winner?: Player | undefined;
}

export interface CreateRoomRequest {
  username: string;
  roomName: string;
  type: RoomType;
  maxPlayers?: number;
}

export interface JoinRoomRequest {
  username: string;
  roomId?: string;
  roomCode?: string;
}

export interface GameResult {
  roomId: string;
  winner: Player;
  players: Player[];
  finalScores: Record<string, number>;
  gameEndedAt: number;
}

// Kiro API placeholder interfaces
export interface KiroAPI {
  createRoom: (request: CreateRoomRequest) => Promise<GameRoom>;
  joinRoom: (request: JoinRoomRequest) => Promise<GameRoom>;
  leaveRoom: (roomId: string, playerId: string) => Promise<void>;
  getRooms: () => Promise<GameRoom[]>;
  syncState: (roomId: string, state: any) => Promise<void>;
  onStateChange: (roomId: string, callback: (state: any) => void) => void;
  postGameResult: (result: GameResult) => Promise<void>;
}