import React from 'react';
import { MultiplayerThemeProvider } from '../../contexts/MultiplayerThemeContext';
import MultiplayerLobby from './MultiplayerLobby';
import { GameRoom } from '../../../shared/types/multiplayer';

interface MultiplayerAppProps {
  onGameStart?: (room: GameRoom) => void;
  className?: string;
}

const MultiplayerApp: React.FC<MultiplayerAppProps> = ({ onGameStart, className }) => {
  const handleGameStart = (room: GameRoom) => {
    console.log('🎮 Game starting for room:', room.name);
    
    // Call parent callback if provided
    if (onGameStart) {
      onGameStart(room);
    }
    
    // Here you would typically navigate to the game screen
    // For now, we'll just log the event
    console.log('🚀 Transitioning to game screen...', {
      roomId: room.id,
      players: room.players.map(p => p.username),
      host: room.host.username
    });
  };

  return (
    <MultiplayerThemeProvider>
      <div className={`min-h-screen ${className}`}>
        <MultiplayerLobby onGameStart={handleGameStart} />
      </div>
    </MultiplayerThemeProvider>
  );
};

export default MultiplayerApp;