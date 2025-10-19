import React, { useState, useEffect, useCallback } from 'react';
import { GameRoom, CreateRoomRequest, JoinRoomRequest, Player } from '../../../shared/types/multiplayer';
import { useMultiplayerTheme } from '../../contexts/MultiplayerThemeContext';
import kiroAPI from '../../services/kiroAPI';
import ThemeToggle from './ThemeToggle';
import PlayerList from './PlayerList';
import CreateRoomModal from './CreateRoomModal';
import JoinRoomModal from './JoinRoomModal';
import RoomList from './RoomList';

interface MultiplayerLobbyProps {
  onGameStart?: (room: GameRoom) => void;
  className?: string;
}

const MultiplayerLobby: React.FC<MultiplayerLobbyProps> = ({
  onGameStart,
  className = ''
}) => {
  const { theme } = useMultiplayerTheme();
  
  // State
  const [publicRooms, setPublicRooms] = useState<GameRoom[]>([]);
  const [currentRoom, setCurrentRoom] = useState<GameRoom | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinRoomId, setJoinRoomId] = useState<string | undefined>();
  const [joiningRoomId, setJoiningRoomId] = useState<string | undefined>();
  const [selectedRoomName, setSelectedRoomName] = useState<string>('');

  // Load public rooms
  const loadPublicRooms = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const rooms = await kiroAPI.getRooms();
      setPublicRooms(rooms);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load rooms');
      console.error('Error loading rooms:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadPublicRooms();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadPublicRooms, 30000);
    return () => clearInterval(interval);
  }, [loadPublicRooms]);

  // Set up room state change listener
  useEffect(() => {
    if (currentRoom) {
      kiroAPI.onStateChange(currentRoom.id, (updatedRoom: GameRoom) => {
        setCurrentRoom(updatedRoom);
        
        // Check if game should start
        if (updatedRoom.status === 'active' && onGameStart) {
          onGameStart(updatedRoom);
        }
      });
    }
  }, [currentRoom, onGameStart]);

  // Create room handler
  const handleCreateRoom = async (request: CreateRoomRequest) => {
    try {
      setError(null);
      const room = await kiroAPI.createRoom(request);
      
      // Set current room and player
      setCurrentRoom(room);
      setCurrentPlayer(room.host);
      setShowCreateModal(false);
      
      // Refresh public rooms if it's a public room
      if (room.type === 'public') {
        loadPublicRooms();
      }
      
      console.log('✅ Room created successfully:', room);
    } catch (err) {
      console.error('Error creating room:', err);
      throw err; // Re-throw to let modal handle the error
    }
  };

  // Join room handler
  const handleJoinRoom = async (request: JoinRoomRequest) => {
    try {
      setError(null);
      const room = await kiroAPI.joinRoom(request);
      
      // Find the current player in the room
      const player = room.players.find(p => p.username === request.username);
      if (player) {
        setCurrentRoom(room);
        setCurrentPlayer(player);
        setShowJoinModal(false);
        setJoinRoomId(undefined);
        setJoiningRoomId(undefined);
        setSelectedRoomName('');
        
        // Refresh public rooms
        loadPublicRooms();
        
        console.log('✅ Joined room successfully:', room);
      }
    } catch (err) {
      console.error('Error joining room:', err);
      setJoiningRoomId(undefined); // Reset joining state on error
      throw err; // Re-throw to let modal handle the error
    }
  };

  // Quick join public room
  const handleQuickJoinRoom = (roomId: string, roomName: string) => {
    setJoinRoomId(roomId);
    setSelectedRoomName(roomName);
    setJoiningRoomId(roomId);
    setShowJoinModal(true);
  };

  // Leave room handler
  const handleLeaveRoom = async () => {
    if (!currentRoom || !currentPlayer) return;
    
    try {
      setError(null);
      await kiroAPI.leaveRoom(currentRoom.id, currentPlayer.id);
      
      setCurrentRoom(null);
      setCurrentPlayer(null);
      
      // Refresh public rooms
      loadPublicRooms();
      
      console.log('✅ Left room successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to leave room');
      console.error('Error leaving room:', err);
    }
  };

  // Simulate game end (for testing)
  const handleSimulateGameEnd = async () => {
    if (!currentRoom || !currentPlayer) return;
    
    try {
      // Pick a random winner
      const randomWinner = currentRoom.players[Math.floor(Math.random() * currentRoom.players.length)];
      if (randomWinner) {
        await kiroAPI.simulateGameEnd(currentRoom.id, randomWinner.id);
        console.log('🎮 Game simulation completed');
      }
    } catch (err) {
      console.error('Error simulating game end:', err);
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900 transition-colors ${className}`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center space-x-4 mb-2">
              <a
                href="/"
                className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                title="Back to original lobby"
              >
                ← Back
              </a>
              <div className="w-px h-6 bg-gray-300 dark:bg-gray-600"></div>
              <span className="text-sm text-blue-600 dark:text-blue-400 font-medium bg-blue-100 dark:bg-blue-900/30 px-3 py-1 rounded-full">
                New Multiplayer System
              </span>
            </div>
            <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-200 flex items-center space-x-3">
              <span className="text-5xl">🎯</span>
              <span>TriviaStart</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mt-2">
              Enhanced multiplayer trivia with individual room joining
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            {currentRoom && currentPlayer && (
              <button
                onClick={handleLeaveRoom}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center space-x-2"
              >
                <span>🚪</span>
                <span>Leave Room</span>
              </button>
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-xl">
            <div className="flex items-center space-x-2">
              <span className="text-red-600 dark:text-red-400">⚠️</span>
              <p className="text-red-800 dark:text-red-200 font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Main Content */}
        {currentRoom && currentPlayer ? (
          /* In Room View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Room Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Room Header */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 flex items-center space-x-2">
                      <span>{currentRoom.type === 'public' ? '🌍' : '🔒'}</span>
                      <span>{currentRoom.name}</span>
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      Hosted by {currentRoom.host.username} {currentRoom.host.avatar}
                    </p>
                  </div>
                  
                  {currentRoom.type === 'private' && currentRoom.code && (
                    <div className="text-center">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Room Code</p>
                      <div className="bg-purple-100 dark:bg-purple-900/30 px-4 py-2 rounded-lg">
                        <span className="text-xl font-mono font-bold text-purple-800 dark:text-purple-200">
                          {currentRoom.code}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Room Status */}
                <div className="flex items-center space-x-4">
                  <div className={`px-3 py-1 rounded-full text-white text-sm font-bold ${
                    currentRoom.status === 'waiting' ? 'bg-yellow-500' :
                    currentRoom.status === 'active' ? 'bg-green-500' : 'bg-gray-500'
                  }`}>
                    {currentRoom.status === 'waiting' ? '⏳ Waiting for players' :
                     currentRoom.status === 'active' ? '🎮 Game in progress' : '🏁 Game finished'}
                  </div>
                  
                  {currentRoom.status === 'waiting' && currentPlayer.isHost && (
                    <button
                      onClick={handleSimulateGameEnd}
                      className="px-3 py-1 bg-blue-500 text-white rounded-full text-sm hover:bg-blue-600 transition-colors"
                    >
                      🎮 Simulate Game
                    </button>
                  )}
                </div>
              </div>

              {/* Game Area Placeholder */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <div className="text-6xl mb-4">🎲</div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                    Game Board
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {currentRoom.status === 'waiting' 
                      ? 'Waiting for all players to join...'
                      : currentRoom.status === 'active'
                        ? 'Game is in progress!'
                        : 'Game has finished!'}
                  </p>
                </div>
              </div>
            </div>

            {/* Player List Sidebar */}
            <div>
              <PlayerList 
                players={currentRoom.players}
                maxPlayers={currentRoom.maxPlayers}
              />
            </div>
          </div>
        ) : (
          /* Lobby View */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Room List */}
            <div className="lg:col-span-2">
              <RoomList
                rooms={publicRooms}
                onJoinRoom={handleQuickJoinRoom}
                onRefresh={loadPublicRooms}
                isLoading={isLoading}
                joiningRoomId={joiningRoomId}
              />
            </div>

            {/* Actions Sidebar */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center space-x-2">
                  <span>🚀</span>
                  <span>Quick Actions</span>
                </h3>
                
                <div className="space-y-3">
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="w-full px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-2"
                  >
                    <span>🎮</span>
                    <span>Create Room</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      setJoinRoomId(undefined);
                      setSelectedRoomName('');
                      setJoiningRoomId(undefined);
                      setShowJoinModal(true);
                    }}
                    className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-xl font-medium hover:from-green-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-2"
                  >
                    <span>🚪</span>
                    <span>Join with Code</span>
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center space-x-2">
                  <span>📊</span>
                  <span>Stats</span>
                </h3>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Public Rooms:</span>
                    <span className="font-bold text-gray-800 dark:text-gray-200">{publicRooms.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Active Players:</span>
                    <span className="font-bold text-gray-800 dark:text-gray-200">
                      {publicRooms.reduce((total, room) => total + room.players.length, 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Theme:</span>
                    <span className="font-bold text-gray-800 dark:text-gray-200 capitalize">
                      {theme} {theme === 'light' ? '☀️' : '🌙'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateRoomModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreateRoom={handleCreateRoom}
        isLoading={isLoading}
      />

      <JoinRoomModal
        isOpen={showJoinModal}
        onClose={() => {
          setShowJoinModal(false);
          setJoinRoomId(undefined);
          setJoiningRoomId(undefined);
          setSelectedRoomName('');
        }}
        onJoinRoom={handleJoinRoom}
        isLoading={!!joiningRoomId}
        roomId={joinRoomId || undefined}
        roomName={selectedRoomName}
      />
    </div>
  );
};

export default MultiplayerLobby;