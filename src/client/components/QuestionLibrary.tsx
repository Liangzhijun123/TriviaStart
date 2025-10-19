import React, { useState, useEffect } from 'react';
import { CustomQuestion, QuestionFilter } from '../../shared/types/customQuestions';

import QuestionReview from './QuestionReview';

interface QuestionLibraryProps {
  onClose: () => void;
  onCreateNew: () => void;
  questions: CustomQuestion[];
  onVote: (questionId: string, rating: number, comment?: string) => Promise<void>;
  onReport: (questionId: string, reason: string, description: string) => Promise<void>;
  currentUserId?: string;
}

const QuestionLibrary: React.FC<QuestionLibraryProps> = ({
  onClose,
  onCreateNew,
  questions,
  onVote,
  onReport,
  currentUserId
}) => {
  const [filter, setFilter] = useState<QuestionFilter>({
    sortBy: 'newest'
  });
  const [selectedQuestion, setSelectedQuestion] = useState<CustomQuestion | null>(null);
  const [filteredQuestions, setFilteredQuestions] = useState<CustomQuestion[]>([]);

  useEffect(() => {
    let filtered = [...questions];

    // Apply filters
    if (filter.category) {
      filtered = filtered.filter(q => q.category === filter.category);
    }
    if (filter.difficulty) {
      filtered = filtered.filter(q => q.difficulty === filter.difficulty);
    }
    if (filter.status) {
      filtered = filtered.filter(q => q.status === filter.status);
    }
    if (filter.createdBy) {
      filtered = filtered.filter(q => q.createdBy.toLowerCase().includes(filter.createdBy!.toLowerCase()));
    }
    if (filter.minRating) {
      filtered = filtered.filter(q => q.averageRating >= filter.minRating!);
    }

    // Apply sorting
    switch (filter.sortBy) {
      case 'newest':
        filtered.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case 'oldest':
        filtered.sort((a, b) => a.createdAt - b.createdAt);
        break;
      case 'rating':
        filtered.sort((a, b) => b.averageRating - a.averageRating);
        break;
      case 'usage':
        filtered.sort((a, b) => b.usageCount - a.usageCount);
        break;
    }

    setFilteredQuestions(filtered);
  }, [questions, filter]);

  const categories = Array.from(new Set(questions.map(q => q.category))).sort();
  const statuses = ['pending', 'approved', 'rejected', 'flagged'] as const;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'rejected': return 'bg-red-500';
      case 'flagged': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'hard': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`text-sm ${
              star <= Math.round(rating) 
                ? 'text-yellow-400' 
                : 'text-gray-300 dark:text-gray-600'
            }`}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-40 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden border-4 border-purple-300 dark:border-purple-600">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-500 to-blue-600 text-white p-6 rounded-t-3xl">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-bold">Question Library</h2>
              <div className="flex items-center space-x-4">
                <button
                  onClick={onCreateNew}
                  className="px-4 py-2 bg-yellow-500 text-white rounded-xl font-bold hover:bg-yellow-600 transition-colors"
                >
                  + Create New
                </button>
                <button
                  onClick={onClose}
                  className="text-white hover:text-gray-200 text-3xl font-bold"
                >
                  ×
                </button>
              </div>
            </div>
          </div>

          <div className="flex h-[calc(90vh-120px)]">
            {/* Filters Sidebar */}
            <div className="w-80 bg-gray-50 dark:bg-gray-700 p-4 overflow-y-auto border-r border-gray-200 dark:border-gray-600">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Filters</h3>
              
              <div className="space-y-4">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    value={filter.category || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFilter({ ...filter, category: value === '' ? undefined : value });
                    }}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-sm"
                  >
                    <option value="">All Categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Filter */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Difficulty
                  </label>
                  <select
                    value={filter.difficulty || ''}
                    onChange={(e) => setFilter({ ...filter, difficulty: e.target.value as any || undefined })}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-sm"
                  >
                    <option value="">All Difficulties</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Status
                  </label>
                  <select
                    value={filter.status || ''}
                    onChange={(e) => setFilter({ ...filter, status: e.target.value as any || undefined })}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-sm"
                  >
                    <option value="">All Statuses</option>
                    {statuses.map(status => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Creator Filter */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Created By
                  </label>
                  <input
                    type="text"
                    value={filter.createdBy || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFilter({ ...filter, createdBy: value === '' ? undefined : value });
                    }}
                    placeholder="Username..."
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-sm"
                  />
                </div>

                {/* Rating Filter */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Min Rating
                  </label>
                  <select
                    value={filter.minRating?.toString() || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFilter({ ...filter, minRating: value === '' ? undefined : Number(value) });
                    }}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-sm"
                  >
                    <option value="">Any Rating</option>
                    <option value="1">1+ Stars</option>
                    <option value="2">2+ Stars</option>
                    <option value="3">3+ Stars</option>
                    <option value="4">4+ Stars</option>
                    <option value="5">5 Stars</option>
                  </select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Sort By
                  </label>
                  <select
                    value={filter.sortBy || 'newest'}
                    onChange={(e) => setFilter({ ...filter, sortBy: e.target.value as any })}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-sm"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="rating">Highest Rated</option>
                    <option value="usage">Most Used</option>
                  </select>
                </div>

                {/* Clear Filters */}
                <button
                  onClick={() => setFilter({ sortBy: 'newest' })}
                  className="w-full px-4 py-2 bg-gray-500 text-white rounded-lg font-bold hover:bg-gray-600 transition-colors text-sm"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {/* Questions List */}
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="mb-4 flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                  {filteredQuestions.length} Questions Found
                </h3>
              </div>

              <div className="space-y-4">
                {filteredQuestions.map((question) => {
                  const userVote = question.votes.find(v => v.userId === currentUserId);
                  
                  return (
                    <div
                      key={question.id}
                      className="bg-white dark:bg-gray-700 rounded-xl p-4 border-2 border-gray-200 dark:border-gray-600 hover:border-purple-300 dark:hover:border-purple-500 transition-colors cursor-pointer"
                      onClick={() => setSelectedQuestion(question)}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 ${getDifficultyColor(question.difficulty)} text-white rounded-full text-xs font-bold`}>
                            {question.difficulty.toUpperCase()}
                          </span>
                          <span className="px-2 py-1 bg-blue-500 text-white rounded-full text-xs font-bold">
                            {question.category}
                          </span>
                          <span className={`px-2 py-1 ${getStatusColor(question.status)} text-white rounded-full text-xs font-bold`}>
                            {question.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                          <span>By: {question.createdBy}</span>
                          <span>Used: {question.usageCount}x</span>
                        </div>
                      </div>

                      <p className="text-gray-800 dark:text-gray-200 font-medium mb-3 line-clamp-2">
                        {question.text}
                      </p>

                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-2">
                          {renderStars(question.averageRating)}
                          <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
                            {question.averageRating.toFixed(1)}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            ({question.totalVotes} votes)
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          {userVote && (
                            <span className="text-sm text-green-600 dark:text-green-400 font-bold">
                              You rated: {userVote.rating}★
                            </span>
                          )}
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(question.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredQuestions.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🤔</div>
                    <h3 className="text-xl font-bold text-gray-600 dark:text-gray-400 mb-2">
                      No Questions Found
                    </h3>
                    <p className="text-gray-500 dark:text-gray-500 mb-4">
                      Try adjusting your filters or create a new question!
                    </p>
                    <button
                      onClick={onCreateNew}
                      className="px-6 py-3 bg-purple-500 text-white rounded-xl font-bold hover:bg-purple-600 transition-colors"
                    >
                      Create First Question
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Question Review Modal */}
      {selectedQuestion && (
        <QuestionReview
          question={selectedQuestion}
          onVote={onVote}
          onReport={onReport}
          onClose={() => setSelectedQuestion(null)}
          userVote={selectedQuestion.votes.find(v => v.userId === currentUserId) || undefined}
          canVote={currentUserId !== selectedQuestion.createdBy}
        />
      )}
    </>
  );
};

export default QuestionLibrary;