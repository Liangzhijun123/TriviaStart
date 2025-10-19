import express from 'express';
import {
  InitResponse,
  IncrementResponse,
  DecrementResponse,
  RandomQuestionResponse,
  QuestionStatsResponse,
  ErrorResponse,
  RoomListResponse,
  CreateRoomResponse,
  JoinRoomResponse,
  LeaveRoomResponse,
  CreateRoomRequest,
  JoinRoomRequest,
  LeaveRoomRequest,
  StartGameRequest,
  StartGameResponse,
  GameStatusResponse,
  QuestionResponse,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
  LeaderboardResponse,
  PlayerStatusResponse,
  PollResponse,
} from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';
import { selectRandomQuestions, getQuestionStats, getAvailableCategories } from './core/questions';
import { 
  createRoom, 
  getActiveRooms, 
  joinRoom, 
  leaveRoom, 
  cleanupExpiredRooms,
  getRoom,
  updateRoom,
  updatePlayerHeartbeat,
  checkPlayerConnections
} from './core/rooms';
import {
  startGame,
  getGameState,
  updateGameState,
  getCurrentQuestion,
  updateQuestionTimer
} from './core/gameSession';
import {
  createAnswerRecord,
  updatePlayerScore,
  generateLeaderboard,
  hasPlayerAnsweredQuestion
} from './core/scoring';
import { rollDice, submitAnswerAndMove, initializeBoardGame } from './core/boardGame';
import {
  createRoom as createKiroRoom,
  joinRoom as joinKiroRoom,
  leaveRoom as leaveKiroRoom,
  getRooms as getKiroRooms,
  syncState as syncKiroState,
  postGameResult as postKiroGameResult,
  simulateGameEnd as simulateKiroGameEnd
} from './api/kiroMultiplayer';
import {
  submitQuestion,
  getCustomQuestions,
  voteOnQuestion,
  reportQuestion,
  moderateQuestion,
  getQuestionReports,
  resolveReport,
  getApprovedQuestions,
  getUserStats
} from './api/customQuestions';
import {
  createRoom as kiroCreateRoom,
  joinRoom as kiroJoinRoom,
  leaveRoom as kiroLeaveRoom,
  getRooms as kiroGetRooms,
  syncState as kiroSyncState,
  postGameResult as kiroPostGameResult
} from './api/kiroAPI';

const app = express();

// Middleware for JSON body parsing
app.use(express.json());
// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));
// Middleware for plain text body parsing
app.use(express.text());

const router = express.Router();

// Room Management API Endpoints

/**
 * GET /api/rooms - List available game rooms
 */
router.get<{}, RoomListResponse | ErrorResponse>(
  '/api/rooms',
  async (_req, res): Promise<void> => {
    try {
      // Clean up expired rooms before listing
      await cleanupExpiredRooms();
      
      const rooms = await getActiveRooms();
      
      res.json({
        status: 'success',
        rooms,
      });
    } catch (error) {
      console.error('Error listing rooms:', error);
      res.status(500).json({
        status: 'error',
        code: 'ROOM_LIST_ERROR',
        message: 'Failed to retrieve room list',
      });
    }
  }
);

/**
 * POST /api/rooms/create - Create a new game room
 */
router.post<{}, CreateRoomResponse | ErrorResponse, CreateRoomRequest>(
  '/api/rooms/create',
  async (req, res): Promise<void> => {
    try {
      const { playerUsername } = req.body;
      
      if (!playerUsername || typeof playerUsername !== 'string' || playerUsername.trim().length === 0) {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_USERNAME',
          message: 'Valid player username is required',
        });
        return;
      }
      
      const room = await createRoom(playerUsername.trim());
      
      res.status(201).json({
        status: 'success',
        room,
      });
    } catch (error) {
      console.error('Error creating room:', error);
      res.status(500).json({
        status: 'error',
        code: 'ROOM_CREATION_ERROR',
        message: error instanceof Error ? error.message : 'Failed to create room',
      });
    }
  }
);

/**
 * POST /api/rooms/{roomId}/join - Join a specific room
 */
router.post<{ roomId: string }, JoinRoomResponse | ErrorResponse, JoinRoomRequest>(
  '/api/rooms/:roomId/join',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      const { playerUsername } = req.body;
      
      if (!playerUsername || typeof playerUsername !== 'string' || playerUsername.trim().length === 0) {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_USERNAME',
          message: 'Valid player username is required',
        });
        return;
      }
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      const room = await joinRoom(roomId, playerUsername.trim());
      
      if (!room) {
        res.status(404).json({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        });
        return;
      }
      
      res.json({
        status: 'success',
        room,
      });
    } catch (error) {
      console.error('Error joining room:', error);
      
      if (error instanceof Error) {
        if (error.message.includes('Room not found')) {
          res.status(404).json({
            status: 'error',
            code: 'ROOM_NOT_FOUND',
            message: error.message,
          });
          return;
        }
        
        if (error.message.includes('game is already in progress') || error.message.includes('finished')) {
          res.status(409).json({
            status: 'error',
            code: 'GAME_IN_PROGRESS',
            message: error.message,
          });
          return;
        }
        
        if (error.message.includes('Room is full')) {
          res.status(409).json({
            status: 'error',
            code: 'ROOM_FULL',
            message: error.message,
          });
          return;
        }
      }
      
      res.status(500).json({
        status: 'error',
        code: 'JOIN_ROOM_ERROR',
        message: error instanceof Error ? error.message : 'Failed to join room',
      });
    }
  }
);

/**
 * POST /api/rooms/{roomId}/leave - Leave a specific room
 */
router.post<{ roomId: string }, LeaveRoomResponse | ErrorResponse, LeaveRoomRequest>(
  '/api/rooms/:roomId/leave',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      const { playerUsername } = req.body;
      
      if (!playerUsername || typeof playerUsername !== 'string' || playerUsername.trim().length === 0) {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_USERNAME',
          message: 'Valid player username is required',
        });
        return;
      }
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      const room = await leaveRoom(roomId, playerUsername.trim());
      
      if (!room) {
        res.status(404).json({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        });
        return;
      }
      
      res.json({
        status: 'success',
        message: `Player ${playerUsername} left the room successfully`,
      });
    } catch (error) {
      console.error('Error leaving room:', error);
      res.status(500).json({
        status: 'error',
        code: 'LEAVE_ROOM_ERROR',
        message: error instanceof Error ? error.message : 'Failed to leave room',
      });
    }
  }
);

// Game Flow API Endpoints

/**
 * POST /api/game/{roomId}/start - Start a game session
 */
router.post<{ roomId: string }, StartGameResponse | ErrorResponse, StartGameRequest>(
  '/api/game/:roomId/start',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      const result = await startGame(roomId);
      
      if (!result) {
        res.status(404).json({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        });
        return;
      }
      
      res.json({
        status: 'success',
        gameState: result.gameState,
      });
    } catch (error) {
      console.error('Error starting game:', error);
      
      if (error instanceof Error) {
        if (error.message.includes('Room not found')) {
          res.status(404).json({
            status: 'error',
            code: 'ROOM_NOT_FOUND',
            message: error.message,
          });
          return;
        }
        
        if (error.message.includes('Cannot start game') || error.message.includes('Need at least')) {
          res.status(400).json({
            status: 'error',
            code: 'CANNOT_START_GAME',
            message: error.message,
          });
          return;
        }
        
        if (error.message.includes('Not enough questions')) {
          res.status(500).json({
            status: 'error',
            code: 'INSUFFICIENT_QUESTIONS',
            message: error.message,
          });
          return;
        }
      }
      
      res.status(500).json({
        status: 'error',
        code: 'START_GAME_ERROR',
        message: error instanceof Error ? error.message : 'Failed to start game',
      });
    }
  }
);

