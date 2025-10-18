// Mock Data for Subreddit Showdown
import { Player, Question, GameRoom, TileData } from './types';

export const mockPlayers: Player[] = [
  {
    id: '1',
    username: 'RedditMaster',
    avatar: '🦄',
    position: 0,
    score: 150,
    color: 'bg-red-500',
    isCurrentTurn: true,
  },
  {
    id: '2',
    username: 'TriviaKing',
    avatar: '🚀',
    position: 3,
    score: 120,
    color: 'bg-blue-500',
    isCurrentTurn: false,
  },
  {
    id: '3',
    username: 'QuizQueen',
    avatar: '👑',
    position: 1,
    score: 180,
    color: 'bg-green-500',
    isCurrentTurn: false,
  },
  {
    id: '4',
    username: 'BrainBox',
    avatar: '🧠',
    position: 2,
    score: 90,
    color: 'bg-purple-500',
    isCurrentTurn: false,
  },
];

export const mockQuestions: Question[] = [
  {
    id: '1',
    text: 'What is the most upvoted post of all time on Reddit?',
    options: [
      'Rick Astley\'s "Never Gonna Give You Up"',
      'The Senate (Palpatine) meme',
      'A cat picture',
      'GameStop stock discussion'
    ],
    correctAnswer: 1,
    category: 'Reddit',
    difficulty: 'medium',
  },
  {
    id: '2',
    text: 'Which programming language is Reddit primarily built with?',
    options: ['JavaScript', 'Python', 'Java', 'C++'],
    correctAnswer: 1,
    category: 'Technology',
    difficulty: 'easy',
  },
  {
    id: '3',
    text: 'What does "TIL" stand for in Reddit terminology?',
    options: ['Today I Learned', 'This Is Life', 'Time Is Limited', 'Take It Literally'],
    correctAnswer: 0,
    category: 'Reddit',
    difficulty: 'easy',
  },
];

export const mockRooms: GameRoom[] = [
  {
    id: 'room1',
    name: 'Epic Trivia Battle',
    players: mockPlayers.slice(0, 3),
    maxPlayers: 6,
    status: 'waiting',
  },
  {
    id: 'room2',
    name: 'Quick Quiz Challenge',
    players: mockPlayers.slice(0, 2),
    maxPlayers: 4,
    status: 'playing',
  },
  {
    id: 'room3',
    name: 'Brain Busters United',
    players: mockPlayers.slice(0, 4),
    maxPlayers: 6,
    status: 'waiting',
  },
];

export const boardTiles: TileData[] = Array.from({ length: 30 }, (_, i) => {
  const categories = ['Science', 'History', 'Sports', 'Entertainment', 'Technology', 'Reddit', 'Gaming', 'Movies'];
  const colors = ['bg-blue-400', 'bg-green-400', 'bg-yellow-400', 'bg-purple-400', 'bg-pink-400', 'bg-indigo-400', 'bg-red-400', 'bg-orange-400'];
  const icons = ['🔬', '📚', '⚽', '🎬', '💻', '🤖', '🎮', '🍿'];
  
  const categoryIndex = i % categories.length;
  
  return {
    id: i,
    type: i === 0 ? 'start' : i === 29 ? 'finish' : i % 7 === 0 ? 'special' : 'normal',
    category: categories[categoryIndex],
    color: colors[categoryIndex],
    icon: icons[categoryIndex],
  };
});