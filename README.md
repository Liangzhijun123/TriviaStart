# 🎯 Subreddit Showdown - Multiplayer Trivia Board Game

A colorful, engaging multiplayer trivia board game built with React and TypeScript, designed for Reddit communities. Players roll dice, move around a board, and answer trivia questions to compete for the highest score!

## 🎮 Game Features

### 🎲 Board Game Mechanics
- **Interactive Board**: 30-tile spiral board with colorful category-based tiles
- **Dice Rolling**: Click-to-roll dice system with smooth animations
- **Player Movement**: Animated movement around the board based on dice rolls
- **Turn-Based Gameplay**: Clear turn indicators and player management

### ❓ Trivia System
- **Question Categories**: Science, History, Sports, Entertainment, Technology, Reddit, Gaming, Movies
- **Difficulty Levels**: Easy, Medium, Hard questions with visual indicators
- **Timed Questions**: 30-second countdown timer with visual progress bar
- **Multiple Choice**: 4 answer options with intuitive selection interface

### 👥 Multiplayer Experience
- **2-6 Players**: Support for small to medium group gameplay
- **Real-time Updates**: Live game state synchronization (placeholder for WebSocket/polling)
- **Player Avatars**: Colorful emoji-based player representations
- **Live Leaderboard**: Real-time score tracking and rankings

### 🎨 UI/UX Features
- **Bright & Fun Design**: Colorful gradients and playful animations
- **Mobile Responsive**: Optimized for both desktop and mobile play
- **Accessibility**: Screen reader support, keyboard navigation, high contrast mode
- **Smooth Animations**: Engaging transitions and micro-interactions

## 🏗️ Component Architecture

### Core Components

```
src/components/
├── types.ts              # TypeScript interfaces and types
├── mockData.ts           # Sample data for development
├── GameApp.tsx           # Main game orchestrator
├── Lobby.tsx             # Room selection and creation
├── Board.tsx             # Game board with spiral tile layout
├── Tile.tsx              # Individual board tiles
├── Dice.tsx              # Interactive dice component
├── PlayerAvatar.tsx      # Player representation
├── QuestionCard.tsx      # Modal question interface
├── Dashboard.tsx         # Score tracking and game info
└── Results.tsx           # End game results and statistics
```

### Component Features

#### 🏠 **Lobby Component**
- Room browsing with live player counts
- Create new room functionality
- Join existing rooms
- Game rules explanation
- Player status indicators

#### 🎲 **Board Component**
- 6x6 grid spiral layout
- Category-based tile coloring
- Player position tracking
- Tile highlighting and animations
- Responsive design for mobile

#### 🎯 **Dice Component**
- 3D-style dice with emoji faces
- Rolling animation with random face changes
- Click and keyboard interaction
- Disabled state management
- Audio-ready (placeholder for sound effects)

#### ❓ **QuestionCard Component**
- Modal overlay with backdrop
- Category and difficulty badges
- Countdown timer with color changes
- Multiple choice selection
- Submit button with validation
- Timeout handling

#### 📊 **Dashboard Component**
- Live leaderboard with rankings
- Current turn indicator
- Game progress tracking
- Player statistics
- Medal system (🥇🥈🥉)

#### 🏆 **Results Component**
- Winner announcement with confetti
- Final leaderboard with animations
- Game statistics summary
- Play again functionality
- Social sharing options

## 🎨 Design System

### Color Palette
- **Primary**: Blue to Purple gradient (`#667eea` → `#764ba2`)
- **Success**: Green (`#4ade80`)
- **Warning**: Yellow (`#fbbf24`)
- **Error**: Red (`#ef4444`)
- **Player Colors**: Red, Blue, Green, Yellow, Purple, Orange, Cyan, Pink

### Typography
- **Display Font**: Fredoka One (headings)
- **Body Font**: Comic Neue (readable, playful)
- **System Fallback**: -apple-system, BlinkMacSystemFont, Segoe UI

### Animations
- **Dice Roll**: Spin animation with random faces
- **Player Movement**: Smooth position transitions
- **Question Reveal**: Slide-up modal with backdrop
- **Score Updates**: Bounce-in animations
- **Winner Celebration**: Confetti and glow effects

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/subreddit-showdown.git
cd subreddit-showdown

# Install dependencies
npm install

