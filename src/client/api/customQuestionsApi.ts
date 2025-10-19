import { 
  CustomQuestion, 
  QuestionSubmission, 
  QuestionFilter, 
  QuestionReport 
} from '../../shared/types/customQuestions';

type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  error?: string;
} & T;

export class CustomQuestionsApi {
  private baseUrl = '/api/custom-questions';

  // Submit a new question
  async submitQuestion(question: QuestionSubmission): Promise<{ questionId: string; message: string }> {
    const response = await fetch(`${this.baseUrl}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(question),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to submit question');
    }

    return data;
  }

  // Get questions with filtering
  async getQuestions(filter?: QuestionFilter): Promise<{ questions: CustomQuestion[] }> {
    const params = new URLSearchParams();
    
    if (filter) {
      Object.entries(filter).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }

    const url = `${this.baseUrl}${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await fetch(url);
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to get questions');
    }

    return data;
  }

  // Vote on a question
  async voteOnQuestion(questionId: string, rating: number, comment?: string): Promise<{ message: string }> {
    const response = await fetch(`${this.baseUrl}/${questionId}/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ rating, comment }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to vote on question');
    }

    return data;
  }

  // Report a question
  async reportQuestion(questionId: string, reason: string, description: string): Promise<{ message: string }> {
    const response = await fetch(`${this.baseUrl}/${questionId}/report`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason, description }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to report question');
    }

    return data;
  }

  // Moderate a question (moderators only)
  async moderateQuestion(questionId: string, action: 'approve' | 'reject' | 'flag' | 'unflag', reason?: string): Promise<{ message: string }> {
    const response = await fetch(`${this.baseUrl}/${questionId}/moderate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action, reason }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to moderate question');
    }

    return data;
  }

  // Get reports (moderators only)
  async getReports(): Promise<{ reports: QuestionReport[] }> {
    const response = await fetch(`${this.baseUrl}/reports`);
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to get reports');
    }

    return data;
  }

  // Resolve a report (moderators only)
  async resolveReport(reportId: string, action: 'resolved' | 'dismissed'): Promise<{ message: string }> {
    const response = await fetch(`${this.baseUrl}/reports/${reportId}/resolve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to resolve report');
    }

    return data;
  }

  // Get approved questions for game use
  async getApprovedQuestions(category?: string, difficulty?: string, limit?: number): Promise<{ questions: CustomQuestion[] }> {
    const params = new URLSearchParams();
    
    if (category) params.append('category', category);
    if (difficulty) params.append('difficulty', difficulty);
    if (limit) params.append('limit', limit.toString());

    const url = `${this.baseUrl}/approved${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await fetch(url);
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to get approved questions');
    }

    return data;
  }

  // Get user statistics
  async getUserStats(): Promise<{ stats: any }> {
    const response = await fetch(`${this.baseUrl}/user-stats`);
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to get user stats');
    }

    return data;
  }
}

// Export a singleton instance
export const customQuestionsApi = new CustomQuestionsApi();