import React from 'react';
import { MultiplayerApp } from '../components/multiplayer';
import { GameRoom } from '../../shared/types/multiplayer';

const MultiplayerDemo: React.FC = () => {
  const handleGameStart = (room: GameRoom) => {
    // This would typically navigate to your game component
    console.log('🎮 Game started!', room);
    
    // Example: You could navigate to a game route here
    // navigate(`/game/${room.id}`);
    
    // Or show a game component
    alert(`Game starting in room: ${room.name}\nPlayers: ${room.players.map(p => p.username).join(', ')}`);
  };

  return (
    <div className="min-h-screen">
      <MultiplayerApp onGameStart={handleGameStart} />
    </div>
  );
};

export default MultiplayerDemo;