/**
 * GET /api/game/{roomId}/question - Get current question
 */
router.get<{ roomId: string }, QuestionResponse | ErrorResponse>(
  '/api/game/:roomId/question',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      const room = await getRoom(roomId);
      if (!room) {
        res.status(404).json({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        });
        return;
      }
      
      if (room.status !== 'playing') {
        res.status(400).json({
          status: 'error',
          code: 'GAME_NOT_PLAYING',
          message: 'Game is not currently in progress',
        });
        return;
      }
      
      const question = getCurrentQuestion(room);
      if (!question) {
        res.status(404).json({
          status: 'error',
          code: 'NO_CURRENT_QUESTION',
          message: 'No current question available',
        });
        return;
      }
      
      // Update and get current time remaining
      const gameState = await updateQuestionTimer(roomId);
      const timeRemaining = gameState?.timeRemaining || 0;
      
      res.json({
        status: 'success',
        question,
        timeRemaining,
      });
    } catch (error) {
      console.error('Error getting current question:', error);
      res.status(500).json({
        status: 'error',
        code: 'GET_QUESTION_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get current question',
      });
    }
  }
);

/**
 * POST /api/game/{roomId}/answer - Submit answer for current question
 */
router.post<{ roomId: string }, SubmitAnswerResponse | ErrorResponse, SubmitAnswerRequest>(
  '/api/game/:roomId/answer',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      const { playerUsername, questionId, selectedOption, submittedAt } = req.body;
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      if (!playerUsername || typeof playerUsername !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_USERNAME',
          message: 'Valid player username is required',
        });
        return;
      }
      
      if (typeof selectedOption !== 'number' || typeof submittedAt !== 'number') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ANSWER_DATA',
          message: 'Valid selected option and submission time are required',
        });
        return;
      }
      
      const room = await getRoom(roomId);
      if (!room) {
        res.status(404).json({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        });
        return;
      }
      
      if (room.status !== 'playing') {
        res.status(400).json({
          status: 'error',
          code: 'GAME_NOT_PLAYING',
          message: 'Game is not currently in progress',
        });
        return;
      }
      
      // Find the player
      const player = room.players.find(p => p.username === playerUsername);
      if (!player) {
        res.status(404).json({
          status: 'error',
          code: 'PLAYER_NOT_FOUND',
          message: 'Player not found in room',
        });
        return;
      }
      
      // Get current question
      const question = getCurrentQuestion(room);
      if (!question) {
        res.status(400).json({
          status: 'error',
          code: 'NO_CURRENT_QUESTION',
          message: 'No current question available',
        });
        return;
      }
      
      // Verify question ID matches
      if (question.id !== questionId) {
        res.status(400).json({
          status: 'error',
          code: 'QUESTION_MISMATCH',
          message: 'Question ID does not match current question',
        });
        return;
      }
      
      // Check if player has already answered this question
      if (hasPlayerAnsweredQuestion(player, questionId)) {
        res.status(409).json({
          status: 'error',
          code: 'ALREADY_ANSWERED',
          message: 'Player has already answered this question',
        });
        return;
      }
      
      // Get game state for timing validation
      const gameState = await getGameState(roomId);
      if (!gameState) {
        res.status(500).json({
          status: 'error',
          code: 'GAME_STATE_ERROR',
          message: 'Could not retrieve game state',
        });
        return;
      }
      
      // Create and validate answer
      try {
        const answer = createAnswerRecord(question, selectedOption, submittedAt, gameState.questionStartTime);
        
        // Update player score
        updatePlayerScore(player, answer);
        
        // Update room
        await updateRoom(room);
        
        // Update game state with player who answered
        if (!gameState.playersAnswered.includes(playerUsername)) {
          gameState.playersAnswered.push(playerUsername);
        }
        
        // Generate updated leaderboard
        const leaderboard = generateLeaderboard(room.players);
        gameState.leaderboard = leaderboard;
        
        // Update game state
        await updateGameState(gameState);
        
        res.json({
          status: 'success',
          isCorrect: answer.isCorrect,
          correctAnswer: question.correctAnswer,
          playerScore: player.score,
          leaderboard,
        });
      } catch (validationError) {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ANSWER',
          message: validationError instanceof Error ? validationError.message : 'Invalid answer submission',
        });
        return;
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      res.status(500).json({
        status: 'error',
        code: 'SUBMIT_ANSWER_ERROR',
        message: error instanceof Error ? error.message : 'Failed to submit answer',
      });
    }
  }
);

