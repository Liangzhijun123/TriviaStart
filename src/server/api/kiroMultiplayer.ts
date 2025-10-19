import { Request, Response } from 'express';
import { 
  GameRoom, 
  Player, 
  CreateRoomRequest, 
  JoinRoomRequest, 
  GameResult 
} from '../../shared/types/multiplayer';

// Mock data store - In production, this would use Redis
let gameRooms: GameRoom[] = [];
let roomIdCounter = 1;

// Helper function to generate room codes
const generateRoomCode = (): string => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

// Helper function to generate player avatars
const generateAvatar = (): string => {
  const avatars = ['🎮', '🧠', '⚡', '🎯', '🏆', '🌟', '🎲', '🎪', '🎨', '🎭'];
  return avatars[Math.floor(Math.random() * avatars.length)];
};

// Create room endpoint
export const createRoom = async (req: Request, res: Response) => {
  try {
    const request: CreateRoomRequest = req.body;

    // Validate request
    if (!request.username || !request.roomName) {
      return res.status(400).json({ error: 'Username and room name are required' });
    }

    const host: Player = {
      id: `player-${Date.now()}`,
      username: request.username,
      avatar: generateAvatar(),
      isHost: true,
      joinedAt: Date.now(),
      isConnected: true
    };

    const room: GameRoom = {
      id: `room-${roomIdCounter++}`,
      name: request.roomName,
      type: request.type,
      code: request.type === 'private' ? generateRoomCode() : undefined,
      host,
      players: [host],
      maxPlayers: request.maxPlayers || 6,
      status: 'waiting',
      createdAt: Date.now()
    };

    gameRooms.push(room);
    console.log('🎮 Room created:', room.name);

    res.status(201).json({ room });
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ error: 'Failed to create room' });
  }
};

// Join room endpoint
export const joinRoom = async (req: Request, res: Response) => {
  try {
    const request: JoinRoomRequest = req.body;

    if (!request.username) {
      return res.status(400).json({ error: 'Username is required' });
    }

    let room: GameRoom | undefined;

    if (request.roomId) {
      room = gameRooms.find(r => r.id === request.roomId);
    } else if (request.roomCode) {
      room = gameRooms.find(r => r.code === request.roomCode);
    }

    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (room.status !== 'waiting') {
      return res.status(400).json({ error: 'Room is not accepting new players' });
    }

    if (room.players.length >= room.maxPlayers) {
      return res.status(400).json({ error: 'Room is full' });
    }

    // Check if username is already taken
    if (room.players.some(p => p.username === request.username)) {
      return res.status(400).json({ error: 'Username already taken in this room' });
    }

    const newPlayer: Player = {
      id: `player-${Date.now()}`,
      username: request.username,
      avatar: generateAvatar(),
      isHost: false,
      joinedAt: Date.now(),
      isConnected: true
    };

    room.players.push(newPlayer);

    // Auto-start game when room is full
    if (room.players.length >= room.maxPlayers) {
      room.status = 'active';
      room.startedAt = Date.now();
      console.log('🚀 Game auto-started - room full');
    }

    console.log('👥 Player joined:', newPlayer.username);
    res.json({ room });
  } catch (error) {
    console.error('Error joining room:', error);
    res.status(500).json({ error: 'Failed to join room' });
  }
};

// Leave room endpoint
export const leaveRoom = async (req: Request, res: Response) => {
  try {
    const { roomId, playerId } = req.params;

    const room = gameRooms.find(r => r.id === roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const playerIndex = room.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) {
      return res.status(404).json({ error: 'Player not found in room' });
    }

    const leavingPlayer = room.players[playerIndex];
    room.players.splice(playerIndex, 1);

    // If host leaves, assign new host or delete room
    if (leavingPlayer.isHost) {
      if (room.players.length > 0) {
        room.players[0].isHost = true;
        room.host = room.players[0];
        console.log('👑 New host assigned:', room.host.username);
      } else {
        // Remove empty room
        const roomIndex = gameRooms.findIndex(r => r.id === roomId);
        if (roomIndex !== -1) {
          gameRooms.splice(roomIndex, 1);
          console.log('🗑️ Empty room deleted');
        }
      }
    }

    console.log('👋 Player left:', leavingPlayer.username);
    res.json({ success: true });
  } catch (error) {
    console.error('Error leaving room:', error);
    res.status(500).json({ error: 'Failed to leave room' });
  }
};

// Get rooms endpoint
export const getRooms = async (req: Request, res: Response) => {
  try {
    // Only return public rooms that are waiting
    const publicRooms = gameRooms.filter(room => 
      room.type === 'public' && room.status === 'waiting'
    );

    console.log('📋 Fetched public rooms:', publicRooms.length);
    res.json({ rooms: publicRooms });
  } catch (error) {
    console.error('Error getting rooms:', error);
    res.status(500).json({ error: 'Failed to get rooms' });
  }
};

// Sync state endpoint
export const syncState = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const state = req.body;

    console.log('🔄 State synced for room:', roomId);
    res.json({ success: true });
  } catch (error) {
    console.error('Error syncing state:', error);
    res.status(500).json({ error: 'Failed to sync state' });
  }
};

// Post game result endpoint
export const postGameResult = async (req: Request, res: Response) => {
  try {
    const result: GameResult = req.body;

    // Simulate posting to Reddit
    console.log('📝 Posting game result to Reddit:', {
      winner: result.winner.username,
      players: result.players.map(p => p.username),
      scores: result.finalScores
    });

    // Mark room as finished
    const room = gameRooms.find(r => r.id === result.roomId);
    if (room) {
      room.status = 'finished';
      room.finishedAt = result.gameEndedAt;
      room.winner = result.winner;

      // Auto-cleanup room after 5 minutes
      setTimeout(() => {
        const roomIndex = gameRooms.findIndex(r => r.id === result.roomId);
        if (roomIndex !== -1) {
          gameRooms.splice(roomIndex, 1);
          console.log('🧹 Finished room cleaned up');
        }
      }, 5 * 60 * 1000);
    }

    res.json({ 
      success: true,
      redditPost: {
        id: `post_${Date.now()}`,
        title: `🏆 TriviaStart Game Results - Winner: ${result.winner.username}`,
        url: `https://reddit.com/r/TriviaStart/comments/${Date.now()}`
      }
    });
  } catch (error) {
    console.error('Error posting game result:', error);
    res.status(500).json({ error: 'Failed to post game result' });
  }
};

// Simulate game end endpoint (for testing)
export const simulateGameEnd = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const { winnerId } = req.body;

    const room = gameRooms.find(r => r.id === roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const winner = room.players.find(p => p.id === winnerId);
    if (!winner) {
      return res.status(404).json({ error: 'Winner not found' });
    }

    // Generate random scores
    const finalScores: Record<string, number> = {};
    room.players.forEach(player => {
      finalScores[player.id] = Math.floor(Math.random() * 1000) + (player.id === winnerId ? 1000 : 0);
    });

    const result: GameResult = {
      roomId,
      winner,
      players: room.players,
      finalScores,
      gameEndedAt: Date.now()
    };

    // Post the result
    await postGameResult({ ...req, body: result } as Request, res);
  } catch (error) {
    console.error('Error simulating game end:', error);
    res.status(500).json({ error: 'Failed to simulate game end' });
  }
};