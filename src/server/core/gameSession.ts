import { redis } from '@devvit/web/server';
import { GameRoom, GameState, Question, Player } from '../../shared/types/api';
import { getRoom, updateRoom } from './rooms';
import { selectRandomQuestions } from './questions';

// Game session constants
const QUESTIONS_PER_GAME = 5;
const QUESTION_TIME_LIMIT_MS = 30000; // 30 seconds
const MIN_PLAYERS_TO_START = 2;
const GAME_STATE_KEY_PREFIX = 'gamestate:';

/**
 * Get Redis key for game state
 */
function getGameStateKey(roomId: string): string {
  return `${GAME_STATE_KEY_PREFIX}${roomId}`;
}

/**
 * Initialize game state for a room
 */
export async function initializeGameState(roomId: string): Promise<GameState> {
  const gameState: GameState = {
    roomId,
    currentQuestion: 0,
    questionStartTime: 0,
    timeRemaining: 0,
    playersAnswered: [],
    leaderboard: [],
  };

  const gameStateKey = getGameStateKey(roomId);
  await redis.setex(gameStateKey, 3600, JSON.stringify(gameState)); // 1 hour expiry
  
  return gameState;
}

/**
 * Get current game state for a room
 */
export async function getGameState(roomId: string): Promise<GameState | null> {
  const gameStateKey = getGameStateKey(roomId);
  const stateData = await redis.get(gameStateKey);
  
  if (!stateData) {
    return null;
  }
  
  try {
    return JSON.parse(stateData) as GameState;
  } catch (error) {
    console.error(`Error parsing game state for ${roomId}:`, error);
    return null;
  }
}

/**
 * Update game state in Redis
 */
export async function updateGameState(gameState: GameState): Promise<void> {
  const gameStateKey = getGameStateKey(gameState.roomId);
  await redis.setex(gameStateKey, 3600, JSON.stringify(gameState));
}

/**
 * Check if a game can be started
 */
export function canStartGame(room: GameRoom): { canStart: boolean; reason?: string } {
  if (room.status !== 'waiting') {
    return { canStart: false, reason: 'Game is not in waiting state' };
  }
  
  const connectedPlayers = room.players.filter(p => p.isConnected);
  if (connectedPlayers.length < MIN_PLAYERS_TO_START) {
    return { 
      canStart: false, 
      reason: `Need at least ${MIN_PLAYERS_TO_START} connected players to start (currently ${connectedPlayers.length})` 
    };
  }
  
  return { canStart: true };
}

/**
 * Start a game session
 */
export async function startGame(roomId: string): Promise<{ room: GameRoom; gameState: GameState } | null> {
  const room = await getRoom(roomId);
  
  if (!room) {
    throw new Error('Room not found');
  }
  
  const { canStart, reason } = canStartGame(room);
  if (!canStart) {
    throw new Error(reason || 'Cannot start game');
  }
  
  // Select questions for the game
  const questions = selectRandomQuestions(QUESTIONS_PER_GAME);
  if (questions.length < QUESTIONS_PER_GAME) {
    throw new Error(`Not enough questions available. Need ${QUESTIONS_PER_GAME}, got ${questions.length}`);
  }
  
  // Update room status and add questions
  room.status = 'playing';
  room.startedAt = Date.now();
  room.questions = questions;
  room.currentQuestion = 1; // Start with question 1
  
  // Reset player scores and answers for new game
  room.players.forEach(player => {
    player.score = 0;
    player.answers = [];
  });
  
  await updateRoom(room);
  
  // Initialize game state
  const gameState = await initializeGameState(roomId);
  gameState.currentQuestion = 1;
  gameState.questionStartTime = Date.now();
  gameState.timeRemaining = QUESTION_TIME_LIMIT_MS;
  gameState.playersAnswered = [];
  gameState.leaderboard = room.players.map(player => ({
    username: player.username,
    score: player.score,
    position: 1,
  }));
  
  await updateGameState(gameState);
  
  return { room, gameState };
}

/**
 * Advance to the next question
 */
export async function advanceToNextQuestion(roomId: string): Promise<{ room: GameRoom; gameState: GameState; isGameFinished: boolean }> {
  const room = await getRoom(roomId);
  const gameState = await getGameState(roomId);
  
  if (!room || !gameState) {
    throw new Error('Room or game state not found');
  }
  
  if (room.status !== 'playing') {
    throw new Error('Game is not in playing state');
  }
  
  // Check if we've completed all questions
  if (room.currentQuestion >= QUESTIONS_PER_GAME) {
    // Game is finished
    room.status = 'finished';
    room.finishedAt = Date.now();
    
    // Update final leaderboard
    const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);
    gameState.leaderboard = sortedPlayers.map((player, index) => ({
      username: player.username,
      score: player.score,
      position: index + 1,
    }));
    
    await updateRoom(room);
    await updateGameState(gameState);
    
    return { room, gameState, isGameFinished: true };
  }
  
  // Advance to next question
  room.currentQuestion += 1;
  gameState.currentQuestion = room.currentQuestion;
  gameState.questionStartTime = Date.now();
  gameState.timeRemaining = QUESTION_TIME_LIMIT_MS;
  gameState.playersAnswered = [];
  
  await updateRoom(room);
  await updateGameState(gameState);
  
  return { room, gameState, isGameFinished: false };
}

/**
 * Get current question for the game
 */
export function getCurrentQuestion(room: GameRoom): Question | null {
  if (room.status !== 'playing' || room.currentQuestion < 1 || room.currentQuestion > room.questions.length) {
    return null;
  }
  
  return room.questions[room.currentQuestion - 1] || null;
}

/**
 * Check if question time has expired
 */
export function isQuestionTimeExpired(gameState: GameState): boolean {
  const elapsed = Date.now() - gameState.questionStartTime;
  return elapsed >= QUESTION_TIME_LIMIT_MS;
}

/**
 * Update remaining time for current question
 */
export async function updateQuestionTimer(roomId: string): Promise<GameState | null> {
  const gameState = await getGameState(roomId);
  
  if (!gameState) {
    return null;
  }
  
  const elapsed = Date.now() - gameState.questionStartTime;
  gameState.timeRemaining = Math.max(0, QUESTION_TIME_LIMIT_MS - elapsed);
  
  await updateGameState(gameState);
  return gameState;
}

/**
 * Check if all connected players have answered
 */
export async function haveAllPlayersAnswered(roomId: string): Promise<boolean> {
  const room = await getRoom(roomId);
  const gameState = await getGameState(roomId);
  
  if (!room || !gameState) {
    return false;
  }
  
  const connectedPlayers = room.players.filter(p => p.isConnected);
  return gameState.playersAnswered.length >= connectedPlayers.length;
}

/**
 * Get game session constants
 */
export function getGameSessionConfig() {
  return {
    questionsPerGame: QUESTIONS_PER_GAME,
    questionTimeLimitMs: QUESTION_TIME_LIMIT_MS,
    minPlayersToStart: MIN_PLAYERS_TO_START,
  };
}

/**
 * Reset game session (for play again functionality)
 */
export async function resetGameSession(roomId: string): Promise<GameRoom | null> {
  const room = await getRoom(roomId);
  
  if (!room) {
    return null;
  }
  
  // Reset room to waiting state
  room.status = 'waiting';
  room.currentQuestion = 0;
  room.questions = [];
  room.startedAt = undefined;
  room.finishedAt = undefined;
  
  // Reset all player scores and answers
  room.players.forEach(player => {
    player.score = 0;
    player.answers = [];
  });
  
  await updateRoom(room);
  
  // Clear game state
  const gameStateKey = getGameStateKey(roomId);
  await redis.del(gameStateKey);
  
  return room;
}