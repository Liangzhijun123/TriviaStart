import React from 'react';
import { MultiplayerApp } from '../components/multiplayer';
import { GameRoom } from '../../shared/types/multiplayer';

/**
 * Demo showcasing individual room join functionality
 * Each room has its own join button with individual loading states
 */
const IndividualJoinDemo: React.FC = () => {
  const handleGameStart = (room: GameRoom) => {
    console.log('🎮 Game starting in room:', room.name);
    console.log('👥 Players:', room.players.map(p => p.username));
    
    // Show a notification or transition to game
    alert(`🚀 Game starting in "${room.name}"!\n\nPlayers:\n${room.players.map(p => `• ${p.username} ${p.avatar}`).join('\n')}`);
  };

  return (
    <div className="min-h-screen">
      {/* Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/30 border-b border-blue-200 dark:border-blue-700 p-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg font-bold text-blue-800 dark:text-blue-200 mb-2">
            🎯 Individual Room Join Demo
          </h2>
          <div className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
            <p>• Each room has its own individual "Join Room" button</p>
            <p>• Clicking join shows loading state for that specific room only</p>
            <p>• Room name is displayed in the join modal for clarity</p>
            <p>• Try creating multiple rooms and joining different ones!</p>
          </div>
        </div>
      </div>

      {/* Main App */}
      <MultiplayerApp onGameStart={handleGameStart} />
    </div>
  );
};

export default IndividualJoinDemo;