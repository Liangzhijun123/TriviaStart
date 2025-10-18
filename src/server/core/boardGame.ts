import { GameRoom, Player, GameState } from '../../shared/types/api';
import { getRoom, updateRoom } from './rooms';
import { selectRandomQuestions } from './questions';
import { postGameResults, updateUserKarma, checkAchievements, sendAchievementNotification } from './redditIntegration';

const BOARD_SIZE = 30;
const WINNING_POSITION = BOARD_SIZE - 1;

/**
 * Initialize board game state for a room
 */
export async function initializeBoardGame(roomId: string): Promise<GameState> {
  const room = await getRoom(roomId);
  if (!room) {
    throw new Error('Room not found');
  }

  // Set first player as current turn
  const currentTurn = room.players[0]?.username || '';

  const gameState: GameState = {
    roomId,
    currentQuestion: 0,
    questionStartTime: Date.now(),
    timeRemaining: 30,
    playersAnswered: [],
    leaderboard: generateLeaderboard(room.players),
    currentTurn,
    diceValue: 1,
    isRolling: false,
    showQuestion: false,
    boardSize: BOARD_SIZE
  };

  return gameState;
}

/**
 * Handle dice roll for a player
 */
export async function rollDice(roomId: string, playerUsername: string): Promise<{ diceValue: number; gameState: GameState }> {
  const room = await getRoom(roomId);
  if (!room) {
    throw new Error('Room not found');
  }

  // Verify it's the player's turn
  const gameState = await getCurrentGameState(roomId);
  if (gameState.currentTurn !== playerUsername) {
    throw new Error('Not your turn');
  }

  // Generate dice value (1-6)
  const diceValue = Math.floor(Math.random() * 6) + 1;

  // Update game state
  const updatedGameState: GameState = {
    ...gameState,
    diceValue,
    isRolling: true,
    showQuestion: false
  };

  // After rolling, show question
  setTimeout(async () => {
    const finalGameState: GameState = {
      ...updatedGameState,
      isRolling: false,
      showQuestion: true
    };
    
    // Store updated state (in a real app, you'd use proper state management)
    await storeGameState(roomId, finalGameState);
  }, 1500);

  await storeGameState(roomId, updatedGameState);

  return { diceValue, gameState: updatedGameState };
}

/**
 * Handle answer submission and board movement
 */
export async function submitAnswerAndMove(
  roomId: string, 
  playerUsername: string, 
  questionId: string, 
  selectedOption: number
): Promise<{
  isCorrect: boolean;
  correctAnswer: number;
  playerScore: number;
  playerPosition: number;
  leaderboard: any[];
  gameState: GameState;
}> {
  const room = await getRoom(roomId);
  if (!room) {
    throw new Error('Room not found');
  }

  const gameState = await getCurrentGameState(roomId);
  const player = room.players.find(p => p.username === playerUsername);
  if (!player) {
    throw new Error('Player not found');
  }

  // Get the question to check answer
  const questions = selectRandomQuestions(1);
  const question = questions[0];
  if (!question) {
    throw new Error('No questions available');
  }
  const isCorrect = selectedOption === question.correctAnswer;

  // Update player score and position
  if (isCorrect) {
    player.score += 1;
    // Move player forward by dice value
    player.position = Math.min(player.position + gameState.diceValue, WINNING_POSITION);
  }

  // Record the answer
  player.answers.push({
    questionId,
    selectedOption,
    submittedAt: Date.now(),
    isCorrect,
    timeToAnswer: Date.now() - gameState.questionStartTime
  });

  // Check for winner
  const winner = player.position >= WINNING_POSITION;
  if (winner) {
    room.status = 'finished';
    room.finishedAt = Date.now();
    
    // Post results to Reddit and update karma
    try {
      await postGameResults(room, player);
      
      // Update karma for all players
      for (const p of room.players) {
        const isWinner = p.username === player.username;
        const position = room.players
          .sort((a, b) => b.position - a.position || b.score - a.score)
          .findIndex(sorted => sorted.username === p.username);
        
        await updateUserKarma(p.username, p.score, position, isWinner);
        
        // Check and award achievements
        const achievements = checkAchievements(p, room);
        for (const achievement of achievements) {
          await sendAchievementNotification(p.username, achievement);
        }
      }
    } catch (error) {
      console.error('Failed to process Reddit integration:', error);
    }
  }

  // Move to next player's turn
  const currentPlayerIndex = room.players.findIndex(p => p.username === gameState.currentTurn);
  const nextPlayerIndex = (currentPlayerIndex + 1) % room.players.length;
  const nextPlayer = room.players[nextPlayerIndex];

  const updatedGameState: GameState = {
    ...gameState,
    currentTurn: winner ? '' : (nextPlayer?.username || ''),
    showQuestion: false,
    diceValue: 1,
    leaderboard: generateLeaderboard(room.players),
    playersAnswered: []
  };

  await updateRoom(room);
  await storeGameState(roomId, updatedGameState);

  return {
    isCorrect,
    correctAnswer: question.correctAnswer,
    playerScore: player.score,
    playerPosition: player.position,
    leaderboard: updatedGameState.leaderboard,
    gameState: updatedGameState
  };
}

/**
 * Generate leaderboard based on board positions and scores
 */
function generateLeaderboard(players: Player[]) {
  return players
    .map(player => ({
      username: player.username,
      score: player.score,
      position: player.position + 1 // Convert to 1-based for display
    }))
    .sort((a, b) => {
      // Sort by board position first, then by score
      if (a.position !== b.position) {
        return b.position - a.position;
      }
      return b.score - a.score;
    })
    .map((player, index) => ({
      ...player,
      position: index + 1 // Leaderboard position
    }));
}

/**
 * Get current game state (placeholder - in real app use proper state management)
 */
async function getCurrentGameState(roomId: string): Promise<GameState> {
  // This is a simplified version - in a real app you'd store this in Redis
  const room = await getRoom(roomId);
  if (!room) {
    throw new Error('Room not found');
  }

  return {
    roomId,
    currentQuestion: room.currentQuestion,
    questionStartTime: Date.now(),
    timeRemaining: 30,
    playersAnswered: [],
    leaderboard: generateLeaderboard(room.players),
    currentTurn: room.players[0]?.username || '',
    diceValue: 1,
    isRolling: false,
    showQuestion: false,
    boardSize: BOARD_SIZE
  };
}

/**
 * Store game state (placeholder - in real app use proper state management)
 */
async function storeGameState(roomId: string, gameState: GameState): Promise<void> {
  // This is a simplified version - in a real app you'd store this in Redis
  // For now, we'll just update the room's currentQuestion field
  const room = await getRoom(roomId);
  if (room) {
    room.currentQuestion = gameState.currentQuestion;
    await updateRoom(room);
  }
}

/**
 * Check if game is finished
 */
export function isGameFinished(players: Player[]): boolean {
  return players.some(player => player.position >= WINNING_POSITION);
}

/**
 * Get winner
 */
export function getWinner(players: Player[]): Player | null {
  return players.find(player => player.position >= WINNING_POSITION) || null;
}