import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import PlayerList from '../PlayerList';
import { Player, GameState } from '../../../shared/types/api';

const mockPlayers: Player[] = [
  {
    username: 'player1',
    score: 100,
    answers: [],
    joinedAt: Date.now(),
    isConnected: true,
  },
  {
    username: 'player2',
    score: 50,
    answers: [],
    joinedAt: Date.now(),
    isConnected: false,
  },
  {
    username: 'currentuser',
    score: 75,
    answers: [],
    joinedAt: Date.now(),
    isConnected: true,
  },
];

const mockGameState: GameState = {
  roomId: 'test-room',
  currentQuestion: 1,
  questionStartTime: Date.now(),
  timeRemaining: 20,
  playersAnswered: ['player1'],
  leaderboard: [],
};

describe('PlayerList Component', () => {
  it('renders player list with correct player count', () => {
    render(
      <PlayerList 
        players={mockPlayers} 
        currentPlayer="currentuser" 
      />
    );
    
    expect(screen.getByText('👥 Players (3)')).toBeInTheDocument();
  });

  it('displays all players with their scores', () => {
    render(
      <PlayerList 
        players={mockPlayers} 
        currentPlayer="currentuser" 
      />
    );
    
    expect(screen.getByText('player1')).toBeInTheDocument();
    expect(screen.getByText('player2')).toBeInTheDocument();
    expect(screen.getByText('currentuser (You)')).toBeInTheDocument();
    
    // Check scores
    expect(screen.getByText('100')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
    expect(screen.getByText('75')).toBeInTheDocument();
  });

  it('shows connection status icons', () => {
    render(
      <PlayerList 
        players={mockPlayers} 
        currentPlayer="currentuser" 
      />
    );
    
    // Should show green circles for connected players and red for disconnected
    // The legend also contains these icons, so we expect more than just the player icons
    const playerRows = screen.getAllByText(/🟢|🔴/);
    expect(playerRows.length).toBeGreaterThanOrEqual(3); // At least one icon per player
  });

  it('highlights current player', () => {
    render(
      <PlayerList 
        players={mockPlayers} 
        currentPlayer="currentuser" 
      />
    );
    
    const currentPlayerElement = screen.getByText('currentuser (You)');
    expect(currentPlayerElement).toHaveClass('text-blue-800');
  });

  it('shows answer status during gameplay', () => {
    render(
      <PlayerList 
        players={mockPlayers} 
        currentPlayer="currentuser" 
        gameState={mockGameState}
      />
    );
    
    // Should show answer status icons
    const answerIcons = screen.getAllByText(/✅|⏳/);
    expect(answerIcons.length).toBeGreaterThan(0);
  });

  it('displays legend with connection and answer status', () => {
    render(
      <PlayerList 
        players={mockPlayers} 
        currentPlayer="currentuser" 
        gameState={mockGameState}
      />
    );
    
    expect(screen.getByText('🟢 Online')).toBeInTheDocument();
    expect(screen.getByText('🔴 Offline')).toBeInTheDocument();
    expect(screen.getByText('✅ Answered')).toBeInTheDocument();
    expect(screen.getByText('⏳ Thinking')).toBeInTheDocument();
  });

  it('handles empty player list', () => {
    render(
      <PlayerList 
        players={[]} 
        currentPlayer="testuser" 
      />
    );
    
    expect(screen.getByText('👥 Players (0)')).toBeInTheDocument();
  });
});