/**
 * GET /api/game/{roomId}/status - Get current game state
 */
router.get<{ roomId: string }, GameStatusResponse | ErrorResponse>(
  '/api/game/:roomId/status',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      const room = await getRoom(roomId);
      if (!room) {
        res.status(404).json({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        });
        return;
      }
      
      let gameState = await getGameState(roomId);
      
      // If no game state exists and room is waiting, create initial state
      if (!gameState && room.status === 'waiting') {
        gameState = {
          roomId,
          currentQuestion: 0,
          questionStartTime: 0,
          timeRemaining: 0,
          playersAnswered: [],
          leaderboard: room.players.map(player => ({
            username: player.username,
            score: player.score,
            position: 1,
          })),
        };
      }
      
      // Update timer if game is playing
      if (room.status === 'playing' && gameState) {
        gameState = await updateQuestionTimer(roomId) || gameState;
      }
      
      if (!gameState) {
        res.status(500).json({
          status: 'error',
          code: 'GAME_STATE_ERROR',
          message: 'Could not retrieve game state',
        });
        return;
      }
      
      res.json({
        status: 'success',
        gameState,
        room,
      });
    } catch (error) {
      console.error('Error getting game status:', error);
      res.status(500).json({
        status: 'error',
        code: 'GET_STATUS_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get game status',
      });
    }
  }
);

/**
 * GET /api/leaderboard/{roomId} - Get current leaderboard
 */
router.get<{ roomId: string }, LeaderboardResponse | ErrorResponse>(
  '/api/leaderboard/:roomId',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      const room = await getRoom(roomId);
      if (!room) {
        res.status(404).json({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        });
        return;
      }
      
      const leaderboard = generateLeaderboard(room.players);
      
      res.json({
        status: 'success',
        leaderboard,
      });
    } catch (error) {
      console.error('Error getting leaderboard:', error);
      res.status(500).json({
        status: 'error',
        code: 'LEADERBOARD_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get leaderboard',
      });
    }
  }
);

/**
 * GET /api/players/{roomId} - Get player status for a room
 */
router.get<{ roomId: string }, PlayerStatusResponse | ErrorResponse>(
  '/api/players/:roomId',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      const room = await getRoom(roomId);
      if (!room) {
        res.status(404).json({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        });
        return;
      }
      
      // Check and update player connections before returning status
      await checkPlayerConnections(roomId);
      const updatedRoom = await getRoom(roomId);
      
      if (!updatedRoom) {
        res.status(404).json({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        });
        return;
      }
      
      const gameState = await getGameState(roomId);
      const currentQuestionId = getCurrentQuestion(updatedRoom)?.id;
      
      const players = updatedRoom.players.map(player => ({
        username: player.username,
        isConnected: player.isConnected,
        hasAnswered: currentQuestionId ? 
          hasPlayerAnsweredQuestion(player, currentQuestionId) : false,
        score: player.score,
        joinedAt: player.joinedAt,
      }));
      
      res.json({
        status: 'success',
        players,
      });
    } catch (error) {
      console.error('Error getting player status:', error);
      res.status(500).json({
        status: 'error',
        code: 'PLAYER_STATUS_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get player status',
      });
    }
  }
);

/**
 * POST /api/players/{roomId}/heartbeat - Update player heartbeat
 */
router.post<{ roomId: string }, { status: 'success' } | ErrorResponse, { playerUsername: string }>(
  '/api/players/:roomId/heartbeat',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      const { playerUsername } = req.body;
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      if (!playerUsername || typeof playerUsername !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_USERNAME',
          message: 'Valid player username is required',
        });
        return;
      }
      
      await updatePlayerHeartbeat(roomId, playerUsername);
      
      res.json({
        status: 'success',
      });
    } catch (error) {
      console.error('Error updating player heartbeat:', error);
      res.status(500).json({
        status: 'error',
        code: 'HEARTBEAT_ERROR',
        message: error instanceof Error ? error.message : 'Failed to update heartbeat',
      });
    }
  }
);

/**
 * GET /api/game/{roomId}/poll - Long-polling for state changes
 */
router.get<{ roomId: string }, PollResponse | ErrorResponse>(
  '/api/game/:roomId/poll',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      const lastUpdate = parseInt(req.query.lastUpdate as string) || 0;
      const timeout = Math.min(parseInt(req.query.timeout as string) || 5000, 25000); // Max 25s for Devvit limits
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      const room = await getRoom(roomId);
      if (!room) {
        res.status(404).json({
          status: 'error',
          code: 'ROOM_NOT_FOUND',
          message: 'Room not found',
        });
        return;
      }
      
      let gameState = await getGameState(roomId);
      
      // Create default game state if none exists
      if (!gameState) {
        gameState = {
          roomId,
          currentQuestion: room.currentQuestion,
          questionStartTime: 0,
          timeRemaining: 0,
          playersAnswered: [],
          leaderboard: generateLeaderboard(room.players),
        };
        await updateGameState(gameState);
      }
      
      // Update timer if game is playing
      if (room.status === 'playing') {
        gameState = await updateQuestionTimer(roomId) || gameState;
      }
      
      // Check for state changes with improved detection
      const roomLastModified = Math.max(
        room.createdAt,
        room.startedAt || 0,
        room.finishedAt || 0,
        gameState.questionStartTime
      );
      
      const hasUpdates = lastUpdate === 0 || roomLastModified > lastUpdate || 
                        (room.status === 'playing' && gameState.timeRemaining !== (lastUpdate % 100000));
      
      // If no immediate updates and client wants to wait, implement short polling
      if (!hasUpdates && timeout > 0) {
        const startTime = Date.now();
        const pollInterval = 500; // Check every 500ms
        
        while (Date.now() - startTime < timeout) {
          await new Promise(resolve => setTimeout(resolve, pollInterval));
          
          // Re-check for updates
          const updatedRoom = await getRoom(roomId);
          let updatedGameState = await getGameState(roomId);
          
          if (!updatedRoom || !updatedGameState) break;
          
          if (updatedRoom.status === 'playing') {
            updatedGameState = await updateQuestionTimer(roomId) || updatedGameState;
          }
          
          const newRoomLastModified = Math.max(
            updatedRoom.createdAt,
            updatedRoom.startedAt || 0,
            updatedRoom.finishedAt || 0,
            updatedGameState.questionStartTime
          );
          
          if (newRoomLastModified > lastUpdate) {
            // Found updates, return immediately
            res.json({
              status: 'success',
              gameState: updatedGameState,
              room: updatedRoom,
              hasUpdates: true,
              timestamp: Date.now(),
            });
            return;
          }
        }
      }
      
      res.json({
        status: 'success',
        gameState,
        room,
        hasUpdates,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error('Error polling game state:', error);
      res.status(500).json({
        status: 'error',
        code: 'POLL_ERROR',
        message: error instanceof Error ? error.message : 'Failed to poll game state',
      });
    }
  }
);

// Board Game API Endpoints

/**
 * POST /api/game/{roomId}/roll - Roll dice for board game
 */
