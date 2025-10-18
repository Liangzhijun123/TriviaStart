import { useEffect, useState } from 'react';

type LoadingScreenProps = {
  message?: string;
  showTips?: boolean;
};

const triviaFacts = [
  "🧠 The human brain contains approximately 86 billion neurons!",
  "🌍 There are more possible games of chess than atoms in the observable universe!",
  "🎵 A group of flamingos is called a 'flamboyance'!",
  "⚡ Lightning strikes the Earth about 100 times per second!",
  "🐙 Octopuses have three hearts and blue blood!",
  "🌙 A day on Venus is longer than its year!",
  "🍯 Honey never spoils - archaeologists have found edible honey in ancient tombs!",
  "🧬 Humans share about 60% of their DNA with bananas!",
];

export default function LoadingScreen({ message = "Loading...", showTips = true }: LoadingScreenProps) {
  const [currentTip, setCurrentTip] = useState(0);
  const [dots, setDots] = useState('');

  // Rotate through trivia facts
  useEffect(() => {
    if (!showTips) return;
    
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % triviaFacts.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [showTips]);

  // Animate loading dots
  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => {
        if (prev === '...') return '';
        return prev + '.';
      });
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="text-center max-w-md mx-auto">
        {/* Logo/Icon */}
        <div className="text-6xl sm:text-8xl mb-6 animate-pulse-glow">
          🎯
        </div>
        
        {/* Game Title */}
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
          Trivia Showdown
        </h1>
        
        {/* Loading Message */}
        <p className="text-gray-600 mb-8 text-sm sm:text-base">
          {message}
          <span className="inline-block w-8 text-left">{dots}</span>
        </p>
        
        {/* Loading Spinner */}
        <div className="flex justify-center mb-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
        
        {/* Fun Facts */}
        {showTips && (
          <div className="bg-white rounded-lg shadow-md p-4 animate-fade-in">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">💡 Did you know?</h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {triviaFacts[currentTip]}
            </p>
          </div>
        )}
        
        {/* Game Rules Preview */}
        <div className="mt-6 text-xs text-gray-500 space-y-1">
          <p>🎮 Join rooms with up to 8 players</p>
          <p>⏱️ 5 questions, 30 seconds each</p>
          <p>🏆 Compete for the highest score!</p>
        </div>
      </div>
    </div>
  );
}