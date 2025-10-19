import React, { useState, useEffect } from 'react';
import { Question } from './types';

interface QuestionCardProps {
  question: Question;
  onAnswer: (answerIndex: number) => void;
  onClose: () => void;
  timeLimit?: number;
  isVisible: boolean;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  onAnswer,
  onClose,
  timeLimit = 30,
  isVisible,
}) => {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [isAnswered, setIsAnswered] = useState(false);

  // Timer countdown
  useEffect(() => {
    if (!isVisible || isAnswered) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isVisible, isAnswered]);

  // Reset state when question changes
  useEffect(() => {
    if (isVisible) {
      setSelectedAnswer(null);
      setTimeLeft(timeLimit);
      setIsAnswered(false);
    }
  }, [question.id, isVisible, timeLimit]);

  const handleTimeUp = () => {
    if (!isAnswered) {
      setIsAnswered(true);
      setTimeout(() => {
        onAnswer(-1); // -1 indicates timeout
      }, 1000);
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    if (isAnswered) return;
    setSelectedAnswer(answerIndex);
  };

  const handleSubmit = () => {
    if (selectedAnswer !== null && !isAnswered) {
      setIsAnswered(true);
      setTimeout(() => {
        onAnswer(selectedAnswer);
      }, 500);
    }
  };

  const getDifficultyColor = () => {
    switch (question.difficulty) {
      case 'easy':
        return 'bg-green-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'hard':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTimerColor = () => {
    if (timeLeft > 20) return 'text-green-500';
    if (timeLeft > 10) return 'text-yellow-500';
    return 'text-red-500';
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 animate-fadeIn backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform animate-slideUp border-4 border-yellow-300">
        {/* Header */}
        <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-purple-600 text-white p-6 rounded-t-3xl relative overflow-hidden">
          {/* Animated background pattern */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse"></div>

          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="flex items-center space-x-4">
              <div className="text-5xl animate-bounce">❓</div>
              <div>
                <h3 className="text-3xl font-bold drop-shadow-lg">Trivia Question</h3>
                <div className="flex items-center space-x-3 mt-2">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-bold shadow-lg ${getDifficultyColor()}`}
                  >
                    {question.difficulty.toUpperCase()}
                  </span>
                  <span className="px-3 py-1 bg-white bg-opacity-30 rounded-full text-sm font-bold shadow-lg backdrop-blur-sm">
                    {question.category}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-yellow-200 text-3xl font-bold transition-all duration-200 hover:scale-110 bg-white/20 rounded-full w-10 h-10 flex items-center justify-center backdrop-blur-sm"
              aria-label="Close question"
            >
              ×
            </button>
          </div>

          {/* Timer */}
          <div className="flex items-center justify-center space-x-4 relative z-10">
            <div
              className={`text-4xl font-bold drop-shadow-lg ${getTimerColor()} ${timeLeft <= 5 ? 'animate-pulse' : ''}`}
            >
              ⏰ {timeLeft}s
            </div>
            <div className="flex-1 bg-white bg-opacity-30 rounded-full h-4 overflow-hidden shadow-inner backdrop-blur-sm">
              <div
                className={`h-full transition-all duration-1000 ease-linear shadow-lg ${
                  timeLeft > 20
                    ? 'bg-gradient-to-r from-green-400 to-green-500'
                    : timeLeft > 10
                      ? 'bg-gradient-to-r from-yellow-400 to-yellow-500'
                      : 'bg-gradient-to-r from-red-400 to-red-500 animate-pulse'
                }`}
                style={{ width: `${(timeLeft / timeLimit) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question Content */}
        <div className="p-6">
          {/* Question Text */}
          <div className="mb-6">
            <p className="text-xl text-gray-800 leading-relaxed text-center font-medium">
              {question.text}
            </p>
          </div>

          {/* Answer Options */}
          <div className="space-y-4 mb-8">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                disabled={isAnswered}
                className={`
                  w-full p-5 text-left rounded-2xl border-3 transition-all duration-300 ease-out
                  transform hover:scale-[1.02] active:scale-[0.98]
                  ${
                    selectedAnswer === index
                      ? 'border-yellow-400 bg-gradient-to-r from-yellow-50 to-orange-50 ring-4 ring-yellow-200 shadow-xl shadow-yellow-300/50 scale-[1.02]'
                      : 'border-gray-300 bg-gradient-to-r from-white to-gray-50 hover:border-purple-300 hover:shadow-lg hover:shadow-purple-200/30'
                  }
                  ${isAnswered ? 'cursor-not-allowed opacity-75' : 'cursor-pointer hover:shadow-xl'}
                `}
              >
                <div className="flex items-center space-x-4">
                  <div
                    className={`
                    w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-lg
                    transition-all duration-300
                    ${
                      selectedAnswer === index
                        ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white scale-110'
                        : 'bg-gradient-to-br from-purple-400 to-blue-500 text-white hover:scale-105'
                    }
                  `}
                  >
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span className="text-gray-800 font-semibold text-lg leading-relaxed">
                    {option}
                  </span>
                </div>

                {/* Selection indicator */}
                {selectedAnswer === index && (
                  <div className="absolute top-2 right-2 w-6 h-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-bold">✓</span>
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Submit Button */}
          <div className="text-center">
            <button
              onClick={handleSubmit}
              disabled={selectedAnswer === null || isAnswered}
              className={`
                px-12 py-5 rounded-2xl font-bold text-xl
                transform transition-all duration-300 ease-out
                shadow-2xl relative overflow-hidden
                ${
                  selectedAnswer !== null && !isAnswered
                    ? 'bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 text-white hover:from-green-300 hover:via-blue-400 hover:to-purple-500 hover:scale-110 hover:shadow-purple-300/50 active:scale-95'
                    : 'bg-gradient-to-r from-gray-400 to-gray-500 text-gray-200 cursor-not-allowed'
                }
              `}
            >
              {/* Button shine effect */}
              {selectedAnswer !== null && !isAnswered && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 animate-pulse"></div>
              )}

              <span className="relative z-10 flex items-center justify-center space-x-3">
                {isAnswered ? (
                  <>
                    <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing Answer...</span>
                  </>
                ) : selectedAnswer !== null ? (
                  <>
                    <span className="text-2xl">🚀</span>
                    <span>Submit Answer!</span>
                  </>
                ) : (
                  <>
                    <span className="text-2xl">👆</span>
                    <span>Select an answer first</span>
                  </>
                )}
              </span>
            </button>
          </div>

          {/* Time up message */}
          {timeLeft === 0 && !isAnswered && (
            <div className="mt-4 text-center">
              <div className="inline-flex items-center space-x-2 bg-red-100 text-red-800 px-4 py-2 rounded-full">
                <span>⏰</span>
                <span className="font-bold">Time's up!</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