router.post<{ roomId: string }, { status: 'success'; diceValue: number; gameState: any } | ErrorResponse, { playerUsername: string }>(
  '/api/game/:roomId/roll',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      const { playerUsername } = req.body;
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      if (!playerUsername || typeof playerUsername !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_USERNAME',
          message: 'Valid player username is required',
        });
        return;
      }
      
      const result = await rollDice(roomId, playerUsername);
      
      res.json({
        status: 'success',
        diceValue: result.diceValue,
        gameState: result.gameState,
      });
    } catch (error) {
      console.error('Error rolling dice:', error);
      
      if (error instanceof Error) {
        if (error.message.includes('Room not found')) {
          res.status(404).json({
            status: 'error',
            code: 'ROOM_NOT_FOUND',
            message: error.message,
          });
          return;
        }
        
        if (error.message.includes('Not your turn')) {
          res.status(400).json({
            status: 'error',
            code: 'NOT_YOUR_TURN',
            message: error.message,
          });
          return;
        }
      }
      
      res.status(500).json({
        status: 'error',
        code: 'ROLL_DICE_ERROR',
        message: error instanceof Error ? error.message : 'Failed to roll dice',
      });
    }
  }
);

/**
 * POST /api/game/{roomId}/board-answer - Submit answer and move on board
 */
router.post<{ roomId: string }, SubmitAnswerResponse | ErrorResponse, SubmitAnswerRequest>(
  '/api/game/:roomId/board-answer',
  async (req, res): Promise<void> => {
    try {
      const { roomId } = req.params;
      const { playerUsername, questionId, selectedOption } = req.body;
      
      if (!roomId || typeof roomId !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ROOM_ID',
          message: 'Valid room ID is required',
        });
        return;
      }
      
      if (!playerUsername || typeof playerUsername !== 'string') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_USERNAME',
          message: 'Valid player username is required',
        });
        return;
      }
      
      if (typeof selectedOption !== 'number') {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_ANSWER_DATA',
          message: 'Valid selected option is required',
        });
        return;
      }
      
      const result = await submitAnswerAndMove(roomId, playerUsername, questionId, selectedOption);
      
      res.json({
        status: 'success',
        isCorrect: result.isCorrect,
        correctAnswer: result.correctAnswer,
        playerScore: result.playerScore,
        playerPosition: result.playerPosition,
        leaderboard: result.leaderboard,
      });
    } catch (error) {
      console.error('Error submitting board answer:', error);
      
      if (error instanceof Error) {
        if (error.message.includes('Room not found')) {
          res.status(404).json({
            status: 'error',
            code: 'ROOM_NOT_FOUND',
            message: error.message,
          });
          return;
        }
        
        if (error.message.includes('Player not found')) {
          res.status(404).json({
            status: 'error',
            code: 'PLAYER_NOT_FOUND',
            message: error.message,
          });
          return;
        }
      }
      
      res.status(500).json({
        status: 'error',
        code: 'BOARD_ANSWER_ERROR',
        message: error instanceof Error ? error.message : 'Failed to submit board answer',
      });
    }
  }
);

// Kiro Multiplayer API Endpoints

/**
 * POST /api/kiro/rooms/create - Create a new game room
 */
router.post('/api/kiro/rooms/create', createKiroRoom);

/**
 * POST /api/kiro/rooms/join - Join a game room
 */
router.post('/api/kiro/rooms/join', joinKiroRoom);

/**
 * POST /api/kiro/rooms/{roomId}/leave/{playerId} - Leave a game room
 */
router.post('/api/kiro/rooms/:roomId/leave/:playerId', leaveKiroRoom);

/**
 * GET /api/kiro/rooms - Get available public rooms
 */
router.get('/api/kiro/rooms', getKiroRooms);

/**
 * POST /api/kiro/rooms/{roomId}/sync - Sync room state
 */
router.post('/api/kiro/rooms/:roomId/sync', syncKiroState);

/**
 * POST /api/kiro/games/results - Post game results
 */
