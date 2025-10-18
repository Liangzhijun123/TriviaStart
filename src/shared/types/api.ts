// Core Game Models
export type GameRoom = {
  id: string;
  players: Player[];
  status: 'waiting' | 'playing' | 'finished';
  currentQuestion: number;
  questions: Question[];
  createdAt: number;
  startedAt?: number;
  finishedAt?: number;
};

export type Player = {
  username: string;
  score: number;
  position: number; // Board position (0-based)
  answers: Answer[];
  joinedAt: number;
  isConnected: boolean;
};

export type Question = {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
};

export type Answer = {
  questionId: string;
  selectedOption: number;
  submittedAt: number;
  isCorrect: boolean;
  timeToAnswer: number;
};

export type GameState = {
  roomId: string;
  currentQuestion: number;
  questionStartTime: number;
  timeRemaining: number;
  playersAnswered: string[];
  leaderboard: PlayerScore[];
  currentTurn: string; // Username of current player
  diceValue: number;
  isRolling: boolean;
  showQuestion: boolean;
  boardSize: number;
};

export type PlayerScore = {
  username: string;
  score: number;
  position: number;
};

// API Request Types
export type CreateRoomRequest = {
  playerUsername: string;
};

export type JoinRoomRequest = {
  roomId: string;
  playerUsername: string;
};

export type LeaveRoomRequest = {
  roomId: string;
  playerUsername: string;
};

export type StartGameRequest = {
  roomId: string;
};

export type SubmitAnswerRequest = {
  roomId: string;
  playerUsername: string;
  questionId: string;
  selectedOption: number;
  submittedAt: number;
};

export type RollDiceRequest = {
  roomId: string;
  playerUsername: string;
};

// API Response Types
export type RoomListResponse = {
  status: 'success';
  rooms: GameRoomSummary[];
};

export type GameRoomSummary = {
  id: string;
  playerCount: number;
  status: 'waiting' | 'playing' | 'finished';
  createdAt: number;
};

export type CreateRoomResponse = {
  status: 'success';
  room: GameRoom;
};

export type JoinRoomResponse = {
  status: 'success';
  room: GameRoom;
};

export type LeaveRoomResponse = {
  status: 'success';
  message: string;
};

export type GameStatusResponse = {
  status: 'success';
  gameState: GameState;
  room: GameRoom;
};

export type StartGameResponse = {
  status: 'success';
  gameState: GameState;
};

export type QuestionResponse = {
  status: 'success';
  question: Question;
  timeRemaining: number;
};

export type SubmitAnswerResponse = {
  status: 'success';
  isCorrect: boolean;
  correctAnswer: number;
  playerScore: number;
  playerPosition: number;
  leaderboard: PlayerScore[];
};

export type RollDiceResponse = {
  status: 'success';
  diceValue: number;
  gameState: GameState;
};

export type LeaderboardResponse = {
  status: 'success';
  leaderboard: PlayerScore[];
};

export type PlayerStatusResponse = {
  status: 'success';
  players: PlayerStatus[];
};

export type PlayerStatus = {
  username: string;
  isConnected: boolean;
  hasAnswered: boolean;
  score: number;
  joinedAt: number;
};

export type PollResponse = {
  status: 'success';
  gameState: GameState;
  room?: GameRoom;
  hasUpdates: boolean;
  timestamp: number;
};

export type RandomQuestionResponse = {
  status: 'success';
  question: Question;
  totalAvailable: number;
};

export type QuestionStatsResponse = {
  status: 'success';
  stats: {
    total: number;
    byCategory: Record<string, number>;
    byDifficulty: Record<string, number>;
    categories: string[];
  };
};

// Error Response Type
export type ErrorResponse = {
  status: 'error';
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

// Legacy API Response Types (for existing endpoints)
export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

// Union type for all possible API responses
export type ApiResponse = 
  | RoomListResponse
  | CreateRoomResponse
  | JoinRoomResponse
  | LeaveRoomResponse
  | GameStatusResponse
  | StartGameResponse
  | QuestionResponse
  | SubmitAnswerResponse
  | LeaderboardResponse
  | PollResponse
  | RandomQuestionResponse
  | QuestionStatsResponse
  | InitResponse
  | IncrementResponse
  | DecrementResponse
  | ErrorResponse;
