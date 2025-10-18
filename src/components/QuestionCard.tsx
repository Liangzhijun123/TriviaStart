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
  isVisible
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
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getTimerColor = () => {
    if (timeLeft > 20) return 'text-green-500';
    if (timeLeft > 10) return 'text-yellow-500';
    return 'text-red-500';
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform animate-slideUp">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-t-3xl">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center space-x-3">
              <div className="text-4xl">❓</div>
              <div>
                <h3 className="text-2xl font-bold">Trivia Question</h3>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${getDifficultyColor()}`}>
                    {question.difficulty.toUpperCase()}
                  </span>
                  <span className="px-2 py-1 bg-white bg-opacity-20 rounded-full text-xs font-bold">
                    {question.category}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-2xl font-bold transition-colors"
              aria-label="Close question"
            >
              ×
            </button>
          </div>

          {/* Timer */}
          <div className="flex items-center justify-center space-x-2">
            <div className={`text-3xl font-bold ${getTimerColor()}`}>
              {timeLeft}s
            </div>
            <div className="flex-1 bg-white bg-opacity-20 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ease-linear ${
                  timeLeft > 10 ? 'bg-green-400' : timeLeft > 5 ? 'bg-yellow-400' : 'bg-red-400'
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
          <div className="space-y-3 mb-6">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                disabled={isAnswered}
                className={`
                  w-full p-4 text-left rounded-xl border-2 transition-all duration-200
                  ${selectedAnswer === index
                    ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200 transform scale-[1.02]'
                    : 'border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100'
                  }
                  ${isAnswered ? 'cursor-not-allowed opacity-75' : 'cursor-pointer hover:shadow-md'}
                `}
              >
                <div className="flex items-center space-x-3">
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center font-bold text-white
                    ${selectedAnswer === index ? 'bg-blue-500' : 'bg-gray-400'}
                  `}>
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span className="text-gray-800 font-medium">{option}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Submit Button */}
          <div className="text-center">
            <button
              onClick={handleSubmit}
              disabled={selectedAnswer === null || isAnswered}
              className={`
                px-8 py-4 rounded-xl font-bold text-white text-lg
                transform transition-all duration-200
                ${selectedAnswer !== null && !isAnswered
                  ? 'bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 hover:scale-105 shadow-lg hover:shadow-xl'
                  : 'bg-gray-400 cursor-not-allowed'
                }
              `}
            >
              {isAnswered ? (
                <span className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Processing...</span>
                </span>
              ) : selectedAnswer !== null ? (
                'Submit Answer'
              ) : (
                'Select an answer first'
              )}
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