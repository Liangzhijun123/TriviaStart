import React, { useState } from 'react';
import { CustomQuestion, QuestionVote } from '../../shared/types/customQuestions';


interface QuestionReviewProps {
  question: CustomQuestion;
  onVote: (questionId: string, rating: number, comment?: string) => Promise<void>;
  onReport: (questionId: string, reason: string, description: string) => Promise<void>;
  onClose: () => void;
  userVote?: QuestionVote | undefined;
  canVote?: boolean;
}

const QuestionReview: React.FC<QuestionReviewProps> = ({
  question,
  onVote,
  onReport,
  onClose,
  userVote,
  canVote = true
}) => {
  const [rating, setRating] = useState(userVote?.rating || 0);
  const [comment, setComment] = useState(userVote?.comment || '');
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('inappropriate');
  const [reportDescription, setReportDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVoteSubmit = async () => {
    if (rating === 0) return;
    
    setIsSubmitting(true);
    try {
      await onVote(question.id, rating, comment.trim() || undefined);
    } catch (error) {
      console.error('Error submitting vote:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReportSubmit = async () => {
    if (!reportDescription.trim()) return;
    
    setIsSubmitting(true);
    try {
      await onReport(question.id, reportReason, reportDescription.trim());
      setShowReportForm(false);
    } catch (error) {
      console.error('Error submitting report:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (currentRating: number, interactive: boolean = false) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && setRating(star)}
            disabled={!interactive}
            className={`text-2xl ${
              star <= currentRating 
                ? 'text-yellow-400' 
                : 'text-gray-300 dark:text-gray-600'
            } ${interactive ? 'hover:text-yellow-300 cursor-pointer' : 'cursor-default'}`}
          >
            ★
          </button>
        ))}
      </div>
    );
  };

  if (showReportForm) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-2xl w-full border-4 border-red-300 dark:border-red-600">
          {/* Report Header */}
          <div className="bg-gradient-to-r from-red-500 to-pink-600 text-white p-6 rounded-t-3xl">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold">Report Question</h3>
              <button
                onClick={() => setShowReportForm(false)}
                className="text-white hover:text-gray-200 text-2xl font-bold"
              >
                ×
              </button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
                Reason for Report
              </label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full p-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-red-500 focus:outline-none"
              >
                <option value="inappropriate">Inappropriate Content</option>
                <option value="incorrect">Incorrect Answer</option>
                <option value="duplicate">Duplicate Question</option>
                <option value="spam">Spam</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
                Description
              </label>
              <textarea
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Please provide details about why you're reporting this question..."
                className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-red-500 focus:outline-none resize-none"
                rows={4}
                maxLength={500}
              />
              <span className="text-gray-500 text-sm">
                {reportDescription.length}/500
              </span>
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                onClick={() => setShowReportForm(false)}
                className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-xl font-bold hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReportSubmit}
                disabled={isSubmitting || !reportDescription.trim()}
                className="flex-1 px-6 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 disabled:opacity-50 transition-colors"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border-4 border-blue-300 dark:border-blue-600">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-t-3xl">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Review Question</h2>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Question Info */}
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <span className="px-3 py-1 bg-purple-500 text-white rounded-full text-sm font-bold">
                  {question.difficulty.toUpperCase()}
                </span>
                <span className="px-3 py-1 bg-blue-500 text-white rounded-full text-sm font-bold">
                  {question.category}
                </span>
                <span className="px-3 py-1 bg-green-500 text-white rounded-full text-sm font-bold">
                  {question.status.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                <span>By: {question.createdBy}</span>
                <span>Used: {question.usageCount} times</span>
              </div>
            </div>

            <p className="text-xl text-gray-800 dark:text-gray-200 font-medium mb-4">
              {question.text}
            </p>

            <div className="space-y-2">
              {question.options.map((option, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border-2 ${
                    index === question.correctAnswer
                      ? 'border-green-400 bg-green-50 dark:bg-green-900/30'
                      : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-white text-sm ${
                      index === question.correctAnswer ? 'bg-green-500' : 'bg-gray-400'
                    }`}>
                      {String.fromCharCode(65 + index)}
                    </div>
                    <span className="text-gray-800 dark:text-gray-200">
                      {option}
                      {index === question.correctAnswer && (
                        <span className="ml-2 text-green-600 font-bold">✓ Correct</span>
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {question.explanation && (
              <div className="mt-4 bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg">
                <h4 className="font-bold text-blue-800 dark:text-blue-200 mb-1">Explanation:</h4>
                <p className="text-blue-700 dark:text-blue-300">{question.explanation}</p>
              </div>
            )}
          </div>

          {/* Current Rating */}
          <div className="bg-yellow-50 dark:bg-yellow-900/30 p-4 rounded-xl">
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
              Community Rating
            </h3>
            <div className="flex items-center space-x-4">
              {renderStars(Math.round(question.averageRating))}
              <span className="text-lg font-bold text-gray-800 dark:text-gray-200">
                {question.averageRating.toFixed(1)} / 5.0
              </span>
              <span className="text-gray-600 dark:text-gray-400">
                ({question.totalVotes} votes)
              </span>
            </div>
          </div>

          {/* User Vote Section */}
          {canVote && (
            <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-xl">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">
                {userVote ? 'Update Your Rating' : 'Rate This Question'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Rating (1-5 stars)
                  </label>
                  {renderStars(rating, true)}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Comment (Optional)
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your thoughts about this question..."
                    className="w-full p-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-green-500 focus:outline-none resize-none"
                    rows={3}
                    maxLength={200}
                  />
                  <span className="text-gray-500 text-sm">
                    {comment.length}/200
                  </span>
                </div>

                <button
                  onClick={handleVoteSubmit}
                  disabled={rating === 0 || isSubmitting}
                  className="px-6 py-3 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? 'Submitting...' : userVote ? 'Update Rating' : 'Submit Rating'}
                </button>
              </div>
            </div>
          )}

          {/* Recent Comments */}
          {question.votes.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-xl">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">
                Recent Reviews
              </h3>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {question.votes
                  .filter(vote => vote.comment)
                  .slice(0, 5)
                  .map((vote) => (
                    <div key={vote.id} className="bg-white dark:bg-gray-800 p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-gray-800 dark:text-gray-200">
                            {vote.username}
                          </span>
                          {renderStars(vote.rating)}
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date(vote.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300">{vote.comment}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-xl font-bold hover:bg-gray-600 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => setShowReportForm(true)}
              className="px-6 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors"
            >
              Report Question
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionReview;