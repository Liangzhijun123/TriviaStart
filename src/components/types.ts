// Game Types for Subreddit Showdown
export interface Player {
  id: string;
  username: string;
  avatar: string;
  position: number;
  score: number;
  color: string;
  isCurrentTurn: boolean;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface GameRoom {
  id: string;
  name: string;
  players: Player[];
  maxPlayers: number;
  status: 'waiting' | 'playing' | 'finished';
  currentQuestion?: Question;
}

export interface GameState {
  currentPlayer: string;
  diceValue: number;
  isRolling: boolean;
  showQuestion: boolean;
  boardSize: number;
  winner?: Player;
}

export interface TileData {
  id: number;
  type: 'start' | 'normal' | 'special' | 'finish';
  category: string;
  color: string;
  icon: string;
}