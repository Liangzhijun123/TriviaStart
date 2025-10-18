import { redis } from '@devvit/web/server';
import { GameRoom, Player, GameRoomSummary } from '../../shared/types/api';

// Redis key structure for room management
const ROOM_KEY_PREFIX = 'room:';
const ROOM_LIST_KEY = 'rooms:active';
const ROOM_EXPIRY_SECONDS = 3600; // 1 hour
const EMPTY_ROOM_CLEANUP_SECONDS = 300; // 5 minutes
const MAX_PLAYERS_PER_ROOM = 8;

/**
 * Generate a unique room ID
 */
function generateRoomId(): string {
  return `room_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

/**
 * Get Redis key for a specific room
 */
function getRoomKey(roomId: string): string {
  return `${ROOM_KEY_PREFIX}${roomId}`;
}

/**
 * Create a new game room
 */
export async function createRoom(creatorUsername: string): Promise<GameRoom> {
  const roomId = generateRoomId();
  const now = Date.now();
  
  const creator: Player = {
    username: creatorUsername,
    score: 0,
    position: 0,
    answers: [],
    joinedAt: now,
    isConnected: true,
  };

  const room: GameRoom = {
    id: roomId,
    players: [creator],
    status: 'waiting',
    currentQuestion: 0,
    questions: [],
    createdAt: now,
  };

  // Store room data in Redis
  const roomKey = getRoomKey(roomId);
  await redis.set(roomKey, JSON.stringify(room), { expiration: new Date(Date.now() + ROOM_EXPIRY_SECONDS * 1000) });
  
  // Add room to active rooms list
  try {
    const roomListData = await redis.get(ROOM_LIST_KEY);
    let roomIds: string[] = [];
    
    if (roomListData) {
      try {
        roomIds = JSON.parse(roomListData);
      } catch (e) {
        roomIds = [];
      }
    }
    
    if (!roomIds.includes(roomId)) {
      roomIds.push(roomId);
      await redis.set(ROOM_LIST_KEY, JSON.stringify(roomIds), { expiration: new Date(Date.now() + ROOM_EXPIRY_SECONDS * 1000) });
    }
  } catch (error) {
    console.error('Error adding room to active list:', error);
  }
  
  return room;
}

/**
 * Get a room by ID
 */
export async function getRoom(roomId: string): Promise<GameRoom | null> {
  const roomKey = getRoomKey(roomId);
  const roomData = await redis.get(roomKey);
  
  if (!roomData) {
    return null;
  }
  
  try {
    return JSON.parse(roomData) as GameRoom;
  } catch (error) {
    console.error(`Error parsing room data for ${roomId}:`, error);
    return null;
  }
}

/**
 * Update room data in Redis
 */
export async function updateRoom(room: GameRoom): Promise<void> {
  const roomKey = getRoomKey(room.id);
  await redis.set(roomKey, JSON.stringify(room), { expiration: new Date(Date.now() + ROOM_EXPIRY_SECONDS * 1000) });
}

/**
 * Add a player to a room
 */
export async function joinRoom(roomId: string, username: string): Promise<GameRoom | null> {
  const room = await getRoom(roomId);
  
  if (!room) {
    throw new Error('Room not found');
  }
  
  if (room.status !== 'waiting') {
    throw new Error('Cannot join room: game is already in progress or finished');
  }
  
  if (room.players.length >= MAX_PLAYERS_PER_ROOM) {
    throw new Error('Room is full');
  }
  
  // Check if player is already in the room
  const existingPlayer = room.players.find(p => p.username === username);
  if (existingPlayer) {
    // Update connection status if player was disconnected
    existingPlayer.isConnected = true;
    await updateRoom(room);
    return room;
  }
  
  // Add new player
  const newPlayer: Player = {
    username,
    score: 0,
    position: 0,
    answers: [],
    joinedAt: Date.now(),
    isConnected: true,
  };
  
  room.players.push(newPlayer);
  await updateRoom(room);
  
  return room;
}

/**
 * Remove a player from a room
 */
export async function leaveRoom(roomId: string, username: string): Promise<GameRoom | null> {
  const room = await getRoom(roomId);
  
  if (!room) {
    return null;
  }
  
  // Remove player from room
  room.players = room.players.filter(p => p.username !== username);
  
  // If room is empty, schedule for cleanup
  if (room.players.length === 0) {
    await scheduleRoomCleanup(roomId);
    return room;
  }
  
  await updateRoom(room);
  return room;
}

/**
 * Get list of active rooms
 */
export async function getActiveRooms(): Promise<GameRoomSummary[]> {
  try {
    // Try to get the room list from Redis
    const roomListData = await redis.get(ROOM_LIST_KEY);
    let roomIds: string[] = [];
    
    if (roomListData) {
      try {
        roomIds = JSON.parse(roomListData);
      } catch (e) {
        // If parsing fails, initialize empty array
        roomIds = [];
      }
    }
    
    const rooms: GameRoomSummary[] = [];
    const validRoomIds: string[] = [];
    
    for (const roomId of roomIds) {
      const room = await getRoom(roomId);
      if (room) {
        rooms.push({
          id: room.id,
          playerCount: room.players.length,
          status: room.status,
          createdAt: room.createdAt,
        });
        validRoomIds.push(roomId);
      }
    }
    
    // Update the room list with only valid rooms
    if (validRoomIds.length !== roomIds.length) {
      await redis.set(ROOM_LIST_KEY, JSON.stringify(validRoomIds), { expiration: new Date(Date.now() + ROOM_EXPIRY_SECONDS * 1000) });
    }
    
    // Sort by creation time (newest first)
    return rooms.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error('Error getting active rooms:', error);
    return [];
  }
}

/**
 * Schedule room for cleanup (used for empty rooms)
 */
async function scheduleRoomCleanup(roomId: string): Promise<void> {
  const roomKey = getRoomKey(roomId);
  
  // Set shorter expiry for empty rooms
  const roomData = await redis.get(roomKey);
  if (roomData) {
    await redis.set(roomKey, roomData, { expiration: new Date(Date.now() + EMPTY_ROOM_CLEANUP_SECONDS * 1000) });
  }
  
  // Remove from active rooms list
  try {
    const roomListData = await redis.get(ROOM_LIST_KEY);
    if (roomListData) {
      try {
        const roomIds: string[] = JSON.parse(roomListData);
        const updatedRoomIds = roomIds.filter(id => id !== roomId);
        await redis.set(ROOM_LIST_KEY, JSON.stringify(updatedRoomIds), { expiration: new Date(Date.now() + ROOM_EXPIRY_SECONDS * 1000) });
      } catch (e) {
        console.error('Error parsing room list for removal:', e);
      }
    }
  } catch (error) {
    console.error('Error removing room from active list:', error);
  }
}

/**
 * Clean up expired rooms from the active rooms list
 */
export async function cleanupExpiredRooms(): Promise<void> {
  try {
    const roomListData = await redis.get(ROOM_LIST_KEY);
    if (!roomListData) return;
    
    let roomIds: string[] = [];
    try {
      roomIds = JSON.parse(roomListData);
    } catch (e) {
      return;
    }
    
    const validRoomIds: string[] = [];
    
    for (const roomId of roomIds) {
      const room = await getRoom(roomId);
      if (room) {
        validRoomIds.push(roomId);
      }
    }
    
    // Update the room list with only valid rooms
    if (validRoomIds.length !== roomIds.length) {
      await redis.set(ROOM_LIST_KEY, JSON.stringify(validRoomIds), { expiration: new Date(Date.now() + ROOM_EXPIRY_SECONDS * 1000) });
    }
  } catch (error) {
    console.error('Error cleaning up expired rooms:', error);
  }
}

/**
 * Update player connection status
 */
export async function updatePlayerConnection(roomId: string, username: string, isConnected: boolean): Promise<void> {
  const room = await getRoom(roomId);
  
  if (!room) {
    return;
  }
  
  const player = room.players.find(p => p.username === username);
  if (player) {
    player.isConnected = isConnected;
    await updateRoom(room);
  }
}

/**
 * Update player connection with heartbeat
 */
export async function updatePlayerHeartbeat(roomId: string, username: string): Promise<void> {
  const room = await getRoom(roomId);
  
  if (!room) {
    return;
  }
  
  const player = room.players.find(p => p.username === username);
  if (player) {
    player.isConnected = true;
    // Store last heartbeat timestamp in Redis for connection monitoring
    const heartbeatKey = `heartbeat:${roomId}:${username}`;
    await redis.set(heartbeatKey, Date.now().toString(), { expiration: new Date(Date.now() + 30 * 1000) }); // 30 second expiry
    await updateRoom(room);
  }
}

/**
 * Check and update disconnected players based on heartbeat
 */
export async function checkPlayerConnections(roomId: string): Promise<void> {
  const room = await getRoom(roomId);
  
  if (!room) {
    return;
  }
  
  let hasChanges = false;
  const now = Date.now();
  const disconnectThreshold = 60000; // 60 seconds
  
  for (const player of room.players) {
    const heartbeatKey = `heartbeat:${roomId}:${player.username}`;
    const lastHeartbeat = await redis.get(heartbeatKey);
    
    if (lastHeartbeat) {
      const lastHeartbeatTime = parseInt(lastHeartbeat);
      const isConnected = (now - lastHeartbeatTime) < disconnectThreshold;
      
      if (player.isConnected !== isConnected) {
        player.isConnected = isConnected;
        hasChanges = true;
      }
    } else if (player.isConnected) {
      // No heartbeat found, mark as disconnected
      player.isConnected = false;
      hasChanges = true;
    }
  }
  
  if (hasChanges) {
    await updateRoom(room);
  }
}

/**
 * Get room capacity information
 */
export function getRoomCapacityInfo() {
  return {
    maxPlayers: MAX_PLAYERS_PER_ROOM,
    expirySeconds: ROOM_EXPIRY_SECONDS,
    emptyRoomCleanupSeconds: EMPTY_ROOM_CLEANUP_SECONDS,
  };
}