router.post('/api/kiro/games/results', postKiroGameResult);

/**
 * POST /api/kiro/games/{roomId}/simulate-end - Simulate game end (testing)
 */
router.post('/api/kiro/games/:roomId/simulate-end', simulateKiroGameEnd);

// Custom Question System API Endpoints

/**
 * POST /api/custom-questions/submit - Submit a new custom question
 */
router.post('/api/custom-questions/submit', submitQuestion);

/**
 * GET /api/custom-questions - Get custom questions with filtering
 */
router.get('/api/custom-questions', getCustomQuestions);

/**
 * POST /api/custom-questions/{questionId}/vote - Vote on a custom question
 */
router.post('/api/custom-questions/:questionId/vote', voteOnQuestion);

/**
 * POST /api/custom-questions/{questionId}/report - Report a custom question
 */
router.post('/api/custom-questions/:questionId/report', reportQuestion);

/**
 * POST /api/custom-questions/{questionId}/moderate - Moderate a custom question (moderators only)
 */
router.post('/api/custom-questions/:questionId/moderate', moderateQuestion);

/**
 * GET /api/custom-questions/reports - Get question reports (moderators only)
 */
router.get('/api/custom-questions/reports', getQuestionReports);

/**
 * POST /api/custom-questions/reports/{reportId}/resolve - Resolve a question report (moderators only)
 */
router.post('/api/custom-questions/reports/:reportId/resolve', resolveReport);

/**
 * GET /api/custom-questions/approved - Get approved questions for game use
 */
router.get('/api/custom-questions/approved', getApprovedQuestions);

/**
 * GET /api/custom-questions/user-stats - Get user's question statistics
 */
router.get('/api/custom-questions/user-stats', getUserStats);

// Kiro API Integration Endpoints

/**
 * POST /api/kiro/rooms/create - Create room via Kiro API
 */
router.post('/api/kiro/rooms/create', kiroCreateRoom);

/**
 * POST /api/kiro/rooms/join - Join room via Kiro API
 */
router.post('/api/kiro/rooms/join', kiroJoinRoom);

/**
 * POST /api/kiro/rooms/:roomId/leave/:playerId - Leave room via Kiro API
 */
router.post('/api/kiro/rooms/:roomId/leave/:playerId', kiroLeaveRoom);

/**
 * GET /api/kiro/rooms - Get rooms via Kiro API
 */
router.get('/api/kiro/rooms', kiroGetRooms);

/**
 * POST /api/kiro/rooms/:roomId/sync - Sync game state via Kiro API
 */
router.post('/api/kiro/rooms/:roomId/sync', kiroSyncState);

/**
 * POST /api/kiro/games/results - Post game results via Kiro API
 */
router.post('/api/kiro/games/results', kiroPostGameResult);

// Question Management API Endpoints

/**
 * GET /api/questions/random - Get random questions for a game
 * Query parameters:
 * - count: number of questions (default: 5, max: 10)
 * - category: filter by category (optional)
 * - difficulty: filter by difficulty (optional)
 * - exclude: comma-separated list of question IDs to exclude (optional)
 */
