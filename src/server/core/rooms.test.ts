import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@devvit/web/server', () => ({
  redis: {
    setex: vi.fn(),
    get: vi.fn(),
    sadd: vi.fn(),
    srem: vi.fn(),
    smembers: vi.fn(),
  },
}));

import { 
  createRoom, 
  getRoom, 
  joinRoom, 
  leaveRoom, 
  getActiveRooms,
  updatePlayerConnection,
  getRoomCapacityInfo 
} from './rooms';
import { redis } from '@devvit/web/server';

describe('Room Management', () => {
  const mockRedis = vi.mocked(redis);
  
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createRoom', () => {
    it('should create a new room with creator as first player', async () => {
      const username = 'testuser';
      mockRedis.setex.mockResolvedValue('OK');
      mockRedis.sadd.mockResolvedValue(1);

      const room = await createRoom(username);

      expect(room.id).toMatch(/^room_\d+_[a-z0-9]{6}$/);
      expect(room.players).toHaveLength(1);
      expect(room.players[0].username).toBe(username);
      expect(room.players[0].score).toBe(0);
      expect(room.players[0].isConnected).toBe(true);
      expect(room.status).toBe('waiting');
      expect(room.currentQuestion).toBe(0);
      expect(room.questions).toEqual([]);
      expect(room.createdAt).toBeTypeOf('number');
      
      expect(mockRedis.setex).toHaveBeenCalledWith(
        expect.stringContaining('room:'),
        3600,
        expect.stringContaining(username)
      );
      expect(mockRedis.sadd).toHaveBeenCalledWith('rooms:active', room.id);
    });
  });

  describe('getRoom', () => {
    it('should return room data when room exists', async () => {
      const roomId = 'test-room-id';
      const roomData = {
        id: roomId,
        players: [{ username: 'testuser', score: 0, answers: [], joinedAt: Date.now(), isConnected: true }],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      };
      
      mockRedis.get.mockResolvedValue(JSON.stringify(roomData));

      const result = await getRoom(roomId);

      expect(result).toEqual(roomData);
      expect(mockRedis.get).toHaveBeenCalledWith('room:test-room-id');
    });

    it('should return null when room does not exist', async () => {
      mockRedis.get.mockResolvedValue(null);

      const result = await getRoom('nonexistent-room');

      expect(result).toBeNull();
    });

    it('should return null when room data is invalid JSON', async () => {
      mockRedis.get.mockResolvedValue('invalid-json');

      const result = await getRoom('invalid-room');

      expect(result).toBeNull();
    });
  });

  describe('joinRoom', () => {
    const mockRoom = {
      id: 'test-room',
      players: [{ username: 'creator', score: 0, answers: [], joinedAt: Date.now(), isConnected: true }],
      status: 'waiting' as const,
      currentQuestion: 0,
      questions: [],
      createdAt: Date.now(),
    };

    it('should add new player to room', async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify(mockRoom));
      mockRedis.setex.mockResolvedValue('OK');

      const result = await joinRoom('test-room', 'newplayer');

      expect(result?.players).toHaveLength(2);
      expect(result?.players[1].username).toBe('newplayer');
      expect(result?.players[1].isConnected).toBe(true);
      expect(mockRedis.setex).toHaveBeenCalled();
    });

    it('should reconnect existing player', async () => {
      const roomWithDisconnectedPlayer = {
        ...mockRoom,
        players: [
          ...mockRoom.players,
          { username: 'existingplayer', score: 10, answers: [], joinedAt: Date.now(), isConnected: false }
        ],
      };
      
      mockRedis.get.mockResolvedValue(JSON.stringify(roomWithDisconnectedPlayer));
      mockRedis.setex.mockResolvedValue('OK');

      const result = await joinRoom('test-room', 'existingplayer');

      expect(result?.players).toHaveLength(2);
      expect(result?.players[1].isConnected).toBe(true);
      expect(result?.players[1].score).toBe(10); // Score preserved
    });

    it('should throw error when room not found', async () => {
      mockRedis.get.mockResolvedValue(null);

      await expect(joinRoom('nonexistent-room', 'player')).rejects.toThrow('Room not found');
    });

    it('should throw error when game is in progress', async () => {
      const playingRoom = { ...mockRoom, status: 'playing' as const };
      mockRedis.get.mockResolvedValue(JSON.stringify(playingRoom));

      await expect(joinRoom('test-room', 'player')).rejects.toThrow('Cannot join room: game is already in progress or finished');
    });

    it('should throw error when room is full', async () => {
      const fullRoom = {
        ...mockRoom,
        players: Array.from({ length: 8 }, (_, i) => ({
          username: `player${i}`,
          score: 0,
          answers: [],
          joinedAt: Date.now(),
          isConnected: true,
        })),
      };
      
      mockRedis.get.mockResolvedValue(JSON.stringify(fullRoom));

      await expect(joinRoom('test-room', 'player9')).rejects.toThrow('Room is full');
    });
  });

  describe('leaveRoom', () => {
    const mockRoom = {
      id: 'test-room',
      players: [
        { username: 'player1', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
        { username: 'player2', score: 10, answers: [], joinedAt: Date.now(), isConnected: true },
      ],
      status: 'waiting' as const,
      currentQuestion: 0,
      questions: [],
      createdAt: Date.now(),
    };

    it('should remove player from room', async () => {
      mockRedis.get.mockResolvedValue(JSON.stringify(mockRoom));
      mockRedis.setex.mockResolvedValue('OK');

      const result = await leaveRoom('test-room', 'player1');

      expect(result?.players).toHaveLength(1);
      expect(result?.players[0].username).toBe('player2');
      expect(mockRedis.setex).toHaveBeenCalled();
    });

    it('should schedule cleanup when room becomes empty', async () => {
      const singlePlayerRoom = {
        ...mockRoom,
        players: [mockRoom.players[0]],
      };
      
      mockRedis.get.mockResolvedValue(JSON.stringify(singlePlayerRoom));
      mockRedis.setex.mockResolvedValue('OK');
      mockRedis.srem.mockResolvedValue(1);

      const result = await leaveRoom('test-room', 'player1');

      expect(result?.players).toHaveLength(0);
      expect(mockRedis.setex).toHaveBeenCalledWith('room:test-room', 300, expect.any(String)); // 5 minute expiry
      expect(mockRedis.srem).toHaveBeenCalledWith('rooms:active', 'test-room');
    });

    it('should return null when room not found', async () => {
      mockRedis.get.mockResolvedValue(null);

      const result = await leaveRoom('nonexistent-room', 'player');

      expect(result).toBeNull();
    });
  });

  describe('getActiveRooms', () => {
    it('should return list of active rooms', async () => {
      const room1 = { id: 'room1', players: [{}], status: 'waiting', createdAt: 1000 };
      const room2 = { id: 'room2', players: [{}, {}], status: 'playing', createdAt: 2000 };
      
      mockRedis.smembers.mockResolvedValue(['room1', 'room2']);
      mockRedis.get
        .mockResolvedValueOnce(JSON.stringify(room1))
        .mockResolvedValueOnce(JSON.stringify(room2));

      const result = await getActiveRooms();

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 'room2',
        playerCount: 2,
        status: 'playing',
        createdAt: 2000,
      });
      expect(result[1]).toEqual({
        id: 'room1',
        playerCount: 1,
        status: 'waiting',
        createdAt: 1000,
      });
    });

    it('should remove invalid rooms from active list', async () => {
      mockRedis.smembers.mockResolvedValue(['room1', 'invalid-room']);
      mockRedis.get
        .mockResolvedValueOnce(JSON.stringify({ id: 'room1', players: [{}], status: 'waiting', createdAt: 1000 }))
        .mockResolvedValueOnce(null); // Invalid room
      mockRedis.srem.mockResolvedValue(1);

      const result = await getActiveRooms();

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('room1');
      expect(mockRedis.srem).toHaveBeenCalledWith('rooms:active', 'invalid-room');
    });
  });

  describe('updatePlayerConnection', () => {
    it('should update player connection status', async () => {
      const mockRoom = {
        id: 'test-room',
        players: [
          { username: 'player1', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
        ],
        status: 'waiting' as const,
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      };
      
      mockRedis.get.mockResolvedValue(JSON.stringify(mockRoom));
      mockRedis.setex.mockResolvedValue('OK');

      await updatePlayerConnection('test-room', 'player1', false);

      expect(mockRedis.setex).toHaveBeenCalled();
    });

    it('should handle non-existent room gracefully', async () => {
      mockRedis.get.mockResolvedValue(null);

      await expect(updatePlayerConnection('nonexistent-room', 'player', false)).resolves.not.toThrow();
    });
  });

  describe('getRoomCapacityInfo', () => {
    it('should return room capacity configuration', () => {
      const info = getRoomCapacityInfo();

      expect(info).toEqual({
        maxPlayers: 8,
        expirySeconds: 3600,
        emptyRoomCleanupSeconds: 300,
      });
    });
  });
});