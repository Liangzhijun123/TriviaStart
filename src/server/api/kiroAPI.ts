import { Request, Response } from 'express';
import { 
  GameRoom, 
  CreateRoomRequest, 
  JoinRoomRequest, 
  GameResult 
} from '../../shared/types/multiplayer';

// Kiro API configuration
const KIRO_API_BASE_URL = process.env.KIRO_API_URL || 'https://api.kiro.example.com';
const KIRO_API_KEY = process.env.KIRO_API_KEY;

// Helper function for Kiro API calls
async function kiroFetch(endpoint: string, options: RequestInit = {}) {
  const url = `${KIRO_API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${KIRO_API_KEY}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Kiro API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Create a new game room
export const createRoom = async (req: Request, res: Response) => {
  try {
    const createRequest: CreateRoomRequest = req.body;
    
    // Validate request
    if (!createRequest.username || !createRequest.roomName) {
      return res.status(400).json({ error: 'Username and room name are required' });
    }

    // Call Kiro API
    const room: GameRoom = await kiroFetch('/rooms', {
      method: 'POST',
      body: JSON.stringify(createRequest),
    });

    res.json({ room });
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ error: 'Failed to create room' });
  }
};

// Join an existing room
export const joinRoom = async (req: Request, res: Response) => {
  try {
    const joinRequest: JoinRoomRequest = req.body;
    
    // Validate request
    if (!joinRequest.username) {
      return res.status(400).json({ error: 'Username is required' });
    }

    if (!joinRequest.roomId && !joinRequest.roomCode) {
      return res.status(400).json({ error: 'Room ID or room code is required' });
    }

    // Call Kiro API
    const room: GameRoom = await kiroFetch('/rooms/join', {
      method: 'POST',
      body: JSON.stringify(joinRequest),
    });

    res.json({ room });
  } catch (error) {
    console.error('Error joining room:', error);
    res.status(500).json({ error: 'Failed to join room' });
  }
};

// Leave a room
export const leaveRoom = async (req: Request, res: Response) => {
  try {
    const { roomId, playerId } = req.params;
    
    if (!roomId || !playerId) {
      return res.status(400).json({ error: 'Room ID and player ID are required' });
    }

    // Call Kiro API
    await kiroFetch(`/rooms/${roomId}/leave/${playerId}`, {
      method: 'POST',
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error leaving room:', error);
    res.status(500).json({ error: 'Failed to leave room' });
  }
};

// Get available rooms
export const getRooms = async (req: Request, res: Response) => {
  try {
    // Call Kiro API
    const rooms: GameRoom[] = await kiroFetch('/rooms');

    res.json({ rooms });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
};

// Sync game state
export const syncState = async (req: Request, res: Response) => {
  try {
    const { roomId } = req.params;
    const gameState = req.body;
    
    if (!roomId) {
      return res.status(400).json({ error: 'Room ID is required' });
    }

    // Call Kiro API
    await kiroFetch(`/rooms/${roomId}/sync`, {
      method: 'POST',
      body: JSON.stringify(gameState),
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error syncing state:', error);
    res.status(500).json({ error: 'Failed to sync state' });
  }
};

// Post game results
export const postGameResult = async (req: Request, res: Response) => {
  try {
    const gameResult: GameResult = req.body;
    
    // Validate result
    if (!gameResult.roomId || !gameResult.winner) {
      return res.status(400).json({ error: 'Room ID and winner are required' });
    }

    // Call Kiro API
    const result = await kiroFetch('/games/results', {
      method: 'POST',
      body: JSON.stringify(gameResult),
    });

    res.json({ result });
  } catch (error) {
    console.error('Error posting game result:', error);
    res.status(500).json({ error: 'Failed to post game result' });
  }
};