import React from 'react';
import { GameRoom } from '../../../shared/types/multiplayer';

interface RoomListProps {
  rooms: GameRoom[];
  onJoinRoom: (roomId: string, roomName: string) => void;
  onRefresh: () => void;
  isLoading?: boolean;
  joiningRoomId?: string | undefined; // Track which room is currently being joined
  className?: string;
}

const RoomList: React.FC<RoomListProps> = ({
  rooms,
  onJoinRoom,
  onRefresh,
  isLoading = false,
  joiningRoomId,
  className = ''
}) => {
  const getStatusBadge = (room: GameRoom) => {
    const badges = {
      waiting: { color: 'bg-yellow-500', text: 'Waiting', icon: '⏳' },
      active: { color: 'bg-green-500', text: 'Playing', icon: '🎮' },
      finished: { color: 'bg-gray-500', text: 'Finished', icon: '🏁' },
    };

    const badge = badges[room.status];
    return (
      <span
        className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-white text-xs font-bold ${badge.color}`}
      >
        <span>{badge.icon}</span>
        <span>{badge.text}</span>
      </span>
    );
  };

  const getRoomTypeIcon = (type: string) => {
    return type === 'public' ? '🌍' : '🔒';
  };

  const getTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 flex items-center space-x-2">
            <span>🏠</span>
            <span>Public Rooms</span>
          </h2>
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
            title="Refresh rooms"
          >
            <div className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`}>
              🔄
            </div>
          </button>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {rooms.length} room{rooms.length !== 1 ? 's' : ''} available
        </p>
      </div>

      {/* Room List */}
      <div className="p-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600 dark:text-gray-400">Loading rooms...</span>
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏜️</div>
            <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-2">
              No public rooms available
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
              Be the first to create a room and start playing!
            </p>
            <button
              onClick={onRefresh}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Refresh
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {rooms.map((room) => (
              <div
                key={room.id}
                className="p-4 border border-gray-200 dark:border-gray-600 rounded-xl hover:border-blue-300 dark:hover:border-blue-500 hover:shadow-md transition-all bg-gray-50 dark:bg-gray-700"
              >
                {/* Room Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-lg">{getRoomTypeIcon(room.type)}</span>
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                        {room.name}
                      </h3>
                      {getStatusBadge(room)}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Hosted by <span className="font-medium">{room.host.username}</span>
                      {room.host.avatar && <span className="ml-1">{room.host.avatar}</span>}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {room.players.length}/{room.maxPlayers}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {getTimeAgo(room.createdAt)}
                    </div>
                  </div>
                </div>

                {/* Players Preview */}
                <div className="flex items-center space-x-2 mb-4">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Players:</span>
                  <div className="flex items-center space-x-1">
                    {room.players.slice(0, 4).map((player) => (
                      <div
                        key={player.id}
                        className="relative"
                        title={player.username}
                      >
                        <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {player.avatar || player.username.charAt(0).toUpperCase()}
                        </div>
                        {player.isHost && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-500 rounded-full flex items-center justify-center">
                            <span className="text-xs">👑</span>
                          </div>
                        )}
                      </div>
                    ))}
                    {room.players.length > 4 && (
                      <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        +{room.players.length - 4}
                      </div>
                    )}
                    {/* Empty slots */}
                    {Array.from({ length: Math.min(3, room.maxPlayers - room.players.length) }, (_, i) => (
                      <div
                        key={`empty-${i}`}
                        className="w-6 h-6 border-2 border-dashed border-gray-300 dark:border-gray-500 rounded-full flex items-center justify-center"
                      >
                        <span className="text-gray-400 text-xs">+</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Join Button */}
                <button
                  onClick={() => onJoinRoom(room.id, room.name)}
                  disabled={
                    room.players.length >= room.maxPlayers || 
                    room.status !== 'waiting' || 
                    joiningRoomId === room.id
                  }
                  className={`
                    w-full py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center space-x-2
                    ${
                      room.players.length >= room.maxPlayers || room.status !== 'waiting'
                        ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                        : joiningRoomId === room.id
                          ? 'bg-blue-500 text-white cursor-wait'
                          : 'bg-gradient-to-r from-green-500 to-blue-600 text-white hover:from-green-600 hover:to-blue-700 hover:shadow-lg transform hover:scale-[1.02]'
                    }
                  `}
                >
                  {joiningRoomId === room.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Joining...</span>
                    </>
                  ) : room.players.length >= room.maxPlayers ? (
                    <>
                      <span>🚫</span>
                      <span>Room Full</span>
                    </>
                  ) : room.status === 'active' ? (
                    <>
                      <span>🎮</span>
                      <span>Game in Progress</span>
                    </>
                  ) : room.status === 'finished' ? (
                    <>
                      <span>🏁</span>
                      <span>Game Finished</span>
                    </>
                  ) : (
                    <>
                      <span>🚀</span>
                      <span>Join "{room.name}"</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomList;