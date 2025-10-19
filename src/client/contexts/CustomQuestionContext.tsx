import React, { createContext, useContext, useState, useCallback } from 'react';
import { CustomQuestion, QuestionSubmission, QuestionReport } from '../../shared/types/customQuestions';

interface CustomQuestionContextType {
  // State
  questions: CustomQuestion[];
  reports: QuestionReport[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  submitQuestion: (question: QuestionSubmission) => Promise<void>;
  loadQuestions: (filters?: any) => Promise<void>;
  voteOnQuestion: (questionId: string, rating: number, comment?: string) => Promise<void>;
  reportQuestion: (questionId: string, reason: string, description: string) => Promise<void>;
  moderateQuestion: (questionId: string, action: 'approve' | 'reject' | 'flag' | 'unflag', reason?: string) => Promise<void>;
  loadReports: () => Promise<void>;
  resolveReport: (reportId: string, action: 'resolved' | 'dismissed') => Promise<void>;
  getUserStats: () => Promise<any>;
  
  // UI State
  showCreator: boolean;
  showLibrary: boolean;
  showModerationPanel: boolean;
  setShowCreator: (show: boolean) => void;
  setShowLibrary: (show: boolean) => void;
  setShowModerationPanel: (show: boolean) => void;
}

const CustomQuestionContext = createContext<CustomQuestionContextType | undefined>(undefined);

export const useCustomQuestions = () => {
  const context = useContext(CustomQuestionContext);
  if (!context) {
    throw new Error('useCustomQuestions must be used within a CustomQuestionProvider');
  }
  return context;
};

interface CustomQuestionProviderProps {
  children: React.ReactNode;
  currentUserId?: string;
  currentUsername?: string;
  isModerator?: boolean;
}

export const CustomQuestionProvider: React.FC<CustomQuestionProviderProps> = ({
  children,
  currentUserId = 'user123',
  currentUsername = 'Player',
  isModerator = false
}) => {
  const [questions, setQuestions] = useState<CustomQuestion[]>([]);
  const [reports, setReports] = useState<QuestionReport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // UI State
  const [showCreator, setShowCreator] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showModerationPanel, setShowModerationPanel] = useState(false);

  const handleApiCall = async <T,>(
    apiCall: () => Promise<Response>,
    successMessage?: string
  ): Promise<T | null> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiCall();
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP ${response.status}`);
      }
      
      if (successMessage) {
        // You could show a toast notification here
        console.log(successMessage);
      }
      
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      console.error('API Error:', errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const submitQuestion = useCallback(async (question: QuestionSubmission) => {
    const result = await handleApiCall(
      () => fetch('/api/custom-questions/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserId,
          'x-username': currentUsername,
        },
        body: JSON.stringify(question),
      }),
      'Question submitted successfully!'
    );
    
    if (result) {
      // Refresh questions list
      await loadQuestions();
      setShowCreator(false);
    }
  }, [currentUserId, currentUsername]);

  const loadQuestions = useCallback(async (filters?: any) => {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, String(value));
        }
      });
    }
    
    const result = await handleApiCall<{ questions: CustomQuestion[] }>(
      () => fetch(`/api/custom-questions?${queryParams}`, {
        headers: {
          'x-user-id': currentUserId,
          'x-username': currentUsername,
        },
      })
    );
    
    if (result) {
      setQuestions(result.questions);
    }
  }, [currentUserId, currentUsername]);

  const voteOnQuestion = useCallback(async (questionId: string, rating: number, comment?: string) => {
    const result = await handleApiCall(
      () => fetch(`/api/custom-questions/${questionId}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserId,
          'x-username': currentUsername,
        },
        body: JSON.stringify({ rating, comment }),
      }),
      'Vote submitted successfully!'
    );
    
    if (result) {
      // Refresh questions to get updated ratings
      await loadQuestions();
    }
  }, [currentUserId, currentUsername]);

  const reportQuestion = useCallback(async (questionId: string, reason: string, description: string) => {
    const result = await handleApiCall(
      () => fetch(`/api/custom-questions/${questionId}/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserId,
          'x-username': currentUsername,
        },
        body: JSON.stringify({ reason, description }),
      }),
      'Report submitted successfully!'
    );
    
    if (result) {
      // Refresh questions and reports
      await Promise.all([loadQuestions(), loadReports()]);
    }
  }, [currentUserId, currentUsername]);

  const moderateQuestion = useCallback(async (
    questionId: string, 
    action: 'approve' | 'reject' | 'flag' | 'unflag', 
    reason?: string
  ) => {
    if (!isModerator) {
      setError('You do not have moderator permissions');
      return;
    }
    
    const result = await handleApiCall(
      () => fetch(`/api/custom-questions/${questionId}/moderate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserId,
          'x-username': currentUsername,
          'x-is-moderator': 'true',
        },
        body: JSON.stringify({ action, reason }),
      }),
      `Question ${action}ed successfully!`
    );
    
    if (result) {
      // Refresh questions and reports
      await Promise.all([loadQuestions(), loadReports()]);
    }
  }, [currentUserId, currentUsername, isModerator]);

  const loadReports = useCallback(async () => {
    if (!isModerator) return;
    
    const result = await handleApiCall<{ reports: QuestionReport[] }>(
      () => fetch('/api/custom-questions/reports', {
        headers: {
          'x-user-id': currentUserId,
          'x-username': currentUsername,
          'x-is-moderator': 'true',
        },
      })
    );
    
    if (result) {
      setReports(result.reports);
    }
  }, [currentUserId, currentUsername, isModerator]);

  const resolveReport = useCallback(async (reportId: string, action: 'resolved' | 'dismissed') => {
    if (!isModerator) {
      setError('You do not have moderator permissions');
      return;
    }
    
    const result = await handleApiCall(
      () => fetch(`/api/custom-questions/reports/${reportId}/resolve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUserId,
          'x-username': currentUsername,
          'x-is-moderator': 'true',
        },
        body: JSON.stringify({ action }),
      }),
      `Report ${action} successfully!`
    );
    
    if (result) {
      // Refresh reports
      await loadReports();
    }
  }, [currentUserId, currentUsername, isModerator]);

  const getUserStats = useCallback(async () => {
    const result = await handleApiCall<{ stats: any }>(
      () => fetch('/api/custom-questions/user-stats', {
        headers: {
          'x-user-id': currentUserId,
          'x-username': currentUsername,
        },
      })
    );
    
    return result?.stats || null;
  }, [currentUserId, currentUsername]);

  const value: CustomQuestionContextType = {
    // State
    questions,
    reports,
    isLoading,
    error,
    
    // Actions
    submitQuestion,
    loadQuestions,
    voteOnQuestion,
    reportQuestion,
    moderateQuestion,
    loadReports,
    resolveReport,
    getUserStats,
    
    // UI State
    showCreator,
    showLibrary,
    showModerationPanel,
    setShowCreator,
    setShowLibrary,
    setShowModerationPanel,
  };

  return (
    <CustomQuestionContext.Provider value={value}>
      {children}
    </CustomQuestionContext.Provider>
  );
};

export default CustomQuestionProvider;