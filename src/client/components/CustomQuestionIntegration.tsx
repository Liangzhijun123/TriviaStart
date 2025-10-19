import React, { useEffect, useState } from 'react';
import { CustomQuestion } from '../../shared/types/customQuestions';
import { useCustomQuestions } from '../contexts/CustomQuestionContext';

interface CustomQuestionIntegrationProps {
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  onQuestionSelected: (question: CustomQuestion) => void;
  excludeIds?: string[];
}

const CustomQuestionIntegration: React.FC<CustomQuestionIntegrationProps> = ({
  category,
  difficulty,
  onQuestionSelected,
  excludeIds = []
}) => {
  const { loadQuestions, questions } = useCustomQuestions();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchCustomQuestions = async () => {
      setIsLoading(true);
      try {
        // Load approved custom questions
        const response = await fetch('/api/custom-questions/approved?' + new URLSearchParams({
          ...(category && { category }),
          ...(difficulty && { difficulty }),
          limit: '10'
        }));
        
        if (response.ok) {
          const data = await response.json();
          if (data.questions && data.questions.length > 0) {
            // Filter out excluded questions
            const availableQuestions = data.questions.filter(
              (q: CustomQuestion) => !excludeIds.includes(q.id)
            );
            
            if (availableQuestions.length > 0) {
              // Select a random question from available custom questions
              const randomIndex = Math.floor(Math.random() * availableQuestions.length);
              onQuestionSelected(availableQuestions[randomIndex]);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching custom questions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCustomQuestions();
  }, [category, difficulty, excludeIds, onQuestionSelected]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
        <span className="ml-2 text-purple-600">Loading custom questions...</span>
      </div>
    );
  }

  return null; // This component doesn't render anything visible
};

export default CustomQuestionIntegration;