# TriviaStart Multiplayer System

A comprehensive React + TypeScript multiplayer lobby system for the TriviaStart trivia board game, featuring room creation, player management, and real-time synchronization using Kiro's multiplayer API.

## Features

### 🎮 Room Management
- **Public Rooms**: Visible in lobby, anyone can join
- **Private Rooms**: Invite-only with unique 6-character codes
- **Auto-start**: Games begin automatically when rooms reach capacity
- **Real-time Updates**: Live player tracking and room state synchronization

### 👥 Player System
- **Username Tracking**: Unique usernames per room
- **Avatar System**: Emoji-based player avatars
- **Host Management**: Automatic host transfer when host leaves
- **Connection Status**: Live online/offline indicators

### 🎨 UI/UX Features
- **Light/Dark Theme**: Toggle with persistent localStorage
- **Responsive Design**: Mobile-first Tailwind CSS styling
- **Smooth Animations**: Transitions and hover effects
- **Dashboard Layout**: Clean, game-like interface

### 🔧 Integration
- **Kiro API**: Placeholder service with realistic mock data
- **Reddit Integration**: Automatic game result posting
- **Room Lifecycle**: Complete create → play → finish → cleanup flow

## Components

### Core Components

#### `MultiplayerApp`
Main application wrapper with theme provider.

```tsx
import { MultiplayerApp } from './components/multiplayer';

<MultiplayerApp onGameStart={(room) => console.log('Game started!', room)} />
```

#### `MultiplayerLobby`
Primary lobby interface with room list and player management.

#### `ThemeToggle`
Light/dark mode toggle with smooth animations.

#### `PlayerList`
Real-time player display with avatars, host indicators, and connection status.

### Modal Components

#### `CreateRoomModal`
Room creation form with validation:
- Username input (2-20 characters)
- Room name (3-30 characters)
- Public/Private type selection
- Max players (2-6)

#### `JoinRoomModal`
Room joining interface:
- Username input
- Public room ID or private room code
- Automatic validation and error handling

#### `RoomList`
Public room browser with:
- Real-time room status
- Player previews
- **Individual join buttons** for each room
- Individual loading states per room
- Room-specific join feedback
- Auto-refresh every 30 seconds

## API Integration

### Kiro API Service (`kiroAPI`)

The system uses a mock Kiro API service that simulates real multiplayer functionality:

```typescript
// Create a room
const room = await kiroAPI.createRoom({
  username: 'Player1',
  roomName: 'My Game',
  type: 'public',
  maxPlayers: 6
});

// Join a room
const joinedRoom = await kiroAPI.joinRoom({
  username: 'Player2',
  roomId: 'room-123'
});

// Listen for state changes
kiroAPI.onStateChange(roomId, (updatedRoom) => {
  console.log('Room updated:', updatedRoom);
});
```

### Reddit Integration

Game results are automatically posted to Reddit when games finish:

```typescript
// Automatic posting after game completion
await kiroAPI.postGameResult({
  roomId: 'room-123',
  winner: winnerPlayer,
  players: allPlayers,
  finalScores: { 'player1': 1500, 'player2': 1200 },
  gameEndedAt: Date.now()
});
```

## Usage Examples

### Basic Integration

```tsx
import React from 'react';
import { MultiplayerApp } from './components/multiplayer';

function App() {
  const handleGameStart = (room) => {
    // Navigate to game screen or start game logic
    console.log('Starting game for room:', room.name);
  };

  return <MultiplayerApp onGameStart={handleGameStart} />;
}
```

### Custom Theme Integration

```tsx
import { MultiplayerThemeProvider, useMultiplayerTheme } from './contexts/MultiplayerThemeContext';

function CustomComponent() {
  const { theme, toggleTheme } = useMultiplayerTheme();
  
  return (
    <div className={theme === 'dark' ? 'dark-styles' : 'light-styles'}>
      <button onClick={toggleTheme}>Toggle Theme</button>
    </div>
  );
}

// Wrap with provider
<MultiplayerThemeProvider>
  <CustomComponent />
</MultiplayerThemeProvider>
```

### Individual Component Usage

```tsx
import { PlayerList, CreateRoomModal, RoomList } from './components/multiplayer';

// Use individual components
<PlayerList players={players} maxPlayers={6} />
<CreateRoomModal isOpen={true} onCreateRoom={handleCreate} onClose={handleClose} />
<RoomList 
  rooms={rooms} 
  onJoinRoom={(roomId, roomName) => handleJoin(roomId, roomName)} 
  onRefresh={handleRefresh}
  joiningRoomId={currentlyJoiningRoomId} // Optional: show loading state
/>
```

### Individual Room Join Features

Each room in the lobby has its own dedicated join button with:

- **Individual Loading States**: Only the clicked room shows loading spinner
- **Room-Specific Feedback**: Join button shows "Join [Room Name]" 
- **Disabled State Management**: Rooms become unclickable when full or in-game
- **Visual Feedback**: Hover effects and animations per room
- **Error Handling**: Failed joins only affect the specific room

```tsx
// Enhanced join handler with room context
const handleJoinRoom = (roomId: string, roomName: string) => {
  console.log(`Joining room: ${roomName} (${roomId})`);
  // Show loading state for this specific room
  // Open join modal with pre-filled room info
};
```

## Styling

The system uses Tailwind CSS with a comprehensive design system:

### Color Palette
- **Primary**: Blue to Purple gradients
- **Secondary**: Green to Blue gradients  
- **Accent**: Yellow/Orange for highlights
- **Neutral**: Gray scales for backgrounds

### Dark Mode
Automatic dark mode support with:
- `dark:` prefixed classes
- Smooth color transitions
- Persistent theme storage

### Responsive Design
- Mobile-first approach
- Touch-friendly interactions
- Adaptive layouts for all screen sizes

## Development

### Mock Data
The system includes realistic mock data for development:
- Sample rooms with different states
- Mock players with avatars
- Simulated network delays
- Automatic room cleanup

### Testing Features
- Room creation/joining simulation
- Game completion simulation
- State change notifications
- Error handling scenarios

### Performance
- Optimized re-renders with React hooks
- Efficient state management
- Minimal bundle size impact
- 60fps smooth animations

## Integration with Existing Game

To integrate with your existing TriviaStart game:

1. **Install the multiplayer system**:
   ```tsx
   import { MultiplayerApp } from './components/multiplayer';
   ```

2. **Handle game start events**:
   ```tsx
   const handleGameStart = (room) => {
     // Transition to your existing game component
     setGameRoom(room);
     setGameState('playing');
   };
   ```

3. **Use room data in your game**:
   ```tsx
   // Access players, room settings, etc.
   const { players, maxPlayers, host } = room;
   ```

4. **Post results when game ends**:
   ```tsx
   // Automatic Reddit posting
   await kiroAPI.postGameResult(gameResult);
   ```

## Future Enhancements

- Real Kiro API integration
- Voice chat integration
- Spectator mode
- Tournament brackets
- Player statistics
- Achievement system
- Custom room settings
- Replay system

This multiplayer system provides a solid foundation for building engaging multiplayer trivia experiences with modern React patterns and beautiful UI design.