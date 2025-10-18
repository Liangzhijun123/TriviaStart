import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Scoreboard from '../Scoreboard';
import { PlayerScore } from '../../../shared/types/api';

const mockLeaderboard: PlayerScore[] = [
  {
    username: 'winner',
    score: 500,
    position: 1,
  },
  {
    username: 'runner-up',
    score: 400,
    position: 2,
  },
  {
    username: 'third-place',
    score: 300,
    position: 3,
  },
  {
    username: 'currentuser',
    score: 200,
    position: 4,
  },
];

describe('Scoreboard Component', () => {
  it('renders scoreboard with title', () => {
    render(
      <Scoreboard 
        leaderboard={mockLeaderboard} 
        currentPlayer="currentuser" 
      />
    );
    
    expect(screen.getByText('🏆 Leaderboard')).toBeInTheDocument();
  });

  it('displays all players with their scores and positions', () => {
    render(
      <Scoreboard 
        leaderboard={mockLeaderboard} 
        currentPlayer="currentuser" 
      />
    );
    
    expect(screen.getByText('winner')).toBeInTheDocument();
    expect(screen.getByText('runner-up')).toBeInTheDocument();
    expect(screen.getByText('third-place')).toBeInTheDocument();
    expect(screen.getByText('currentuser (You)')).toBeInTheDocument();
    
    // Check scores
    expect(screen.getByText('500')).toBeInTheDocument();
    expect(screen.getByText('400')).toBeInTheDocument();
    expect(screen.getByText('300')).toBeInTheDocument();
    expect(screen.getByText('200')).toBeInTheDocument();
  });

  it('shows medal icons for top 3 positions', () => {
    render(
      <Scoreboard 
        leaderboard={mockLeaderboard} 
        currentPlayer="currentuser" 
      />
    );
    
    expect(screen.getByText('🥇')).toBeInTheDocument(); // 1st place
    expect(screen.getByText('🥈')).toBeInTheDocument(); // 2nd place
    expect(screen.getByText('🥉')).toBeInTheDocument(); // 3rd place
    expect(screen.getByText('4.')).toBeInTheDocument(); // 4th place
  });

  it('highlights current player', () => {
    render(
      <Scoreboard 
        leaderboard={mockLeaderboard} 
        currentPlayer="currentuser" 
      />
    );
    
    const currentPlayerElement = screen.getByText('currentuser (You)');
    expect(currentPlayerElement).toHaveClass('text-blue-800');
  });

  it('adds special styling for winner', () => {
    render(
      <Scoreboard 
        leaderboard={mockLeaderboard} 
        currentPlayer="currentuser" 
      />
    );
    
    // Winner should have ring styling - need to find the correct parent div
    const winnerElement = screen.getByText('winner');
    const winnerRow = winnerElement.closest('.ring-2');
    expect(winnerRow).toBeInTheDocument();
  });

  it('handles empty leaderboard', () => {
    render(
      <Scoreboard 
        leaderboard={[]} 
        currentPlayer="testuser" 
      />
    );
    
    expect(screen.getByText('🏆 Leaderboard')).toBeInTheDocument();
    expect(screen.getByText('📊')).toBeInTheDocument();
    expect(screen.getByText('Scores will appear here during the game')).toBeInTheDocument();
  });

  it('displays points label for each score', () => {
    render(
      <Scoreboard 
        leaderboard={mockLeaderboard} 
        currentPlayer="currentuser" 
      />
    );
    
    const pointsLabels = screen.getAllByText('pts');
    expect(pointsLabels).toHaveLength(4); // One for each player
  });
});