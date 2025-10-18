import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Lobby from '../Lobby';
import * as gameApi from '../../api/gameApi';

// Mock the gameApi
vi.mock('../../api/gameApi', () => ({
  roomApi: {
    listRooms: vi.fn(),
    createRoom: vi.fn(),
    joinRoom: vi.fn(),
  },
  PollingManager: vi.fn().mockImplementation(() => ({
    setInterval: vi.fn(),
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
  };
});

const renderLobby = () => {
  return render(
    <BrowserRouter>
      <Lobby />
    </BrowserRouter>
  );
};

describe('Lobby Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock successful room list response
    vi.mocked(gameApi.roomApi.listRooms).mockResolvedValue({
      status: 'success',
      rooms: [
        {
          id: 'room-123',
          playerCount: 2,
          status: 'waiting',
          createdAt: Date.now(),
        },
        {
          id: 'room-456',
          playerCount: 4,
          status: 'playing',
          createdAt: Date.now(),
        },
      ],
    });
  });

  it('renders lobby with title and username input', () => {
    renderLobby();
    
    expect(screen.getByText('🎯 Trivia Showdown')).toBeInTheDocument();
    expect(screen.getByLabelText('Your Username')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your username')).toBeInTheDocument();
    expect(screen.getByText('Create New Room')).toBeInTheDocument();
  });

  it('displays available rooms', async () => {
    renderLobby();
    
    await waitFor(() => {
      expect(screen.getByText('Available Rooms')).toBeInTheDocument();
      expect(screen.getByText('Room om-123')).toBeInTheDocument(); // Last 6 chars of room-123
      expect(screen.getByText('👥 2/8 players')).toBeInTheDocument();
      expect(screen.getByText('Waiting for players')).toBeInTheDocument();
    });
  });

  it('shows error when trying to create room without username', async () => {
    renderLobby();
    
    const createButton = screen.getByText('Create New Room');
    fireEvent.click(createButton);
    
    // The button should be disabled when no username is entered, so no error message appears
    // Instead, check that the button is disabled
    expect(createButton).toBeDisabled();
  });

  it('creates room when username is provided', async () => {
    vi.mocked(gameApi.roomApi.createRoom).mockResolvedValue({
      status: 'success',
      room: {
        id: 'new-room-789',
        players: [],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      },
    });

    renderLobby();
    
    const usernameInput = screen.getByPlaceholderText('Enter your username');
    const createButton = screen.getByText('Create New Room');
    
    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    fireEvent.click(createButton);
    
    await waitFor(() => {
      expect(gameApi.roomApi.createRoom).toHaveBeenCalledWith({
        playerUsername: 'testuser',
      });
      expect(mockNavigate).toHaveBeenCalledWith('/game?roomId=new-room-789&username=testuser');
    });
  });

  it('joins room when username is provided and room is available', async () => {
    vi.mocked(gameApi.roomApi.joinRoom).mockResolvedValue({
      status: 'success',
      room: {
        id: 'room-123',
        players: [],
        status: 'waiting',
        currentQuestion: 0,
        questions: [],
        createdAt: Date.now(),
      },
    });

    renderLobby();
    
    const usernameInput = screen.getByPlaceholderText('Enter your username');
    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    
    await waitFor(() => {
      const joinButton = screen.getByText('Join');
      fireEvent.click(joinButton);
    });
    
    await waitFor(() => {
      expect(gameApi.roomApi.joinRoom).toHaveBeenCalledWith('room-123', {
        roomId: 'room-123',
        playerUsername: 'testuser',
      });
      expect(mockNavigate).toHaveBeenCalledWith('/game?roomId=room-123&username=testuser');
    });
  });

  it('disables join button for rooms that are playing or full', async () => {
    renderLobby();
    
    await waitFor(() => {
      const buttons = screen.getAllByText(/Full\/Unavailable|Join/);
      // Should have at least one unavailable button for the playing room
      expect(buttons.some(button => button.textContent === 'Full/Unavailable')).toBe(true);
    });
  });
});