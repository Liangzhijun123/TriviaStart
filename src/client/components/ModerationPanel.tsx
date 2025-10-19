import React, { useState } from 'react';
import { CustomQuestion, QuestionReport } from '../../shared/types/customQuestions';


interface ModerationPanelProps {
  onClose: () => void;
  questions: CustomQuestion[];
  reports: QuestionReport[];
  onModerateQuestion: (questionId: string, action: 'approve' | 'reject' | 'flag' | 'unflag', reason?: string) => Promise<void>;
  onResolveReport: (reportId: string, action: 'resolved' | 'dismissed') => Promise<void>;
  isModerator: boolean;
}

const ModerationPanel: React.FC<ModerationPanelProps> = ({
  onClose,
  questions,
  reports,
  onModerateQuestion,
  onResolveReport,
  isModerator
}) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'reports' | 'flagged'>('pending');
  const [selectedQuestion, setSelectedQuestion] = useState<CustomQuestion | null>(null);
  const [moderationReason, setModerationReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isModerator) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-md w-full p-6 border-4 border-red-300 dark:border-red-600">
          <div className="text-center">
            <div className="text-6xl mb-4">🚫</div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
              Access Denied
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              You don't have moderator permissions to access this panel.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pendingQuestions = questions.filter(q => q.status === 'pending');
  const flaggedQuestions = questions.filter(q => q.status === 'flagged');
  const pendingReports = reports.filter(r => r.status === 'pending');

  const handleModerationAction = async (action: 'approve' | 'reject' | 'flag' | 'unflag') => {
    if (!selectedQuestion) return;
    
    setIsSubmitting(true);
    try {
      await onModerateQuestion(selectedQuestion.id, action, moderationReason.trim() || undefined);
      setSelectedQuestion(null);
      setModerationReason('');
    } catch (error) {
      console.error('Error moderating question:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'rejected': return 'bg-red-500';
      case 'flagged': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const renderQuestionCard = (question: CustomQuestion) => (
    <div
      key={question.id}
      className="bg-white dark:bg-gray-700 rounded-xl p-4 border-2 border-gray-200 dark:border-gray-600 hover:border-purple-300 dark:hover:border-purple-500 transition-colors cursor-pointer"
      onClick={() => setSelectedQuestion(question)}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center space-x-2">
          <span className="px-2 py-1 bg-purple-500 text-white rounded-full text-xs font-bold">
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
          <span>Reports: {question.reports.length}</span>
        </div>
      </div>

      <p className="text-gray-800 dark:text-gray-200 font-medium mb-3 line-clamp-2">
        {question.text}
      </p>

      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
            Rating: {question.averageRating.toFixed(1)}/5
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            ({question.totalVotes} votes)
          </span>
        </div>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {new Date(question.createdAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-40 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden border-4 border-red-300 dark:border-red-600">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-500 to-pink-600 text-white p-6 rounded-t-3xl">
            <div className="flex justify-between items-center">
              <h2 className="text-3xl font-bold">Moderation Panel</h2>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-200 text-3xl font-bold"
              >
                ×
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-gray-100 dark:bg-gray-700 px-6 py-4">
            <div className="flex space-x-4">
              <button
                onClick={() => setActiveTab('pending')}
                className={`px-4 py-2 rounded-lg font-bold transition-colors ${
                  activeTab === 'pending'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-400 dark:hover:bg-gray-500'
                }`}
              >
                Pending Questions ({pendingQuestions.length})
              </button>
              <button
                onClick={() => setActiveTab('reports')}
                className={`px-4 py-2 rounded-lg font-bold transition-colors ${
                  activeTab === 'reports'
                    ? 'bg-orange-500 text-white'
                    : 'bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-400 dark:hover:bg-gray-500'
                }`}
              >
                Reports ({pendingReports.length})
              </button>
              <button
                onClick={() => setActiveTab('flagged')}
                className={`px-4 py-2 rounded-lg font-bold transition-colors ${
                  activeTab === 'flagged'
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-400 dark:hover:bg-gray-500'
                }`}
              >
                Flagged Questions ({flaggedQuestions.length})
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 h-[calc(90vh-200px)] overflow-y-auto">
            {activeTab === 'pending' && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                  Questions Awaiting Approval
                </h3>
                {pendingQuestions.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">✅</div>
                    <p className="text-gray-600 dark:text-gray-400">No pending questions to review!</p>
                  </div>
                ) : (
                  pendingQuestions.map(renderQuestionCard)
                )}
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                  Question Reports
                </h3>
                {pendingReports.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🛡️</div>
                    <p className="text-gray-600 dark:text-gray-400">No pending reports!</p>
                  </div>
                ) : (
                  pendingReports.map((report) => {
                    const question = questions.find(q => q.id === report.questionId);
                    if (!question) return null;

                    return (
                      <div
                        key={report.id}
                        className="bg-white dark:bg-gray-700 rounded-xl p-4 border-2 border-orange-200 dark:border-orange-600"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-1 bg-orange-500 text-white rounded-full text-xs font-bold">
                              {report.reason.toUpperCase()}
                            </span>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Reported by: {report.reportedBy}
                            </span>
                          </div>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(report.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <p className="text-gray-800 dark:text-gray-200 mb-3">
                          <strong>Report:</strong> {report.description}
                        </p>

                        <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg mb-3">
                          <p className="text-gray-700 dark:text-gray-300">
                            <strong>Question:</strong> {question.text}
                          </p>
                        </div>

                        <div className="flex space-x-2">
                          <button
                            onClick={() => setSelectedQuestion(question)}
                            className="px-4 py-2 bg-blue-500 text-white rounded-lg font-bold hover:bg-blue-600 transition-colors"
                          >
                            Review Question
                          </button>
                          <button
                            onClick={() => onResolveReport(report.id, 'resolved')}
                            className="px-4 py-2 bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 transition-colors"
                          >
                            Mark Resolved
                          </button>
                          <button
                            onClick={() => onResolveReport(report.id, 'dismissed')}
                            className="px-4 py-2 bg-gray-500 text-white rounded-lg font-bold hover:bg-gray-600 transition-colors"
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'flagged' && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">
                  Flagged Questions
                </h3>
                {flaggedQuestions.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🏁</div>
                    <p className="text-gray-600 dark:text-gray-400">No flagged questions!</p>
                  </div>
                ) : (
                  flaggedQuestions.map(renderQuestionCard)
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Question Moderation Modal */}
      {selectedQuestion && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border-4 border-purple-300 dark:border-purple-600">
            <div className="bg-gradient-to-r from-purple-500 to-blue-600 text-white p-6 rounded-t-3xl">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold">Moderate Question</h3>
                <button
                  onClick={() => setSelectedQuestion(null)}
                  className="text-white hover:text-gray-200 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Question Details */}
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-xl">
                <div className="flex items-center space-x-2 mb-3">
                  <span className="px-3 py-1 bg-purple-500 text-white rounded-full text-sm font-bold">
                    {selectedQuestion.difficulty.toUpperCase()}
                  </span>
                  <span className="px-3 py-1 bg-blue-500 text-white rounded-full text-sm font-bold">
                    {selectedQuestion.category}
                  </span>
                  <span className={`px-3 py-1 ${getStatusColor(selectedQuestion.status)} text-white rounded-full text-sm font-bold`}>
                    {selectedQuestion.status.toUpperCase()}
                  </span>
                </div>

                <p className="text-xl text-gray-800 dark:text-gray-200 font-medium mb-4">
                  {selectedQuestion.text}
                </p>

                <div className="space-y-2 mb-4">
                  {selectedQuestion.options.map((option, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border-2 ${
                        index === selectedQuestion.correctAnswer
                          ? 'border-green-400 bg-green-50 dark:bg-green-900/30'
                          : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-white text-sm ${
                          index === selectedQuestion.correctAnswer ? 'bg-green-500' : 'bg-gray-400'
                        }`}>
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span className="text-gray-800 dark:text-gray-200">
                          {option}
                          {index === selectedQuestion.correctAnswer && (
                            <span className="ml-2 text-green-600 font-bold">✓ Correct</span>
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <p>Created by: {selectedQuestion.createdBy}</p>
                  <p>Created: {new Date(selectedQuestion.createdAt).toLocaleString()}</p>
                  <p>Rating: {selectedQuestion.averageRating.toFixed(1)}/5 ({selectedQuestion.totalVotes} votes)</p>
                  <p>Usage: {selectedQuestion.usageCount} times</p>
                  <p>Reports: {selectedQuestion.reports.length}</p>
                </div>
              </div>

              {/* Moderation Reason */}
              <div>
                <label className="block text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
                  Moderation Reason (Optional)
                </label>
                <textarea
                  value={moderationReason}
                  onChange={(e) => setModerationReason(e.target.value)}
                  placeholder="Provide a reason for your moderation action..."
                  className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-purple-500 focus:outline-none resize-none"
                  rows={3}
                  maxLength={300}
                />
                <span className="text-gray-500 text-sm">
                  {moderationReason.length}/300
                </span>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button
                  onClick={() => handleModerationAction('approve')}
                  disabled={isSubmitting}
                  className="px-4 py-3 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? 'Processing...' : 'Approve'}
                </button>
                <button
                  onClick={() => handleModerationAction('reject')}
                  disabled={isSubmitting}
                  className="px-4 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? 'Processing...' : 'Reject'}
                </button>
                <button
                  onClick={() => handleModerationAction(selectedQuestion.status === 'flagged' ? 'unflag' : 'flag')}
                  disabled={isSubmitting}
                  className="px-4 py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? 'Processing...' : selectedQuestion.status === 'flagged' ? 'Unflag' : 'Flag'}
                </button>
                <button
                  onClick={() => setSelectedQuestion(null)}
                  className="px-4 py-3 bg-gray-500 text-white rounded-xl font-bold hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ModerationPanel;