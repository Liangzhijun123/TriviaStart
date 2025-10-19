import React, { useEffect, useState } from 'react';
import { useCustomQuestions } from '../contexts/CustomQuestionContext';
import { useTheme } from '../contexts/ThemeContext';

interface UserStats {
  questionsCreated: number;
  questionsApproved: number;
  questionsPending: number;
  questionsRejected: number;
  totalUsage: number;
  averageRating: number;
  votesGiven: number;
  averageVoteGiven: number;
}

interface UserQuestionStatsProps {
  onClose: () => void;
}

const UserQuestionStats: React.FC<UserQuestionStatsProps> = ({ onClose }) => {
  const { theme } = useTheme();
  const { getUserStats } = useCustomQuestions();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const userStats = await getUserStats();
        setStats(userStats);
      } catch (error) {
        console.error('Error loading user stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadStats();
  }, [getUserStats]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 border-4 border-blue-300 dark:border-blue-600">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="text-xl font-bold text-gray-800 dark:text-gray-200">Loading your stats...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-md w-full p-6 border-4 border-red-300 dark:border-red-600">
          <div className="text-center">
            <div className="text-6xl mb-4">😞</div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
              Stats Unavailable
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Unable to load your question statistics.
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

  const getApprovalRate = () => {
    if (stats.questionsCreated === 0) return 0;
    return Math.round((stats.questionsApproved / stats.questionsCreated) * 100);
  };

  const getContributionLevel = () => {
    const total = stats.questionsCreated + stats.votesGiven;
    if (total >= 50) return { level: 'Expert Contributor', color: 'text-purple-600', icon: '👑' };
    if (total >= 20) return { level: 'Active Contributor', color: 'text-blue-600', icon: '⭐' };
    if (total >= 5) return { level: 'Contributor', color: 'text-green-600', icon: '🌟' };
    return { level: 'New Member', color: 'text-gray-600', icon: '🌱' };
  };

  const contributionLevel = getContributionLevel();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border-4 border-blue-300 dark:border-blue-600">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-6 rounded-t-3xl">
          <div className="flex justify-between items-center">
            <h2 className="text-3xl font-bold">Your Question Statistics</h2>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-3xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Contribution Level */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/30 dark:to-orange-900/30 p-6 rounded-xl border-2 border-yellow-200 dark:border-yellow-600">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <span className="text-4xl">{contributionLevel.icon}</span>
              <div className="text-center">
                <h3 className={`text-2xl font-bold ${contributionLevel.color}`}>
                  {contributionLevel.level}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Keep contributing to level up!
                </p>
              </div>
            </div>
          </div>

          {/* Question Creation Stats */}
          <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-xl">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center space-x-2">
              <span>📝</span>
              <span>Question Creation</span>
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{stats.questionsCreated}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Created</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{stats.questionsApproved}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Approved</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600">{stats.questionsPending}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Pending</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600">{stats.questionsRejected}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Rejected</div>
              </div>
            </div>

            {stats.questionsCreated > 0 && (
              <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700 dark:text-gray-300">Approval Rate:</span>
                  <span className="text-xl font-bold text-green-600">{getApprovalRate()}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2 mt-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${getApprovalRate()}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {/* Usage & Rating Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-green-50 dark:bg-green-900/30 p-6 rounded-xl border-2 border-green-200 dark:border-green-600">
              <h3 className="text-lg font-bold text-green-800 dark:text-green-200 mb-4 flex items-center space-x-2">
                <span>🎯</span>
                <span>Question Impact</span>
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">Total Usage:</span>
                  <span className="text-2xl font-bold text-green-600">{stats.totalUsage}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">Average Rating:</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-green-600">
                      {stats.averageRating.toFixed(1)}
                    </span>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={`text-lg ${
                            star <= Math.round(stats.averageRating) 
                              ? 'text-yellow-400' 
                              : 'text-gray-300 dark:text-gray-600'
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/30 p-6 rounded-xl border-2 border-purple-200 dark:border-purple-600">
              <h3 className="text-lg font-bold text-purple-800 dark:text-purple-200 mb-4 flex items-center space-x-2">
                <span>🗳️</span>
                <span>Community Participation</span>
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">Votes Given:</span>
                  <span className="text-2xl font-bold text-purple-600">{stats.votesGiven}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300">Average Vote:</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-purple-600">
                      {stats.averageVoteGiven.toFixed(1)}
                    </span>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={`text-lg ${
                            star <= Math.round(stats.averageVoteGiven) 
                              ? 'text-yellow-400' 
                              : 'text-gray-300 dark:text-gray-600'
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/30 dark:to-orange-900/30 p-6 rounded-xl border-2 border-yellow-200 dark:border-yellow-600">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center space-x-2">
              <span>🏆</span>
              <span>Achievements</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.questionsCreated >= 1 && (
                <div className="flex items-center space-x-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <span className="text-2xl">🌟</span>
                  <div>
                    <div className="font-bold text-gray-800 dark:text-gray-200">First Question</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Created your first question</div>
                  </div>
                </div>
              )}
              
              {stats.questionsApproved >= 5 && (
                <div className="flex items-center space-x-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <span className="text-2xl">✅</span>
                  <div>
                    <div className="font-bold text-gray-800 dark:text-gray-200">Quality Creator</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">5+ approved questions</div>
                  </div>
                </div>
              )}
              
              {stats.totalUsage >= 100 && (
                <div className="flex items-center space-x-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <span className="text-2xl">🔥</span>
                  <div>
                    <div className="font-bold text-gray-800 dark:text-gray-200">Popular Creator</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">100+ question uses</div>
                  </div>
                </div>
              )}
              
              {stats.votesGiven >= 20 && (
                <div className="flex items-center space-x-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <span className="text-2xl">🗳️</span>
                  <div>
                    <div className="font-bold text-gray-800 dark:text-gray-200">Active Reviewer</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">20+ votes given</div>
                  </div>
                </div>
              )}
              
              {stats.averageRating >= 4.5 && stats.questionsApproved >= 3 && (
                <div className="flex items-center space-x-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <span className="text-2xl">⭐</span>
                  <div>
                    <div className="font-bold text-gray-800 dark:text-gray-200">Highly Rated</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">4.5+ average rating</div>
                  </div>
                </div>
              )}
              
              {getApprovalRate() >= 80 && stats.questionsCreated >= 5 && (
                <div className="flex items-center space-x-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <span className="text-2xl">🎯</span>
                  <div>
                    <div className="font-bold text-gray-800 dark:text-gray-200">Precision Creator</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">80%+ approval rate</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Close Button */}
          <div className="text-center">
            <button
              onClick={onClose}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-bold text-lg hover:from-blue-600 hover:to-purple-700 transition-all"
            >
              Close Statistics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserQuestionStats;