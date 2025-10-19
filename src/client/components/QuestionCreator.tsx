import React, { useState } from 'react';
import { QuestionSubmission } from '../../shared/types/customQuestions';


interface QuestionCreatorProps {
  onSubmit: (question: QuestionSubmission) => Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const categories = [
  'Science', 'History', 'Sports', 'Entertainment', 
  'Technology', 'Geography', 'Art', 'Music', 
  'Literature', 'Movies', 'Gaming', 'Food',
  'Nature', 'Politics', 'Business', 'Health'
];

const QuestionCreator: React.FC<QuestionCreatorProps> = ({ 
  onSubmit, 
  onCancel, 
  isSubmitting = false 
}) => {
  const [formData, setFormData] = useState<QuestionSubmission>({
    text: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    category: 'Science',
    difficulty: 'medium',
    explanation: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewMode, setPreviewMode] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate question text
    if (!formData.text.trim()) {
      newErrors.text = 'Question text is required';
    } else if (formData.text.length < 10) {
      newErrors.text = 'Question must be at least 10 characters long';
    } else if (formData.text.length > 200) {
      newErrors.text = 'Question must be less than 200 characters';
    }

    // Validate options
    const filledOptions = formData.options.filter(opt => opt.trim());
    if (filledOptions.length < 2) {
      newErrors.options = 'At least 2 answer options are required';
    }

    formData.options.forEach((option, index) => {
      if (option.trim() && option.length > 100) {
        newErrors[`option${index}`] = 'Answer option must be less than 100 characters';
      }
    });

    // Validate correct answer
    if (!formData.options[formData.correctAnswer]?.trim()) {
      newErrors.correctAnswer = 'Please select a valid correct answer';
    }

    // Check for duplicate options
    const nonEmptyOptions = formData.options.filter(opt => opt.trim());
    const uniqueOptions = new Set(nonEmptyOptions.map(opt => opt.toLowerCase().trim()));
    if (uniqueOptions.size !== nonEmptyOptions.length) {
      newErrors.options = 'Answer options must be unique';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting question:', error);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const addOption = () => {
    if (formData.options.length < 6) {
      setFormData({ 
        ...formData, 
        options: [...formData.options, ''] 
      });
    }
  };

  const removeOption = (index: number) => {
    if (formData.options.length > 2) {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData({ 
        ...formData, 
        options: newOptions,
        correctAnswer: formData.correctAnswer >= newOptions.length ? 0 : formData.correctAnswer
      });
    }
  };

  if (previewMode) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-4 border-purple-300 dark:border-purple-600">
          {/* Preview Header */}
          <div className="bg-gradient-to-r from-purple-500 to-blue-600 text-white p-6 rounded-t-3xl">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold">Question Preview</h3>
              <button
                onClick={() => setPreviewMode(false)}
                className="text-white hover:text-gray-200 text-2xl font-bold"
              >
                ×
              </button>
            </div>
          </div>

          {/* Preview Content */}
          <div className="p-6">
            <div className="mb-4">
              <div className="flex items-center space-x-2 mb-4">
                <span className="px-3 py-1 bg-purple-500 text-white rounded-full text-sm font-bold">
                  {formData.difficulty.toUpperCase()}
                </span>
                <span className="px-3 py-1 bg-blue-500 text-white rounded-full text-sm font-bold">
                  {formData.category}
                </span>
              </div>
              <p className="text-xl text-gray-800 dark:text-gray-200 font-medium mb-6">
                {formData.text}
              </p>
            </div>

            <div className="space-y-3 mb-6">
              {formData.options.filter(opt => opt.trim()).map((option, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border-2 ${
                    index === formData.correctAnswer
                      ? 'border-green-400 bg-green-50 dark:bg-green-900/30'
                      : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                      index === formData.correctAnswer ? 'bg-green-500' : 'bg-gray-400'
                    }`}>
                      {String.fromCharCode(65 + index)}
                    </div>
                    <span className="text-gray-800 dark:text-gray-200 font-medium">
                      {option}
                      {index === formData.correctAnswer && (
                        <span className="ml-2 text-green-600 font-bold">✓ Correct</span>
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {formData.explanation && (
              <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-xl mb-6">
                <h4 className="font-bold text-blue-800 dark:text-blue-200 mb-2">Explanation:</h4>
                <p className="text-blue-700 dark:text-blue-300">{formData.explanation}</p>
              </div>
            )}

            <div className="flex space-x-4">
              <button
                onClick={() => setPreviewMode(false)}
                className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-xl font-bold hover:bg-gray-600 transition-colors"
              >
                Edit Question
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-xl font-bold hover:from-green-600 hover:to-blue-700 disabled:opacity-50 transition-all"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Question'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-black dark:bg-opacity-80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border-4 border-yellow-300 dark:border-yellow-600">
        {/* Header */}
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white p-6 rounded-t-3xl">
          <div className="flex justify-between items-center">
            <h2 className="text-3xl font-bold">Create Custom Question</h2>
            <button
              onClick={onCancel}
              className="text-white hover:text-gray-200 text-3xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Question Text */}
          <div>
            <label className="block text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
              Question Text *
            </label>
            <textarea
              value={formData.text}
              onChange={(e) => setFormData({ ...formData, text: e.target.value })}
              placeholder="Enter your trivia question here..."
              className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-purple-500 focus:outline-none resize-none"
              rows={3}
              maxLength={200}
            />
            <div className="flex justify-between items-center mt-1">
              {errors.text && <span className="text-red-500 text-sm">{errors.text}</span>}
              <span className="text-gray-500 text-sm ml-auto">
                {formData.text.length}/200
              </span>
            </div>
          </div>

          {/* Answer Options */}
          <div>
            <label className="block text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
              Answer Options *
            </label>
            <div className="space-y-3">
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={formData.correctAnswer === index}
                      onChange={() => setFormData({ ...formData, correctAnswer: index })}
                      className="w-5 h-5 text-green-500"
                    />
                    <span className="ml-2 w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      {String.fromCharCode(65 + index)}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Answer option ${String.fromCharCode(65 + index)}`}
                    className="flex-1 p-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-purple-500 focus:outline-none"
                    maxLength={100}
                  />
                  {formData.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="p-2 text-red-500 hover:text-red-700 font-bold text-xl"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
            
            {formData.options.length < 6 && (
              <button
                type="button"
                onClick={addOption}
                className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-600 transition-colors"
              >
                + Add Option
              </button>
            )}
            
            {errors.options && <span className="block text-red-500 text-sm mt-1">{errors.options}</span>}
            {errors.correctAnswer && <span className="block text-red-500 text-sm mt-1">{errors.correctAnswer}</span>}
          </div>

          {/* Category and Difficulty */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-purple-500 focus:outline-none"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
                Difficulty *
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                className="w-full p-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-purple-500 focus:outline-none"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Explanation */}
          <div>
            <label className="block text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
              Explanation (Optional)
            </label>
            <textarea
              value={formData.explanation}
              onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
              placeholder="Provide an explanation for the correct answer..."
              className="w-full p-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-purple-500 focus:outline-none resize-none"
              rows={2}
              maxLength={300}
            />
            <span className="text-gray-500 text-sm">
              {formData.explanation?.length || 0}/300
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-4 bg-gray-500 text-white rounded-xl font-bold text-lg hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => validateForm() && setPreviewMode(true)}
              className="flex-1 px-6 py-4 bg-blue-500 text-white rounded-xl font-bold text-lg hover:bg-blue-600 transition-colors"
            >
              Preview
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-xl font-bold text-lg hover:from-green-600 hover:to-blue-700 disabled:opacity-50 transition-all"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Question'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuestionCreator;