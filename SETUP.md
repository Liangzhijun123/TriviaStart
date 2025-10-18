# 🎲 Trivia Board Game - Setup & Deployment Guide

## Overview

Your multiplayer trivia board game is now complete! This is a Reddit Devvit application that combines trivia questions with board game mechanics, allowing 2-8 players to compete in real-time.

## 🎮 Game Features

### Board Game Mechanics
- **30-tile board path** with different categories
- **Dice rolling system** (1-6 values) for movement
- **Turn-based gameplay** - players take turns rolling and answering
- **Position-based scoring** - reach the end first to win
- **Real-time multiplayer** with live updates

### Trivia Integration
- **8 categories**: Science, History, Sports, Entertainment, Geography, Art, Music, Literature
- **Multiple difficulty levels**: Easy, Medium, Hard
- **100+ questions** in the database
- **30-second timer** per question
- **Scoring system** with time bonuses

### Reddit Integration
- **Automatic result posting** to your subreddit
- **Achievement system** with notifications
- **Karma points** based on performance
- **Leaderboard tracking** across games

## 🚀 Quick Start

### 1. Development Testing

```bash
# Start the development server
npm run dev
```

This will:
- Build your client and server code
- Start the Devvit development environment
- Create a test subreddit: `r/triviastart_dev`
- Provide a playtest URL

### 2. Access Your Game

Open the playtest URL in your browser:
```
https://www.reddit.com/r/triviastart_dev?playtest=triviastart
```

### 3. Test the Game Flow

1. **Create a Room**: Click "Create New Room" in the lobby
2. **Invite Players**: Share the room ID with friends (or open multiple browser tabs)
3. **Start Game**: Once 2+ players join, click "Start Trivia Board Game"
4. **Play**: Take turns rolling dice, answering questions, and moving forward
5. **Win**: First player to reach tile 30 wins!

## 🔧 Configuration

### Reddit App Settings

Your app is configured with:
- **App Name**: `triviastart`
- **Test Subreddit**: `r/triviastart_dev`
- **Client ID**: `n2web`
- **App Type**: Web application

### Devvit Configuration

The `devvit.json` file is already configured:
- **Post Entry**: `dist/client/index.html`
- **Server Entry**: `dist/server/index.cjs`
- **Menu Actions**: Moderator can create new game posts
- **Auto-Install**: Creates a post when installed

## 🎯 How to Play

### For Players

1. **Join a Room**
   - Browse available rooms in the lobby
   - Click "Join Room" or create a new one
   - Wait for other players (2-8 total)

2. **Game Flow**
   - Wait for your turn (highlighted in blue)
   - Click "🎲 Roll Dice" when it's your turn
   - Answer the trivia question that appears
   - Move forward if you answer correctly
   - First to reach the end wins!

3. **Scoring**
   - **Correct Answer**: +1 point + board movement
   - **Time Bonus**: Faster answers get bonus points
   - **Position Matters**: Board position determines winner

### For Moderators

1. **Install the App**
   - Install in your subreddit
   - App automatically creates a game post
   - Or use "Create a new post" from mod menu

2. **Monitor Games**
   - Game results are posted automatically
   - Achievement notifications are sent
   - Leaderboards track top players

## 🛠️ Development Commands

```bash
# Development with hot reload
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Code quality checks
npm run check

# Deploy to Reddit
npm run launch
```

## 📱 Mobile Support

The game is fully optimized for mobile:
- **Touch-friendly buttons** with proper sizing
- **Responsive layout** adapts to screen size
- **Swipe gestures** for navigation
- **Portrait/landscape** support

## 🔍 Troubleshooting

### Common Issues

1. **"Room not found" error**
   - Rooms expire after 5 minutes of inactivity
   - Create a new room if this happens

2. **Players not seeing updates**
   - Game uses polling for real-time updates
   - Check network connection
   - Refresh the page if needed

3. **Questions not loading**
   - Fallback questions are provided
   - Check server logs for errors

4. **Dice not rolling**
   - Ensure it's your turn (highlighted player)
   - Check that you haven't already answered the current question

### Debug Mode

Enable debug logging by adding to your browser console:
```javascript
localStorage.setItem('debug', 'true');
```

## 🚀 Deployment to Reddit

### 1. Final Testing

Before deploying:
- Test with multiple players
- Verify all game mechanics work
- Check mobile compatibility
- Test error scenarios

### 2. Launch Command

```bash
npm run launch
```

This will:
- Build production bundles
- Upload to Reddit's servers
- Submit for review (if targeting large subreddits)

### 3. Review Process

- **Small subreddits** (<200 members): Instant approval
- **Large subreddits**: Manual review required
- **Review time**: Usually 1-3 business days

### 4. Post-Launch

After approval:
- App appears in your subreddit
- Users can play immediately
- Monitor performance and feedback
- Update as needed

## 📊 Analytics & Monitoring

### Game Metrics

Track these metrics:
- **Active rooms** at any time
- **Player engagement** (games completed)
- **Question difficulty** distribution
- **Average game duration**

### Reddit Integration

Monitor:
- **Result posts** being created
- **Achievement notifications** sent
- **User karma** updates
- **Subreddit engagement**

## 🎨 Customization

### Adding Questions

Edit `src/server/core/questions.ts`:
```typescript
const questions: Question[] = [
  {
    id: 'custom_1',
    text: 'Your question here?',
    options: ['A', 'B', 'C', 'D'],
    correctAnswer: 0, // Index of correct option
    category: 'Custom',
    difficulty: 'medium'
  }
  // Add more questions...
];
```

### Styling Changes

- **Board game**: Edit `src/client/styles/boardgame.css`
- **Components**: Modify individual component files
- **Colors**: Update Tailwind classes in components

### Game Rules

Modify game mechanics in:
- `src/server/core/boardGame.ts` - Core game logic
- `src/shared/types/api.ts` - Data structures
- `src/client/components/` - UI behavior

## 🤝 Support

### Getting Help

1. **Reddit Developer Docs**: https://developers.reddit.com/docs
2. **Devvit Discord**: https://discord.gg/Cd43ExtEFS
3. **r/Devvit Community**: https://www.reddit.com/r/devvit/

### Common Resources

- **Devvit Examples**: Template library for reference
- **API Documentation**: Complete endpoint reference
- **Best Practices**: Community guidelines

## 🎉 Success!

Your trivia board game is ready to entertain Reddit users! The combination of trivia knowledge and board game strategy creates an engaging multiplayer experience that's perfect for communities.

**Happy gaming!** 🎲🎯🏆