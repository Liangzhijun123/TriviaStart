import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

interface CustomQuestionGuideProps {
  onClose: () => void;
}

const CustomQuestionGuide: React.FC<CustomQuestionGuideProps> = ({ onClose }) => {
  const { theme } = useTheme();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border-4 border-yellow-300 dark:border-yellow-600">
        {/* Header */}
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-6 rounded-t-3xl">
          <div className="flex justify-between items-center">
            <h2 className="text-3xl font-bold">Custom Questions Guide</h2>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-3xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Introduction */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 p-6 rounded-xl border-2 border-blue-200 dark:border-blue-600">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center space-x-2">
              <span>🎉</span>
              <span>Welcome to Custom Questions!</span>
            </h3>
            <p className="text-gray-700 dark:text-gray-300 text-lg">
              Now you can create, review, and play with community-generated trivia questions! 
              Make the game more engaging by contributing your own questions and helping moderate the community.
            </p>
          </div>

          {/* Creating Questions */}
          <div className="bg-yellow-50 dark:bg-yellow-900/30 p-6 rounded-xl border-2 border-yellow-200 dark:border-yellow-600">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center space-x-2">
              <span>✏️</span>
              <span>Creating Questions</span>
            </h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <span className="text-2xl">1️⃣</span>
                <div>
                  <h4 className="font-bold text-gray-800 dark:text-gray-200">Write Your Question</h4>
                  <p className="text-gray-600 dark:text-gray-400">Create clear, engaging trivia questions (10-200 characters)</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">2️⃣</span>
                <div>
                  <h4 className="font-bold text-gray-800 dark:text-gray-200">Add Answer Options</h4>
                  <p className="text-gray-600 dark:text-gray-400">Provide 2-6 multiple choice answers and mark the correct one</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">3️⃣</span>
                <div>
                  <h4 className="font-bold text-gray-800 dark:text-gray-200">Set Category & Difficulty</h4>
                  <p className="text-gray-600 dark:text-gray-400">Choose appropriate category and difficulty level</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">4️⃣</span>
                <div>
                  <h4 className="font-bold text-gray-800 dark:text-gray-200">Add Explanation (Optional)</h4>
                  <p className="text-gray-600 dark:text-gray-400">Help players learn with explanations for correct answers</p>
                </div>
              </div>
            </div>
          </div>

          {/* Review System */}
          <div className="bg-green-50 dark:bg-green-900/30 p-6 rounded-xl border-2 border-green-200 dark:border-green-600">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center space-x-2">
              <span>⭐</span>
              <span>Review System</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-2">Rating Questions</h4>
                <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• Rate questions 1-5 stars</li>
                  <li>• Leave helpful comments</li>
                  <li>• Help improve question quality</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-2">Question Status</h4>
                <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• <span className="text-yellow-600 font-bold">Pending:</span> Awaiting review</li>
                  <li>• <span className="text-green-600 font-bold">Approved:</span> Ready for games</li>
                  <li>• <span className="text-red-600 font-bold">Rejected:</span> Needs improvement</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Moderation */}
          <div className="bg-red-50 dark:bg-red-900/30 p-6 rounded-xl border-2 border-red-200 dark:border-red-600">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center space-x-2">
              <span>🛡️</span>
              <span>Community Moderation</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-2">Reporting</h4>
                <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• Report inappropriate content</li>
                  <li>• Flag incorrect answers</li>
                  <li>• Help keep quality high</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-2">Moderator Tools</h4>
                <ul className="space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• Approve/reject questions</li>
                  <li>• Review reports</li>
                  <li>• Maintain community standards</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Game Integration */}
          <div className="bg-purple-50 dark:bg-purple-900/30 p-6 rounded-xl border-2 border-purple-200 dark:border-purple-600">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center space-x-2">
              <span>🎮</span>
              <span>In-Game Integration</span>
            </h3>
            <div className="space-y-3">
              <p className="text-gray-700 dark:text-gray-300">
                Approved custom questions are automatically mixed into regular gameplay, providing fresh content and variety!
              </p>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                <h4 className="font-bold text-purple-800 dark:text-purple-200 mb-2">Quality Scoring</h4>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Questions with higher ratings and fewer reports appear more frequently in games, 
                  ensuring players get the best community content.
                </p>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-xl border-2 border-gray-200 dark:border-gray-600">
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center space-x-2">
              <span>💡</span>
              <span>Pro Tips</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-bold text-gray-800 dark:text-gray-200">Creating Great Questions</h4>
                <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <li>• Make questions clear and unambiguous</li>
                  <li>• Avoid overly obscure trivia</li>
                  <li>• Check facts before submitting</li>
                  <li>• Use proper grammar and spelling</li>
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-gray-800 dark:text-gray-200">Being a Good Reviewer</h4>
                <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <li>• Rate fairly and constructively</li>
                  <li>• Leave helpful feedback in comments</li>
                  <li>• Report genuine issues only</li>
                  <li>• Help new creators improve</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Close Button */}
          <div className="text-center">
            <button
              onClick={onClose}
              className="px-8 py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-xl font-bold text-lg hover:from-yellow-500 hover:to-orange-600 transition-all"
            >
              Got It! Let's Start Creating
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomQuestionGuide;