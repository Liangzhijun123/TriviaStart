import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { roomApi, PollingManager, ApiError } from "../api/gameApi";
import { GameRoomSummary } from "../../shared/types/api";
import GameInstructions from "./GameInstructions";

export default function Lobby() {
  const [rooms, setRooms] = useState<GameRoomSummary[]>([]);
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const navigate = useNavigate();

  // Load rooms on component mount and set up polling
  useEffect(() => {
    loadRooms();
    
    // Set up polling for room list updates
    const pollingManager = new PollingManager('lobby');
    
    const handleRoomUpdates = () => {
      loadRooms();
    };

    const handleError = (error: ApiError) => {
      console.warn('Room polling error:', error);
    };

    // Poll every 3 seconds for room list updates
    pollingManager.setInterval(3000);
    pollingManager.start(handleRoomUpdates, handleError);

    return () => {
      pollingManager.stop();
    };
  }, []);

  const loadRooms = async () => {
    try {
      const response = await roomApi.listRooms();
      setRooms(response.rooms);
      setError(null);
    } catch (err) {
      console.error('Failed to load rooms:', err);
      setError('Failed to load rooms. Please try again.');
    }
  };

  const handleCreateRoom = async () => {
    if (!username.trim()) {
      setError('Please enter your username');
      return;
    }

    setIsCreatingRoom(true);
    setError(null);

    try {
      const response = await roomApi.createRoom({
        playerUsername: username.trim()
      });
      
      // Navigate to game room
      navigate(`/game?roomId=${response.room.id}&username=${encodeURIComponent(username.trim())}`);
    } catch (err) {
      console.error('Failed to create room:', err);
      setError(err instanceof ApiError ? err.message : 'Failed to create room');
    } finally {
      setIsCreatingRoom(false);
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    if (!username.trim()) {
      setError('Please enter your username');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await roomApi.joinRoom(roomId, {
        roomId,
        playerUsername: username.trim()
      });
      
      // Navigate to game room
      navigate(`/game?roomId=${roomId}&username=${encodeURIComponent(username.trim())}`);
    } catch (err) {
      console.error('Failed to join room:', err);
      setError(err instanceof ApiError ? err.message : 'Failed to join room');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'text-green-600 bg-green-100';
      case 'playing': return 'text-yellow-600 bg-yellow-100';
      case 'finished': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'waiting': return 'Waiting for players';
      case 'playing': return 'Game in progress';
      case 'finished': return 'Game finished';
      default: return 'Unknown';
    }
  };

  const canJoinRoom = (room: GameRoomSummary) => {
    return room.status === 'waiting' && room.playerCount < 8; // Max 8 players per room
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-2 sm:p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-2">🎯 Trivia Showdown</h1>
          <p className="text-gray-600 text-sm sm:text-base">Join a room and test your knowledge!</p>
        </div>

        {/* Username Input */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-6 animate-fade-in" role="region" aria-labelledby="username-section">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="username" id="username-section" className="block text-sm font-medium text-gray-700 mb-2">
                Your Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && username.trim()) {
                    handleCreateRoom();
                  }
                }}
                placeholder="Enter your username"
                className="w-full px-4 py-3 sm:px-3 sm:py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-button"
                maxLength={20}
                aria-describedby="username-help"
                aria-required="true"
              />
              <div id="username-help" className="sr-only">
                Enter a username to create or join a trivia game room. Maximum 20 characters.
              </div>
            </div>
            <button
              onClick={handleCreateRoom}
              disabled={!username.trim() || isCreatingRoom}
              className="w-full sm:w-auto px-6 py-3 sm:py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors touch-button font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              aria-describedby="create-room-help"
            >
              {isCreatingRoom ? 'Creating...' : 'Create New Room'}
            </button>
            <div id="create-room-help" className="sr-only">
              Create a new trivia game room. Requires a username.
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div 
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 sm:mb-6 animate-fade-in"
            role="alert"
            aria-live="polite"
          >
            {error}
          </div>
        )}

        {/* Room List */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 animate-fade-in" role="region" aria-labelledby="rooms-heading">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-2">
            <h2 id="rooms-heading" className="text-lg sm:text-xl font-semibold text-gray-800">Available Rooms</h2>
            <button
              onClick={loadRooms}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium self-start sm:self-auto touch-button focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded"
              aria-label="Refresh room list"
            >
              🔄 Refresh
            </button>
          </div>

          {rooms.length === 0 ? (
            <div className="text-center py-8 text-gray-500" role="status" aria-live="polite">
              <div className="text-4xl mb-2" aria-hidden="true">🎮</div>
              <p className="text-sm sm:text-base">No rooms available. Create one to get started!</p>
            </div>
          ) : (
            <div className="space-y-3" role="list" aria-label="Available game rooms">
              {rooms.map((room, index) => (
                <div
                  key={room.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors gap-3 sm:gap-0"
                  role="listitem"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                      <h3 className="font-medium text-gray-800 text-sm sm:text-base" id={`room-${room.id}-title`}>
                        Room {room.id.slice(-6)}
                      </h3>
                      <span 
                        className={`px-2 py-1 rounded-full text-xs font-medium self-start ${getStatusColor(room.status)}`}
                        aria-label={`Room status: ${getStatusText(room.status)}`}
                      >
                        {getStatusText(room.status)}
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs sm:text-sm text-gray-600">
                      <span aria-label={`${room.playerCount} of 8 players`}>👥 {room.playerCount}/8 players</span>
                      <span className="hidden sm:inline" aria-label={`Created at ${new Date(room.createdAt).toLocaleTimeString()}`}>
                        🕒 Created {new Date(room.createdAt).toLocaleTimeString()}
                      </span>
                      <span className="sm:hidden" aria-label={`Created at ${new Date(room.createdAt).toLocaleTimeString()}`}>
                        🕒 {new Date(room.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleJoinRoom(room.id)}
                    disabled={!username.trim() || !canJoinRoom(room) || isLoading}
                    className={`w-full sm:w-auto px-4 py-3 sm:py-2 rounded-md font-medium transition-colors touch-button focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      canJoinRoom(room) && username.trim()
                        ? 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed focus:ring-gray-400'
                    }`}
                    aria-describedby={`room-${room.id}-title`}
                    aria-label={`Join room ${room.id.slice(-6)} with ${room.playerCount} players`}
                  >
                    {isLoading ? 'Joining...' : canJoinRoom(room) ? 'Join' : 'Full/Unavailable'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Game Instructions */}
        <GameInstructions />

        {/* Quick Start Instructions */}
        <div className="mt-4 sm:mt-6 text-center text-xs sm:text-sm text-gray-600 px-2">
          <p>Enter your username and create a new room or join an existing one to start playing!</p>
          <p className="mt-1">Games start automatically when 2 or more players join a room.</p>
        </div>
      </div>
    </div>
  );
}
