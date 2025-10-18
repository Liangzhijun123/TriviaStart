# 🎯 Trivia Showdown

A real-time multiplayer trivia game built for Reddit using the Devvit platform. Test your knowledge across multiple categories and compete with other Reddit users in fast-paced trivia battles!

## 🎮 What is Trivia Showdown?

Trivia Showdown is an interactive multiplayer trivia game that runs directly within Reddit posts. Players join game rooms, answer questions across various categories (Science, History, Geography, Sports), and compete for the highest score in real-time. The game features a comprehensive scoring system that rewards both accuracy and speed, making every second count!

## ✨ What Makes This Game Unique?

- **Real-Time Multiplayer**: Up to 8 players can compete simultaneously in the same room
- **Speed-Based Scoring**: Faster correct answers earn bonus points (up to 50 extra points)
- **Live Updates**: Real-time polling system keeps all players synchronized without page refreshes
- **Smart Room Management**: Automatic room cleanup, player connection tracking, and reconnection support
- **Comprehensive Question Pool**: 100+ carefully curated questions across 4 major categories
- **Mobile-Optimized**: Designed with mobile-first approach for Reddit's primary user base
- **Reddit Integration**: Seamlessly runs within Reddit posts using Reddit's authentication system
- **Progressive Difficulty**: Questions range from easy to hard across all categories

## 🚀 Technology Stack