# Start development server
npm start
```

### Available Scripts

```bash
npm start          # Development server (http://localhost:3000)
npm run build      # Production build
npm test           # Run test suite
npm run eject      # Eject from Create React App (irreversible)
```

## 🔧 Configuration

### Tailwind CSS
The project uses Tailwind CSS with custom configurations:
- **Custom Colors**: Game-specific color palette
- **Custom Animations**: Bounce, glow, float effects
- **Custom Utilities**: Text shadows, gradients, borders
- **Responsive Design**: Mobile-first approach

### TypeScript
Strict TypeScript configuration with:
- Interface definitions for all game entities
- Type-safe component props
- Enum types for game states
- Generic types for reusable components

## 🎯 Game Flow

### 1. Lobby Phase
- Players join or create rooms
- View available games
- See player counts and status
- Read game rules

### 2. Playing Phase
- Turn-based dice rolling
- Board movement animations
- Question triggering on tile landing
- Score tracking and updates

### 3. Question Phase
- Modal question display
- Timed answer selection
- Immediate feedback
- Score calculation

### 4. Results Phase
- Winner announcement
- Final leaderboard
- Game statistics
- Play again options

## 🔌 Integration Points

### Real-time Synchronization
```typescript
// Placeholder for WebSocket/polling integration
useEffect(() => {
  // Connect to game state updates
  const subscription = gameStateService.subscribe(roomId, (newState) => {
    setGameState(newState);
  });
  
  return () => subscription.unsubscribe();
}, [roomId]);
```

### Question Data API
```typescript
// Placeholder for trivia API integration
const fetchQuestions = async (category?: string, difficulty?: string) => {
  const response = await fetch('/api/questions', {
    method: 'POST',
    body: JSON.stringify({ category, difficulty, count: 1 })
  });
  return response.json();
};
```

### Player Management
```typescript
// Placeholder for user authentication
const authenticatePlayer = async (username: string) => {
  const response = await fetch('/api/auth', {
    method: 'POST',
    body: JSON.stringify({ username })
  });
  return response.json();
};
```

## 📱 Mobile Optimization

- **Touch-Friendly**: Large buttons and touch targets
- **Responsive Grid**: Adaptive board layout
- **Swipe Gestures**: Ready for gesture integration
- **Portrait Mode**: Optimized for mobile screens
- **Performance**: Optimized animations and rendering

## ♿ Accessibility Features

- **Screen Reader Support**: ARIA labels and roles
- **Keyboard Navigation**: Full keyboard accessibility
- **High Contrast**: Support for high contrast mode
- **Reduced Motion**: Respects user motion preferences
- **Focus Management**: Clear focus indicators
- **Color Blind Friendly**: Color + icon combinations

## 🧪 Testing Strategy

### Component Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

### Test Structure
- **Unit Tests**: Individual component functionality
- **Integration Tests**: Component interaction
- **Accessibility Tests**: Screen reader and keyboard navigation
- **Visual Tests**: Responsive design and animations

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deployment Options
- **Netlify**: Drag and drop `build` folder
- **Vercel**: Connect GitHub repository
- **GitHub Pages**: Use `gh-pages` package
- **AWS S3**: Static website hosting
- **Firebase Hosting**: Google's hosting platform

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use Tailwind CSS for styling
- Write tests for new components
- Ensure accessibility compliance
- Optimize for mobile devices

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **React Team**: For the amazing framework
- **Tailwind CSS**: For the utility-first CSS framework
- **TypeScript**: For type safety and developer experience
- **Reddit Community**: For inspiration and feedback
- **Open Source Community**: For tools and libraries

## 🎯 Future Enhancements

### Planned Features
- [ ] **Sound Effects**: Dice rolls, correct answers, celebrations
- [ ] **Power-ups**: Special tiles with game-changing effects
- [ ] **Custom Avatars**: User-uploaded or generated avatars
- [ ] **Tournament Mode**: Bracket-style competitions
- [ ] **Spectator Mode**: Watch games in progress
- [ ] **Chat System**: In-game messaging
- [ ] **Achievements**: Unlock badges and rewards
- [ ] **Leaderboards**: Global and community rankings

### Technical Improvements
- [ ] **WebSocket Integration**: Real-time multiplayer
- [ ] **Progressive Web App**: Offline support
- [ ] **Performance Optimization**: Code splitting and lazy loading
- [ ] **Analytics**: Game metrics and user behavior
- [ ] **Internationalization**: Multi-language support
- [ ] **Dark Mode**: Theme switching
- [ ] **Custom Themes**: Community-created themes

---

**Ready to play?** 🎮 Start the development server and experience the ultimate trivia board game adventure!

```bash
npm start
```

Visit `http://localhost:3000` and let the games begin! 🎉