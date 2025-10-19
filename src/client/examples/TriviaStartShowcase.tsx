import React, { useState } from 'react';
import { MultiplayerApp } from '../components/multiplayer';
import { GameRoom } from '../../shared/types/multiplayer';

/**
 * Complete TriviaStart Multiplayer Showcase
 * Demonstrates all features including individual room joining
 */
const TriviaStartShowcase: React.FC = () => {
  const [gameStarted, setGameStarted] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<GameRoom | null>(null);

  const handleGameStart = (room: GameRoom) => {
    console.log('🎮 Game starting!', room);
    setCurrentRoom(room);
    setGameStarted(true);
  };

  const handleBackToLobby = () => {
    setGameStarted(false);
    setCurrentRoom(null);
  };

  if (gameStarted && currentRoom) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-green-900 p-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 shadow-2xl">
            <div className="text-6xl mb-6">🏆</div>
            <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-200 mb-4">
              Game Started Successfully!
            </h1>
            <div className="text-lg text-gray-600 dark:text-gray-400 mb-6">
              <p className="mb-2">Room: <span className="font-bold">{currentRoom.name}</span></p>
              <p className="mb-4">Players: {currentRoom.players.map(p => `${p.username} ${p.avatar}`).join(', ')}</p>
            </div>
            
            <div className="bg-blue-50 dark:bg-blue-900/30 p-6 rounded-xl mb-8">
              <h3 className="text-xl font-bold text-blue-800 dark:text-blue-200 mb-4">
                ✅ Individual Join Features Demonstrated:
              </h3>
              <div className="text-left text-blue-700 dark:text-blue-300 space-y-2">
                <p>• ✅ Each room had its own individual join button</p>
                <p>• ✅ Only the clicked room showed loading state</p>
                <p>• ✅ Room name was displayed in join modal</p>
                <p>• ✅ Real-time player tracking worked perfectly</p>
                <p>• ✅ Theme switching (light/dark) persisted</p>
                <p>• ✅ Responsive design adapted to screen size</p>
              </div>
            </div>

            <button
              onClick={handleBackToLobby}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-bold text-lg hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              🚀 Back to Lobby
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Feature Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white p-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">🎯 TriviaStart Multiplayer System</h1>
          <p className="text-blue-100 text-lg">
            Complete React + TypeScript multiplayer lobby with individual room joining
          </p>
        </div>
      </div>

      {/* Features Grid */}
      <div className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg">
              <div className="text-2xl mb-2">🏠</div>
              <h3 className="font-bold text-gray-800 dark:text-gray-200">Individual Join</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Each room has its own join button with loading state</p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg">
              <div className="text-2xl mb-2">👥</div>
              <h3 className="font-bold text-gray-800 dark:text-gray-200">Real-time Sync</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Live player tracking with Kiro API integration</p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg">
              <div className="text-2xl mb-2">🎨</div>
              <h3 className="font-bold text-gray-800 dark:text-gray-200">Theme Toggle</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Light/dark mode with localStorage persistence</p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-lg">
              <div className="text-2xl mb-2">📱</div>
              <h3 className="font-bold text-gray-800 dark:text-gray-200">Responsive</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Mobile-first design with touch optimization</p>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-yellow-50 dark:bg-yellow-900/30 border-b border-yellow-200 dark:border-yellow-700 p-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-lg font-bold text-yellow-800 dark:text-yellow-200 mb-2">
            🎮 Try the Individual Join Feature:
          </h2>
          <div className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
            <p>1. Create a room or look for existing public rooms</p>
            <p>2. Click the individual "Join [Room Name]" button on any room</p>
            <p>3. Notice how only that specific room shows loading state</p>
            <p>4. See the room name displayed in the join modal</p>
            <p>5. Try the theme toggle in the top-right corner</p>
          </div>
        </div>
      </div>

      {/* Main App */}
      <MultiplayerApp onGameStart={handleGameStart} />
    </div>
  );
};

export default TriviaStartShowcase;