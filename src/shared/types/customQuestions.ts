// Custom Question System Types
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type QuestionStatus = 'pending' | 'approved' | 'rejected' | 'flagged';
export type ReportReason = 'inappropriate' | 'incorrect' | 'duplicate' | 'spam' | 'other';
export type ModerationActionType = 'approve' | 'reject' | 'flag' | 'unflag';

export type CustomQuestion = {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  category: string;
  difficulty: QuestionDifficulty;
  createdBy: string;
  createdAt: number;
  status: QuestionStatus;
  votes: QuestionVote[];
  averageRating: number;
  totalVotes: number;
  reports: QuestionReport[];
  usageCount: number;
  lastUsed?: number | undefined;
  explanation?: string | undefined;
};

export type QuestionVote = {
  id: string;
  questionId: string;
  userId: string;
  username: string;
  rating: number; // 1-5 stars
  comment?: string | undefined;
  createdAt: number;
};

export type QuestionReport = {
  id: string;
  questionId: string;
  reportedBy: string;
  reason: ReportReason;
  description: string;
  createdAt: number;
  status: 'pending' | 'reviewed' | 'resolved';
};

export type QuestionSubmission = {
  text: string;
  options: string[];
  correctAnswer: number;
  category: string;
  difficulty: QuestionDifficulty;
  explanation?: string | undefined;
};

export type QuestionFilter = {
  category?: string | undefined;
  difficulty?: QuestionDifficulty | undefined;
  status?: QuestionStatus | undefined;
  createdBy?: string | undefined;
  minRating?: number | undefined;
  sortBy?: 'newest' | 'oldest' | 'rating' | 'usage' | undefined;
};

export type ModerationAction = {
  id: string;
  questionId: string;
  moderatorId: string;
  action: ModerationActionType;
  reason?: string | undefined;
  createdAt: number;
};