router.get<{}, RandomQuestionResponse | ErrorResponse>(
  '/api/questions/random',
  async (req, res): Promise<void> => {
    try {
      const count = Math.min(parseInt(req.query.count as string) || 5, 10);
      const category = req.query.category as string;
      const difficulty = req.query.difficulty as 'easy' | 'medium' | 'hard';
      const excludeParam = req.query.exclude as string;
      const excludeIds = excludeParam ? excludeParam.split(',').map((id) => id.trim()) : [];

      // Validate difficulty if provided
      if (difficulty && !['easy', 'medium', 'hard'].includes(difficulty)) {
        res.status(400).json({
          status: 'error',
          code: 'INVALID_DIFFICULTY',
          message: 'Difficulty must be easy, medium, or hard',
        });
        return;
      }

      const questions = selectRandomQuestions(count, excludeIds, category, difficulty);

      // For single question requests, return just the question
      if (count === 1 && questions.length > 0) {
        const question = questions[0];
        if (question) {
          res.json({
            status: 'success',
            question,
            totalAvailable: questions.length,
          });
          return;
        }
      }

      // For multiple questions, return the first one but cache the rest
      if (questions.length > 0) {
        const firstQuestion = questions[0];
        if (firstQuestion) {
          // Store remaining questions in Redis for this session if needed
          const { postId } = context;
          if (postId && questions.length > 1) {
            const cacheKey = `questions:${postId}:${Date.now()}`;
            await redis.set(cacheKey, JSON.stringify(questions.slice(1))); // Cache for session
          }

          res.json({
            status: 'success',
            question: firstQuestion,
            totalAvailable: questions.length,
          });
          return;
        }
      }

      res.status(404).json({
        status: 'error',
        code: 'NO_QUESTIONS_AVAILABLE',
        message: 'No questions available with the specified criteria',
      });
    } catch (error) {
      console.error('Error selecting random questions:', error);
      res.status(500).json({
        status: 'error',
        code: 'QUESTION_SELECTION_ERROR',
        message: error instanceof Error ? error.message : 'Failed to select questions',
      });
    }
  }
);

/**
 * GET /api/questions/stats - Get question database statistics
 */
router.get<{}, QuestionStatsResponse | ErrorResponse>(
  '/api/questions/stats',
  async (_req, res): Promise<void> => {
    try {
      const stats = getQuestionStats();
      res.json({
        status: 'success',
        stats,
      });
    } catch (error) {
      console.error('Error getting question stats:', error);
      res.status(500).json({
        status: 'error',
        code: 'STATS_ERROR',
        message: 'Failed to retrieve question statistics',
      });
    }
  }
);

/**
 * GET /api/questions/categories - Get available question categories
 */
router.get<{}, { status: 'success'; categories: string[] } | ErrorResponse>(
  '/api/questions/categories',
  async (_req, res): Promise<void> => {
    try {
      const categories = getAvailableCategories();
      res.json({
        status: 'success',
        categories,
      });
    } catch (error) {
      console.error('Error getting categories:', error);
      res.status(500).json({
        status: 'error',
        code: 'CATEGORIES_ERROR',
        message: 'Failed to retrieve categories',
      });
    }
  }
);

// Existing API endpoints

router.get<{ postId: string }, InitResponse | { status: string; message: string }>(
  '/api/init',
  async (_req, res): Promise<void> => {
    const { postId } = context;

    if (!postId) {
      console.error('API Init Error: postId not found in devvit context');
      res.status(400).json({
        status: 'error',
        message: 'postId is required but missing from context',
      });
      return;
    }

    try {
      const [count, username] = await Promise.all([
        redis.get('count'),
        reddit.getCurrentUsername(),
      ]);

      res.json({
        type: 'init',
        postId: postId,
        count: count ? parseInt(count) : 0,
        username: username ?? 'anonymous',
      });
    } catch (error) {
      console.error(`API Init Error for post ${postId}:`, error);
      let errorMessage = 'Unknown error during initialization';
      if (error instanceof Error) {
        errorMessage = `Initialization failed: ${error.message}`;
      }
      res.status(400).json({ status: 'error', message: errorMessage });
    }
  }
);

router.post<{ postId: string }, IncrementResponse | { status: string; message: string }, unknown>(
  '/api/increment',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', 1),
      postId,
      type: 'increment',
    });
  }
);

router.post<{ postId: string }, DecrementResponse | { status: string; message: string }, unknown>(
  '/api/decrement',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', -1),
      postId,
      type: 'decrement',
    });
  }
);

router.post('/internal/on-app-install', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      status: 'success',
      message: `Post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

router.post('/internal/menu/post-create', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

// Use router middleware
app.use(router);

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);
