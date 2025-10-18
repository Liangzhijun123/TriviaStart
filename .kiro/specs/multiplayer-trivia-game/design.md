# Design Document

## Overview

The multiplayer trivia game is a real-time competitive application built on the Devvit platform. Players join game rooms, answer trivia questions simultaneously, and compete for the highest score across 5 rounds. The system leverages Redis for real-time state synchronization and Express endpoints for client-server communication.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Reddit Post"
        UI[React Client UI]
    end
    
    subgraph "Devvit Server"
        API[Express API Endpoints]
        GAME[Game Logic Engine]
        REDIS[(Redis Store)]
    end
    
    subgraph "External"
        QB[Question Bank]
    end
    
    UI -->|HTTP Requests| API
    API --> GAME
    GAME --> REDIS
    GAME --> QB
    REDIS -->|Real-time State| API
    API -->|JSON Response| UI
```

### Technology Stack

- **Frontend**: React 19.1.0 with TypeScript, Tailwind CSS
- **Backend**: Express 5.1.0 with Devvit Web SDK
- **State Management**: Redis (via Devvit)
- **Real-time Updates**: HTTP polling with optimistic updates
- **Routing**: React Router DOM for game navigation

## Components and Interfaces

### Client Components

#### 1. Lobby Component
- **Purpose**: Room selection and game initialization
- **Features**:
  - Display available game rooms with player counts
  - Create new room functionality
  - Join existing room with availability check
  - Real-time room status updates

#### 2. GameRoom Component
- **Purpose**: Main game interface for trivia gameplay
- **Features**:
  - Question display with 4 multiple-choice options
  - 30-second countdown timer
  - Answer selection and submission
  - Live leaderboard with player scores
  - Game progress indicator (question X of 5)

#### 3. Results Component
- **Purpose**: Final game results and winner announcement
- **Features**:
  - Final leaderboard with rankings
  - Winner highlight and celebration
  - Play again functionality
  - Score breakdown per question

#### 4. PlayerList Component
- **Purpose**: Real-time display of players in current room
- **Features**:
  - Player usernames and current scores
  - Connection status indicators
  - Answer submission status during rounds

### Server API Endpoints

#### Room Management
- `GET /api/rooms` - List available game rooms
- `POST /api/rooms/create` - Create new game room
- `POST /api/rooms/{roomId}/join` - Join specific room
- `DELETE /api/rooms/{roomId}/leave` - Leave current room

#### Game Flow
- `GET /api/game/{roomId}/status` - Get current game state
- `POST /api/game/{roomId}/start` - Start game session (when 2+ players)
- `GET /api/game/{roomId}/question` - Get current question
- `POST /api/game/{roomId}/answer` - Submit answer for current question

#### Real-time Updates
- `GET /api/game/{roomId}/poll` - Long-polling for state changes
- `GET /api/leaderboard/{roomId}` - Get current scores

## Data Models

### Game Room Model
```typescript
type GameRoom = {
  id: string;
  players: Player[];
  status: 'waiting' | 'playing' | 'finished';
  currentQuestion: number;
  questions: Question[];
  createdAt: number;
  startedAt?: number;
  finishedAt?: number;
};
```

### Player Model
```typescript
type Player = {
  username: string;
  score: number;
  answers: Answer[];
  joinedAt: number;
  isConnected: boolean;
};
```

### Question Model
```typescript
type Question = {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
};
```

### Answer Model
```typescript
type Answer = {
  questionId: string;
  selectedOption: number;
  submittedAt: number;
  isCorrect: boolean;
  timeToAnswer: number;
};
```

### Game State Model
```typescript
type GameState = {
  roomId: string;
  currentQuestion: number;
  questionStartTime: number;
  timeRemaining: number;
  playersAnswered: string[];
  leaderboard: PlayerScore[];
};
```

## Error Handling

### Client-Side Error Handling
- **Network Failures**: Retry mechanism with exponential backoff
- **Invalid Responses**: Graceful degradation with user notifications
- **Connection Loss**: Automatic reconnection with state recovery
- **Invalid Actions**: Prevent invalid game actions with UI feedback

### Server-Side Error Handling
- **Redis Failures**: Fallback to in-memory state with warning
- **Invalid Room Access**: Return appropriate HTTP status codes
- **Concurrent Modifications**: Atomic operations with conflict resolution
- **Question Loading**: Fallback questions if external source fails

### Error Response Format
```typescript
type ErrorResponse = {
  status: 'error';
  code: string;
  message: string;
  details?: Record<string, unknown>;
};
```

## Testing Strategy

### Unit Testing
- **Game Logic**: Question selection, scoring calculations, timer management
- **State Management**: Redis operations, room lifecycle, player management
- **API Endpoints**: Request validation, response formatting, error handling
- **React Components**: User interactions, state updates, conditional rendering

### Integration Testing
- **Client-Server Communication**: API endpoint integration with React components
- **Real-time Features**: State synchronization across multiple clients
- **Game Flow**: Complete game session from room creation to results
- **Error Scenarios**: Network failures, invalid inputs, concurrent access

### Performance Testing
- **Concurrent Players**: Multiple players in same room
- **Multiple Rooms**: System behavior with many active games
- **Redis Performance**: State update frequency and data size
- **Response Times**: API endpoint latency under load

## Implementation Details

### Real-time State Synchronization
- **Polling Strategy**: 1-second intervals during active gameplay
- **State Diffing**: Only send changed data to minimize bandwidth
- **Optimistic Updates**: Immediate UI feedback with server confirmation
- **Conflict Resolution**: Server state always takes precedence

### Question Management
- **Question Pool**: 100+ questions across multiple categories
- **Random Selection**: Ensure no duplicate questions per game session
- **Difficulty Balance**: Mix of easy, medium, and hard questions
- **Category Distribution**: Varied topics for broad appeal

### Scoring System
- **Base Points**: 100 points per correct answer
- **Time Bonus**: Additional points for faster responses (max 50 bonus)
- **Streak Multiplier**: Consecutive correct answers increase multiplier
- **Final Calculation**: `(basePoints + timeBonus) * streakMultiplier`

### Room Lifecycle Management
- **Auto-cleanup**: Remove empty rooms after 5 minutes
- **Player Limits**: Maximum 8 players per room
- **Timeout Handling**: Remove disconnected players after 2 minutes
- **Game Start Logic**: Require minimum 2 players to begin

### Mobile Optimization
- **Touch-friendly UI**: Large buttons and clear visual hierarchy
- **Responsive Design**: Optimized for mobile screens (primary Reddit usage)
- **Performance**: Minimize re-renders and optimize bundle size
- **Accessibility**: Screen reader support and keyboard navigation