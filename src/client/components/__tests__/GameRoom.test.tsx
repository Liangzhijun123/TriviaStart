import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import GameRoom from '../GameRoom';
import * as gameApi from '../../api/gameApi';

// Mock the gameApi
vi.mock('../../api/gameApi', () => ({
  gameApi: {
    getGameStatus: vi.fn(),
    getCurrentQuestion: vi.fn(),
    startGame: vi.fn(),
    submitAnswer: vi.fn(),
  },
  PollingManager: vi.fn().mockImplementation(() => ({
    start: vi.fn(),
    stop: vi.fn(),
  })),
}));

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useSearchParams: () => [
      new URLSearchParams('?roomId=test-room&username=testuser'),
    ],
  };
});

const renderGameRoom = () => {
  return render(
    <BrowserRouter>
      <GameRoom />
    </BrowserRouter>
  );
};

describe('GameRoom Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock game status response
    vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
      status: 'success',
      gameState: {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 30,
        playersAnswered: [],
        leaderboard: [],
      },
      room: {
        id: 'test-room',
        players: [
          {
            username: 'testuser',
            score: 0,
            answers: [],
            joinedAt: Date.now(),
            isConnected: true,
          },
        ],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      },
    });
  });

  it('renders loading state initially', () => {
    renderGameRoom();
    expect(screen.getByText('Loading game...')).toBeInTheDocument();
  });

  it('renders waiting state when game has not started', async () => {
    renderGameRoom();
    
    await waitFor(() => {
      expect(screen.getByText('Waiting for Game to Start')).toBeInTheDocument();
      expect(screen.getByText('Waiting for more players to join. Need at least 2 players to start.')).toBeInTheDocument();
    });
  });

  it('shows start game button when enough players are present', async () => {
    // Mock room with 2 players
    vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
      status: 'success',
      gameState: {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 30,
        playersAnswered: [],
        leaderboard: [],
      },
      room: {
        id: 'test-room',
        players: [
          {
            username: 'testuser',
            score: 0,
            answers: [],
            joinedAt: Date.now(),
            isConnected: true,
          },
          {
            username: 'player2',
            score: 0,
            answers: [],
            joinedAt: Date.now(),
            isConnected: true,
          },
        ],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      },
    });

    renderGameRoom();
    
    await waitFor(() => {
      expect(screen.getByText('Ready to start! Click the button below to begin the game.')).toBeInTheDocument();
      expect(screen.getByText('Start Game')).toBeInTheDocument();
    });
  });

  it('starts game when start button is clicked', async () => {
    // Mock room with 2 players
    vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
      status: 'success',
      gameState: {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 30,
        playersAnswered: [],
        leaderboard: [],
      },
      room: {
        id: 'test-room',
        players: [
          { username: 'testuser', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
          { username: 'player2', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
        ],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      },
    });

    vi.mocked(gameApi.gameApi.startGame).mockResolvedValue({
      status: 'success',
      gameState: {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 30,
        playersAnswered: [],
        leaderboard: [],
      },
    });

    renderGameRoom();
    
    await waitFor(() => {
      const startButton = screen.getByText('Start Game');
      fireEvent.click(startButton);
    });
    
    expect(gameApi.gameApi.startGame).toHaveBeenCalledWith('test-room');
  });

  it('displays question and answer options during gameplay', async () => {
    // Mock playing state
    vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
      status: 'success',
      gameState: {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 25,
        playersAnswered: [],
        leaderboard: [],
      },
      room: {
        id: 'test-room',
        players: [
          { username: 'testuser', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
        ],
        status: 'playing',
        currentQuestion: 1,
        questions: [],
        createdAt: Date.now(),
      },
    });

    vi.mocked(gameApi.gameApi.getCurrentQuestion).mockResolvedValue({
      status: 'success',
      question: {
        id: 'q1',
        text: 'What is the capital of France?',
        options: ['London', 'Berlin', 'Paris', 'Madrid'],
        correctAnswer: 2,
        category: 'Geography',
        difficulty: 'easy',
      },
      timeRemaining: 25,
    });

    renderGameRoom();
    
    await waitFor(() => {
      expect(screen.getByText('What is the capital of France?')).toBeInTheDocument();
      expect(screen.getByText('London')).toBeInTheDocument();
      expect(screen.getByText('Berlin')).toBeInTheDocument();
      expect(screen.getByText('Paris')).toBeInTheDocument();
      expect(screen.getByText('Madrid')).toBeInTheDocument();
      expect(screen.getByText('Geography')).toBeInTheDocument();
    });
  });

  it('allows answer selection and submission', async () => {
    // Mock playing state with question
    vi.mocked(gameApi.gameApi.getGameStatus).mockResolvedValue({
      status: 'success',
      gameState: {
        roomId: 'test-room',
        currentQuestion: 1,
        questionStartTime: Date.now(),
        timeRemaining: 25,
        playersAnswered: [],
        leaderboard: [],
      },
      room: {
        id: 'test-room',
        players: [
          { username: 'testuser', score: 0, answers: [], joinedAt: Date.now(), isConnected: true },
        ],
        status: 'playing',
        currentQuestion: 1,
        questions: [],
        createdAt: Date.now(),
      },
    });

    vi.mocked(gameApi.gameApi.getCurrentQuestion).mockResolvedValue({
      status: 'success',
      question: {
        id: 'q1',
        text: 'What is the capital of France?',
        options: ['London', 'Berlin', 'Paris', 'Madrid'],
        correctAnswer: 2,
        category: 'Geography',
        difficulty: 'easy',
      },
      timeRemaining: 25,
    });

    vi.mocked(gameApi.gameApi.submitAnswer).mockResolvedValue({
      status: 'success',
      isCorrect: true,
      correctAnswer: 2,
      playerScore: 100,
      leaderboard: [],
    });

    renderGameRoom();
    
    await waitFor(() => {
      expect(screen.getByText('What is the capital of France?')).toBeInTheDocument();
    });

    const parisOption = screen.getByText('Paris').closest('button');
    fireEvent.click(parisOption!);

    await waitFor(() => {
      const submitButton = screen.getByText('Submit Answer');
      expect(submitButton).not.toBeDisabled();
      fireEvent.click(submitButton);
    });

    expect(gameApi.gameApi.submitAnswer).toHaveBeenCalledWith('test-room', {
      roomId: 'test-room',
      playerUsername: 'testuser',
      questionId: 'q1',
      selectedOption: 2,
      submittedAt: expect.any(Number),
    });
  });
});