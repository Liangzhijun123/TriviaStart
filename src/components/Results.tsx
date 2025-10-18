import React, { useState, useEffect } from 'react';
import { Player } from './types';
import PlayerAvatar from './PlayerAvatar';

interface ResultsProps {
  players: Player[];
  winner: Player;
  onPlayAgain: () => void;
  onReturnToLobby: () => void;
  gameStats?: {
    totalQuestions: number;
    averageScore: number;
    gameTime: number;
  };
}

const Results: React.FC<ResultsProps> = ({
  players,
  winner,
  onPlayAgain,
  onReturnToLobby,
  gameStats
}) => {
  const [showConfetti, setShowConfetti] = useState(true);
  const [animationPhase, setAnimationPhase] = useState(0);

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  useEffect(() => {
    // Animation sequence
    const timers = [
      setTimeout(() => setAnimationPhase(1), 500),
      setTimeout(() => setAnimationPhase(2), 1500),
      setTimeout(() => setShowConfetti(false), 5000),
    ];

    return () => timers.forEach(clearTimeout);
  }, []);

  const getMedalIcon = (position: number) => {
    switch (position) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return `#${position + 1}`;
    }
  };

  const getPositionColor = (position: number) => {
    switch (position) {
      case 0: return 'from-yellow-400 to-yellow-600';
      case 1: return 'from-gray-300 to-gray-500';
      case 2: return 'from-orange-400 to-orange-600';
      default: return 'from-blue-400 to-blue-600';
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-100 to-pink-100 p-4 relative overflow-hidden">
      {/* Confetti Animation */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 50 }, (_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            >
              {['🎉', '🎊', '⭐', '🏆', '🎯'][Math.floor(Math.random() * 5)]}
            </div>
          ))}
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        {/* Winner Announcement */}
        <div className={`text-center mb-8 transform transition-all duration-1000 ${
          animationPhase >= 1 ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
        }`}>
          <div className="text-8xl mb-4 animate-bounce">🏆</div>
          <h1 className="text-4xl sm:text-6xl font-bold text-gray-800 mb-4">
            Game Complete!
          </h1>
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-3xl p-6 shadow-2xl inline-block">
            <div className="flex items-center justify-center space-x-4">
              <PlayerAvatar player={winner} size="lg" />
              <div className="text-left">
                <p className="text-2xl font-bold">🎉 Winner!</p>
                <p className="text-3xl font-bold">{winner.username}</p>
                <p className="text-xl opacity-90">{winner.score} points</p>
              </div>
            </div>
          </div>
        </div>

        {/* Final Leaderboard */}
        <div className={`bg-white rounded-3xl shadow-2xl p-8 mb-8 border-2 border-gray-200 transform transition-all duration-1000 delay-500 ${
          animationPhase >= 2 ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
        }`}>
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center flex items-center justify-center space-x-2">
            <span>📊</span>
            <span>Final Leaderboard</span>
          </h2>

          <div className="space-y-4">
            {sortedPlayers.map((player, index) => (
              <div
                key={player.id}
                className={`
                  relative overflow-hidden rounded-2xl p-6 border-2 transition-all duration-500
                  ${index === 0 ? 'border-yellow-400 shadow-xl scale-105' : 'border-gray-200 shadow-lg'}
                `}
                style={{ animationDelay: `${index * 200}ms` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-r ${getPositionColor(index)} opacity-10`} />
                
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {/* Position */}
                    <div className={`
                      w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white
                      bg-gradient-to-r ${getPositionColor(index)} shadow-lg
                    `}>
                      {getMedalIcon(index)}
                    </div>

                    {/* Player Info */}
                    <PlayerAvatar player={player} size="lg" showScore={false} />
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800">{player.username}</h3>
                      <p className="text-gray-600">Final Position: {player.position + 1}</p>
                      {index === 0 && (
                        <p className="text-yellow-600 font-bold flex items-center space-x-1">
                          <span>👑</span>
                          <span>Champion!</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <div className="text-4xl font-bold text-gray-800">{player.score}</div>
                    <div className="text-gray-600 font-medium">points</div>
                  </div>
                </div>

                {/* Winner special effects */}
                {index === 0 && (
                  <div className="absolute top-2 right-2 animate-spin-slow">
                    <div className="text-2xl">✨</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Game Statistics */}
        {gameStats && (
          <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8 border-2 border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center flex items-center justify-center space-x-2">
              <span>📈</span>
              <span>Game Statistics</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center bg-blue-50 rounded-2xl p-6 border-2 border-blue-200">
                <div className="text-4xl mb-2">❓</div>
                <div className="text-3xl font-bold text-blue-600">{gameStats.totalQuestions}</div>
                <div className="text-blue-800 font-medium">Questions Asked</div>
              </div>

              <div className="text-center bg-green-50 rounded-2xl p-6 border-2 border-green-200">
                <div className="text-4xl mb-2">📊</div>
                <div className="text-3xl font-bold text-green-600">{gameStats.averageScore.toFixed(1)}</div>
                <div className="text-green-800 font-medium">Average Score</div>
              </div>

              <div className="text-center bg-purple-50 rounded-2xl p-6 border-2 border-purple-200">
                <div className="text-4xl mb-2">⏱️</div>
                <div className="text-3xl font-bold text-purple-600">{formatTime(gameStats.gameTime)}</div>
                <div className="text-purple-800 font-medium">Game Time</div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={onPlayAgain}
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-blue-600 text-white font-bold text-xl rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
          >
            🎮 Play Again
          </button>
          
          <button
            onClick={onReturnToLobby}
            className="px-8 py-4 bg-gradient-to-r from-gray-500 to-gray-700 text-white font-bold text-xl rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
          >
            🏠 Return to Lobby
          </button>
        </div>

        {/* Share Results */}
        <div className="mt-8 text-center">
          <button
            onClick={() => {
              const text = `🎯 Just won a game of Subreddit Showdown with ${winner.score} points! 🏆`;
              if (navigator.share) {
                navigator.share({ text });
              } else {
                navigator.clipboard.writeText(text);
                alert('Results copied to clipboard!');
              }
            }}
            className="px-6 py-3 bg-white text-gray-800 font-bold rounded-xl shadow-lg hover:shadow-xl border-2 border-gray-200 hover:border-blue-300 transition-all duration-200"
          >
            📱 Share Results
          </button>
        </div>
      </div>
    </div>
  );
};

export default Results;