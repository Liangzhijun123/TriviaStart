import { useEffect, useState } from 'react';

type CelebrationAnimationProps = {
  isVisible: boolean;
  type: 'correct' | 'incorrect' | 'winner';
  onComplete?: () => void;
};

const celebrationEmojis = {
  correct: ['🎉', '✨', '🌟', '💫', '🎊'],
  incorrect: ['😅', '🤔', '💭', '🎯'],
  winner: ['🏆', '👑', '🥇', '🎉', '✨', '🌟']
};

export default function CelebrationAnimation({ isVisible, type, onComplete }: CelebrationAnimationProps) {
  const [particles, setParticles] = useState<Array<{ id: number; emoji: string; x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    if (isVisible) {
      const emojis = celebrationEmojis[type];
      const newParticles = Array.from({ length: type === 'winner' ? 12 : 6 }, (_, i) => ({
        id: i,
        emoji: emojis[Math.floor(Math.random() * emojis.length)],
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 0.5
      }));
      
      setParticles(newParticles);

      // Auto-complete after animation
      const timer = setTimeout(() => {
        onComplete?.();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isVisible, type, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute text-2xl sm:text-4xl animate-bounce"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.delay}s`,
            animationDuration: '1s'
          }}
        >
          {particle.emoji}
        </div>
      ))}
      
      {/* Central message */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="bg-white bg-opacity-90 rounded-lg p-4 sm:p-6 shadow-lg animate-pulse-glow">
          <div className="text-center">
            {type === 'correct' && (
              <>
                <div className="text-4xl sm:text-6xl mb-2">✅</div>
                <p className="text-lg sm:text-xl font-bold text-green-600">Correct!</p>
              </>
            )}
            {type === 'incorrect' && (
              <>
                <div className="text-4xl sm:text-6xl mb-2">❌</div>
                <p className="text-lg sm:text-xl font-bold text-red-600">Not quite!</p>
              </>
            )}
            {type === 'winner' && (
              <>
                <div className="text-4xl sm:text-6xl mb-2">🏆</div>
                <p className="text-lg sm:text-xl font-bold text-yellow-600">You Won!</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}