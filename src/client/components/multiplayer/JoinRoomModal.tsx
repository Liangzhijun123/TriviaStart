import React, { useState } from 'react';
import { JoinRoomRequest } from '../../../shared/types/multiplayer';

interface JoinRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoinRoom: (request: JoinRoomRequest) => Promise<void>;
  isLoading?: boolean;
  roomId?: string | undefined; // Pre-filled room ID for public rooms
  roomName?: string; // Room name for display
}

const JoinRoomModal: React.FC<JoinRoomModalProps> = ({
  isOpen,
  onClose,
  onJoinRoom,
  isLoading = false,
  roomId,
  roomName
}) => {
  const [formData, setFormData] = useState({
    username: '',
    roomCode: '',
    joinType: roomId ? 'public' : 'private' // 'public' or 'private'
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 2) {
      newErrors.username = 'Username must be at least 2 characters';
    } else if (formData.username.length > 20) {
      newErrors.username = 'Username must be less than 20 characters';
    }

    if (formData.joinType === 'private' && !formData.roomCode.trim()) {
      newErrors.roomCode = 'Room code is required for private rooms';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const request: JoinRoomRequest = {
        username: formData.username.trim(),
        ...(formData.joinType === 'public' && roomId 
          ? { roomId } 
          : { roomCode: formData.roomCode.trim().toUpperCase() }
        )
      };

      await onJoinRoom(request);
      
      // Reset form on success
      setFormData({
        username: '',
        roomCode: '',
        joinType: roomId ? 'public' : 'private'
      });
      setErrors({});
    } catch (error) {
      console.error('Error joining room:', error);
      setErrors({ submit: error instanceof Error ? error.message : 'Failed to join room' });
    }
  };

  const handleClose = () => {
    setFormData({
      username: '',
      roomCode: '',
      joinType: roomId ? 'public' : 'private'
    });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-gray-700 transform transition-all">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center space-x-2">
              <span>🚪</span>
              <span>Join Room</span>
            </h2>
            <button
              onClick={handleClose}
              className="text-white hover:text-gray-200 text-2xl font-bold transition-colors"
              disabled={isLoading}
            >
              ×
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Your Username *
            </label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
              placeholder="Enter your username"
              maxLength={20}
              disabled={isLoading}
            />
            {errors.username && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.username}</p>
            )}
          </div>

          {/* Join Type Toggle (only show if no roomId provided) */}
          {!roomId && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Join Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, joinType: 'public' })}
                  className={`p-3 rounded-xl border-2 transition-all ${
                    formData.joinType === 'public'
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-400 dark:hover:border-gray-500'
                  }`}
                  disabled={isLoading}
                >
                  <div className="text-center">
                    <div className="text-xl mb-1">🌍</div>
                    <div className="text-sm font-medium">Public Room</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, joinType: 'private' })}
                  className={`p-3 rounded-xl border-2 transition-all ${
                    formData.joinType === 'private'
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-400 dark:hover:border-gray-500'
                  }`}
                  disabled={isLoading}
                >
                  <div className="text-center">
                    <div className="text-xl mb-1">🔒</div>
                    <div className="text-sm font-medium">Private Code</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Room Code (for private rooms or when no roomId) */}
          {(formData.joinType === 'private' || !roomId) && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Room Code *
              </label>
              <input
                type="text"
                value={formData.roomCode}
                onChange={(e) => setFormData({ ...formData, roomCode: e.target.value.toUpperCase() })}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors font-mono text-center text-lg tracking-widest"
                placeholder="ABCD12"
                maxLength={6}
                disabled={isLoading}
                style={{ textTransform: 'uppercase' }}
              />
              {errors.roomCode && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.roomCode}</p>
              )}
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Enter the 6-character room code provided by the host
              </p>
            </div>
          )}

          {/* Room Info (for public rooms) */}
          {roomId && (
            <div className="p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700 rounded-xl">
              <div className="flex items-center space-x-2">
                <span className="text-green-600 dark:text-green-400">🎯</span>
                <div>
                  <p className="text-sm font-medium text-green-800 dark:text-green-200">
                    Joining Public Room
                  </p>
                  {roomName && (
                    <p className="text-sm font-bold text-green-700 dark:text-green-300">
                      "{roomName}"
                    </p>
                  )}
                  <p className="text-xs text-green-600 dark:text-green-400">
                    Room ID: {roomId}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Submit Error */}
          {errors.submit && (
            <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-xl">
              <p className="text-sm text-red-600 dark:text-red-400">{errors.submit}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-xl font-medium hover:bg-gray-600 transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-xl font-medium hover:from-green-600 hover:to-blue-700 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Joining...</span>
                </>
              ) : (
                <>
                  <span>🚀</span>
                  <span>Join Room</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JoinRoomModal;