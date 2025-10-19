import { CustomQuestion, QuestionSubmission, QuestionFilter } from '../../shared/types/customQuestions';

// Client-side API calls to your server endpoints
export class QuestionsApi {
  private baseUrl = '/api';

  // Fetch external questions through your server
  async fetchExternalQuestions(params: {
    amount?: number;
    category?: string;
    difficulty?: string;
  }): Promise<CustomQuestion[]> {
    const searchParams = new URLSearchParams();
    if (params.amount) searchParams.set('amount', params.amount.toString());
    if (params.category) searchParams.set('category', params.category);
    if (params.difficulty) searchParams.set('difficulty', params.difficulty);

    const response = await fetch(`${this.baseUrl}/questions/external?${searchParams}`);
    if (!response.ok) {
      throw new Error('Failed to fetch external questions');
    }
    
    const data = await response.json();
    return data.questions;
  }

  // Submit user-generated question
  async submitQuestion(question: QuestionSubmission): Promise<{ success: boolean; questionId?: string }> {
    const response = await fetch(`${this.baseUrl}/questions/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(question),
    });
    
    if (!response.ok) {
      throw new Error('Failed to submit question');
    }
    
    return response.json();
  }

  // Get community questions with filters
  async getCommunityQuestions(filter: QuestionFilter = {}): Promise<CustomQuestion[]> {
    const searchParams = new URLSearchParams();
    Object.entries(filter).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.set(key, value.toString());
      }
    });

    const response = await fetch(`${this.baseUrl}/questions/community?${searchParams}`);
    if (!response.ok) {
      throw new Error('Failed to fetch community questions');
    }
    
    const data = await response.json();
    return data.questions;
  }

  // Vote on a question
  async voteOnQuestion(questionId: string, rating: number, comment?: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/questions/${questionId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, comment }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to submit vote');
    }
  }

  // Report a question
  async reportQuestion(questionId: string, reason: string, description: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/questions/${questionId}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason, description }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to report question');
    }
  }
}

export const questionsApi = new QuestionsApi();