- **[Devvit](https://developers.reddit.com/)**: Reddit's developer platform for immersive games
- **[React](https://react.dev/)**: Frontend UI framework with TypeScript
- **[Express](https://expressjs.com/)**: Backend API server
- **[Redis](https://redis.io/)**: Real-time data persistence and state management
- **[Vite](https://vite.dev/)**: Build tool and development server
- **[Tailwind CSS](https://tailwindcss.com/)**: Utility-first CSS framework
- **[TypeScript](https://www.typescriptlang.org/)**: Type-safe development

## 🎲 How to Play

### Getting Started
1. **Enter the Game**: Click the "Play" button on the Reddit post to open the game
2. **Join or Create a Room**: 
   - Enter your username in the lobby
   - Create a new room or join an existing one
   - Wait for at least 2 players to join (up to 8 players maximum)

### Game Flow
1. **Room Setup**: Once 2+ players are in the room, any player can start the game
2. **Question Rounds**: The game consists of 5 questions across various categories
3. **Answer Phase**: Each question has a 30-second timer
   - Choose from 4 multiple-choice options (A, B, C, D)
   - Submit your answer before time runs out
   - See immediate feedback on your choice
4. **Scoring**: Points are awarded based on:
   - **Base Points**: 100 points for correct answers
   - **Speed Bonus**: Up to 50 additional points for faster responses
   - **Total**: Maximum 150 points per question
5. **Real-Time Updates**: Watch the leaderboard update live as players answer
6. **Final Results**: View detailed statistics and final rankings

### Scoring System
- ✅ **Correct Answer**: 100 base points + speed bonus
- ⚡ **Speed Bonus**: Calculated based on response time (faster = more bonus)
- ❌ **Incorrect Answer**: 0 points
- 🏆 **Tiebreaker**: Players with same score are ranked by total response time

### Game Features
- **Live Player Status**: See who's online and who has answered
- **Category Variety**: Questions from Science, History, Geography, and Sports
- **Difficulty Levels**: Mix of easy, medium, and hard questions
- **Connection Recovery**: Automatic reconnection if you lose connection
- **Mobile Friendly**: Optimized for both desktop and mobile play

## 🛠️ Development Setup

### Prerequisites
- Node.js 22.2.0 or higher
- Reddit account connected to Reddit Developers
- Devvit CLI installed

### Installation
1. Clone this repository
2. Run `npm install` to install dependencies
3. Run `npm run dev` to start development server
4. Open the provided Reddit playtest URL to test the game

## 📋 Available Commands

- `npm run dev`: Starts development server with live Reddit integration
- `npm run build`: Builds client and server for production
- `npm run deploy`: Uploads new version to Reddit
- `npm run launch`: Publishes app for Reddit review
- `npm run login`: Authenticates CLI with Reddit
- `npm run check`: Runs type checking, linting, and formatting

## 🏗️ Project Structure

```
src/
├── client/                 # Frontend React application
│   ├── components/         # React components
│   │   ├── Lobby.tsx      # Room selection and creation
│   │   ├── GameRoom.tsx   # Main game interface
│   │   ├── Results.tsx    # Final results and statistics
│   │   ├── PlayerList.tsx # Live player status
│   │   └── Scoreboard.tsx # Real-time leaderboard
│   ├── api/               # API client and polling
│   └── App.tsx            # Main app with routing
├── server/                # Backend Express server
│   ├── core/              # Game logic modules
│   │   ├── rooms.ts       # Room management
│   │   ├── gameSession.ts # Game state and flow
│   │   ├── questions.ts   # Question database
│   │   └── scoring.ts     # Scoring calculations
│   └── index.ts           # API endpoints
└── shared/                # Shared TypeScript types
    └── types/api.ts       # API request/response types
```

## 🎯 Game Features

### Real-Time Multiplayer
- **Room-Based Gameplay**: Players join specific rooms for isolated games
- **Live Synchronization**: All players see updates simultaneously
- **Connection Management**: Automatic heartbeat and reconnection handling
- **Player Status Tracking**: Real-time online/offline and answer status

### Question System
- **100+ Questions**: Curated trivia across multiple categories
- **Balanced Difficulty**: Even distribution of easy, medium, and hard questions
- **Category Diversity**: Science, History, Geography, and Sports
- **No Repeats**: Ensures unique questions per game session

### Scoring & Competition
- **Time-Based Scoring**: Rewards both accuracy and speed
- **Live Leaderboards**: Real-time ranking updates during gameplay
- **Detailed Statistics**: Accuracy, average response time, and performance metrics
- **Fair Tiebreaking**: Uses total response time for tied scores

### User Experience
- **Mobile-First Design**: Optimized for Reddit's mobile user base
- **Intuitive Interface**: Clear visual feedback and easy navigation
- **Error Handling**: Graceful handling of network issues and edge cases
- **Accessibility**: Screen reader support and keyboard navigation

## 🔧 Technical Architecture

### Backend (Express + Redis)
- **RESTful API**: Clean endpoint design with proper error handling
- **Redis Storage**: Fast, reliable state management for real-time features
- **Polling System**: Efficient long-polling for live updates
- **Room Management**: Automatic cleanup and capacity management

### Frontend (React + TypeScript)
- **Component Architecture**: Modular, reusable React components
- **State Management**: React hooks with optimistic updates
- **Type Safety**: Full TypeScript coverage for reliability
- **Responsive Design**: Tailwind CSS for consistent styling

### Integration
- **Devvit Platform**: Native Reddit integration and authentication
- **Real-Time Updates**: Polling manager with error recovery
- **API Client**: Typed HTTP client with retry logic
- **Route Management**: React Router for seamless navigation

## 🚀 Deployment

1. **Development**: Use `npm run dev` for local testing with Reddit integration
2. **Build**: Run `npm run build` to create production bundles
3. **Deploy**: Use `npm run deploy` to upload to Reddit
4. **Publish**: Run `npm run launch` to submit for Reddit review

## 🎮 Play Now

Once deployed, the game appears as an interactive post on Reddit. Users simply click the "Play" button to join the trivia action!

## 🤝 Contributing

This game is built with extensibility in mind. Key areas for contribution:
- **Question Database**: Add more questions and categories
- **Game Modes**: Implement different game variations
- **UI Enhancements**: Improve visual design and animations
- **Performance**: Optimize real-time synchronization

## 📄 License

Built for Reddit's Devvit platform. See Reddit's developer terms for usage guidelines.
# TriviaStart
