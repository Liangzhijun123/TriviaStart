import { useState } from 'react';

export default function GameInstructions() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 animate-fade-in">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-left touch-button"
      >
        <h3 className="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
          📖 How to Play
        </h3>
        <span className={`text-2xl transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
          ⌄
        </span>
      </button>
      
      {isExpanded && (
        <div className="mt-4 space-y-4 animate-fade-in">
          {/* Game Flow */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
              🎮 Game Flow
            </h4>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• Enter your username and create or join a room</li>
              <li>• Wait for at least 2 players to join</li>
              <li>• Answer 5 multiple-choice questions</li>
              <li>• Compete for the highest score!</li>
            </ul>
          </div>

          {/* Scoring */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
              🏆 Scoring
            </h4>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• <strong>100 points</strong> for each correct answer</li>
              <li>• <strong>Bonus points</strong> for faster responses</li>
              <li>• <strong>30 seconds</strong> per question</li>
              <li>• No penalty for wrong answers</li>
            </ul>
          </div>

          {/* Tips */}
          <div>
            <h4 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
              💡 Pro Tips
            </h4>
            <ul className="text-sm text-gray-600 space-y-1 ml-4">
              <li>• Read questions carefully - some have tricky wording</li>
              <li>• Speed matters, but accuracy is key</li>
              <li>• Questions cover various topics and difficulties</li>
              <li>• Stay connected for real-time updates</li>
            </ul>
          </div>

          {/* Room Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
              🏠 Room Information
            </h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Maximum 8 players per room</li>
              <li>• Games start automatically with 2+ players</li>
              <li>• Real-time synchronization across all players</li>
              <li>• Join ongoing games as a spectator</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}