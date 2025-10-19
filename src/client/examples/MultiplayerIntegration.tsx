import React, { useState } from 'react';
import { MultiplayerApp } from '../components/multiplayer';
import { GameRoom } from '../../shared/types/multiplayer';

// Example integration with existing TriviaStart game
const MultiplayerIntegration: React.FC = () => {
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'finished'>('lobby');
  const [currentRoom, setCurrentRoom] = useState<GameRoom | null>(null);

  const handleGameStart = (room: GameRoom) => {
    console.log('🎮 Game starting!', room);
    setCurrentRoom(room);
    setGameState('playing');
    
    // Here you would typically:
    // 1. Initialize your game board
    // 2. Set up player positions
    // 3. Load questions
    // 4. Start the game loop
  };

  const handleGameEnd = (winner: string, scores: Record<string, number>) => {
    console.log('🏆 Game finished!', { winner, scores });
    setGameState('finished');
    
    // Game results are automatically posted to Reddit by the Kiro API
  };

  const handleBackToLobby = () => {
    setGameState('lobby');
    setCurrentRoom(null);
  };

  return (
    <div className="min-h-screen">
      {gameState === 'lobby' && (
        <MultiplayerApp onGameStart={handleGameStart} />
      )}
      
      {gameState === 'playing' && currentRoom && (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-purple-900 p-8">
          <div className="max-w-6xl mx-auto">
            {/* Game Header */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-8 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200">
                    🎯 {currentRoom.name}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400">
                    Game in progress with {currentRoom.players.length} players
                  </p>
                </div>
                <button
                  onClick={handleBackToLobby}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  Leave Game
                </button>
              </div>
            </div>

            {/* Game Board Placeholder */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-12 shadow-lg text-center">
              <div className="text-6xl mb-6">🎲</div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                Game Board
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                This is where your existing game components would go!
              </p>
              
              {/* Player List */}
              <div className="flex justify-center space-x-4 mb-6">
                {currentRoom.players.map((player, index) => (
                  <div key={player.id} className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold mb-2">
                      {player.avatar}
                    </div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {player.username}
                    </p>
                    {player.isHost && (
                      <span className="text-xs text-yellow-600">👑 Host</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Demo Game End Button */}
              <button
                onClick={() => handleGameEnd(currentRoom.players[0].username, {
                  [currentRoom.players[0].id]: 1500,
                  [currentRoom.players[1]?.id || 'player2']: 1200
                })}
                className="px-6 py-3 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 transition-colors"
              >
                🏁 Simulate Game End
              </button>
            </div>
          </div>
        </div>
      )}
      
      {gameState === 'finished' && (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-green-900 flex items-center justify-center p-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-12 shadow-2xl text-center max-w-2xl">
            <div className="text-6xl mb-6">🏆</div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">
              Game Finished!
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Results have been posted to Reddit automatically.
            </p>
            <button
              onClick={handleBackToLobby}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-bold hover:from-blue-600 hover:to-purple-700 transition-all"
            >
              🚀 Back to Lobby
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiplayerIntegration;