import { Request, Response } from 'express';
import { redis } from '@devvit/web/server';
import { CustomQuestion, QuestionSubmission, QuestionVote, QuestionReport, QuestionFilter, ModerationAction } from '../../shared/types/customQuestions';

// Redis keys
const QUESTIONS_KEY = 'custom_questions';
const VOTES_KEY = 'question_votes';
const REPORTS_KEY = 'question_reports';
const MODERATION_KEY = 'moderation_actions';

// Helper function to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Redis helper functions
const getQuestions = async (): Promise<CustomQuestion[]> => {
  const data = await redis.get(QUESTIONS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveQuestions = async (questions: CustomQuestion[]): Promise<void> => {
  await redis.set(QUESTIONS_KEY, JSON.stringify(questions));
};

const getVotes = async (): Promise<QuestionVote[]> => {
  const data = await redis.get(VOTES_KEY);
  return data ? JSON.parse(data) : [];
};

const saveVotes = async (votes: QuestionVote[]): Promise<void> => {
  await redis.set(VOTES_KEY, JSON.stringify(votes));
};

const getReports = async (): Promise<QuestionReport[]> => {
  const data = await redis.get(REPORTS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveReports = async (reports: QuestionReport[]): Promise<void> => {
  await redis.set(REPORTS_KEY, JSON.stringify(reports));
};

const getModerationActions = async (): Promise<ModerationAction[]> => {
  const data = await redis.get(MODERATION_KEY);
  return data ? JSON.parse(data) : [];
};

const saveModerationActions = async (actions: ModerationAction[]): Promise<void> => {
  await redis.set(MODERATION_KEY, JSON.stringify(actions));
};

// Helper function to calculate average rating
const calculateAverageRating = (votes: QuestionVote[], questionId: string): { average: number; total: number } => {
  const questionVotes = votes.filter(v => v.questionId === questionId);
  if (questionVotes.length === 0) return { average: 0, total: 0 };
  
  const sum = questionVotes.reduce((acc, vote) => acc + vote.rating, 0);
  return {
    average: sum / questionVotes.length,
    total: questionVotes.length
  };
};

// Helper function to update question ratings
const updateQuestionRating = async (questionId: string): Promise<void> => {
  const questions = await getQuestions();
  const votes = await getVotes();
  const reports = await getReports();
  
  const question = questions.find(q => q.id === questionId);
  if (question) {
    const { average, total } = calculateAverageRating(votes, questionId);
    question.averageRating = average;
    question.totalVotes = total;
    question.votes = votes.filter(v => v.questionId === questionId);
    question.reports = reports.filter(r => r.questionId === questionId);
    
    await saveQuestions(questions);
  }
};

// Submit a new custom question
export const submitQuestion = async (req: Request, res: Response) => {
  try {
    const submission: QuestionSubmission = req.body;
    // const userId = req.headers['x-user-id'] as string || 'anonymous';
    const username = req.headers['x-username'] as string || 'Anonymous User';

    // Validate submission
    if (!submission.text || submission.text.length < 10 || submission.text.length > 200) {
      return res.status(400).json({ error: 'Question text must be between 10 and 200 characters' });
    }

    if (!submission.options || submission.options.length < 2) {
      return res.status(400).json({ error: 'At least 2 answer options are required' });
    }

    if (submission.correctAnswer < 0 || submission.correctAnswer >= submission.options.length) {
      return res.status(400).json({ error: 'Invalid correct answer index' });
    }

    // Check for duplicate options
    const nonEmptyOptions = submission.options.filter(opt => opt.trim());
    const uniqueOptions = new Set(nonEmptyOptions.map(opt => opt.toLowerCase().trim()));
    if (uniqueOptions.size !== nonEmptyOptions.length) {
      return res.status(400).json({ error: 'Answer options must be unique' });
    }

    // Create new question
    const newQuestion: CustomQuestion = {
      id: generateId(),
      text: submission.text.trim(),
      options: submission.options.filter(opt => opt.trim()),
      correctAnswer: submission.correctAnswer,
      category: submission.category,
      difficulty: submission.difficulty,
      createdBy: username,
      createdAt: Date.now(),
      status: 'pending',
      votes: [],
      averageRating: 0,
      totalVotes: 0,
      reports: [],
      usageCount: 0,
      explanation: submission.explanation?.trim() || undefined
    };

    const questions = await getQuestions();
    questions.push(newQuestion);
    await saveQuestions(questions);

    res.json({ 
      success: true, 
      questionId: newQuestion.id,
      message: 'Question submitted successfully and is pending review'
    });
  } catch (error) {
    console.error('Error submitting question:', error);
    res.status(500).json({ error: 'Failed to submit question' });
  }
};

// Get custom questions with filtering
export const getCustomQuestions = async (req: Request, res: Response) => {
  try {
    const filter: QuestionFilter = req.query as any;
    const questions = await getQuestions();
    let filtered = [...questions];

    // Apply filters
    if (filter.category) {
      filtered = filtered.filter(q => q.category === filter.category);
    }
    if (filter.difficulty) {
      filtered = filtered.filter(q => q.difficulty === filter.difficulty);
    }
    if (filter.status) {
      filtered = filtered.filter(q => q.status === filter.status);
    }
    if (filter.createdBy) {
      filtered = filtered.filter(q => q.createdBy.toLowerCase().includes(filter.createdBy!.toLowerCase()));
    }
    if (filter.minRating) {
      filtered = filtered.filter(q => q.averageRating >= Number(filter.minRating));
    }

    // Apply sorting
    switch (filter.sortBy) {
      case 'newest':
        filtered.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case 'oldest':
        filtered.sort((a, b) => a.createdAt - b.createdAt);
        break;
      case 'rating':
        filtered.sort((a, b) => b.averageRating - a.averageRating);
        break;
      case 'usage':
        filtered.sort((a, b) => b.usageCount - a.usageCount);
        break;
      default:
        filtered.sort((a, b) => b.createdAt - a.createdAt);
    }

    res.json({ questions: filtered });
  } catch (error) {
    console.error('Error getting questions:', error);
    res.status(500).json({ error: 'Failed to get questions' });
  }
};

// Vote on a question
export const voteOnQuestion = async (req: Request, res: Response) => {
  try {
    const { questionId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.headers['x-user-id'] as string || 'anonymous';
    const username = req.headers['x-username'] as string || 'Anonymous User';

    // Validate input
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const questions = await getQuestions();
    const question = questions.find(q => q.id === questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const votes = await getVotes();
    const existingVoteIndex = votes.findIndex(v => v.questionId === questionId && v.userId === userId);
    
    const vote: QuestionVote = {
      id: generateId(),
      questionId,
      userId,
      username,
      rating: Number(rating),
      comment: comment ? comment.trim() : undefined,
      createdAt: Date.now()
    };

    if (existingVoteIndex >= 0) {
      // Update existing vote
      votes[existingVoteIndex] = vote;
    } else {
      // Add new vote
      votes.push(vote);
    }

    await saveVotes(votes);
    await updateQuestionRating(questionId);

    res.json({ 
      success: true, 
      message: existingVoteIndex >= 0 ? 'Vote updated successfully' : 'Vote submitted successfully'
    });
  } catch (error) {
    console.error('Error voting on question:', error);
    res.status(500).json({ error: 'Failed to submit vote' });
  }
};

// Report a question
export const reportQuestion = async (req: Request, res: Response) => {
  try {
    const { questionId } = req.params;
    const { reason, description } = req.body;
    // const userId = req.headers['x-user-id'] as string || 'anonymous';
    const username = req.headers['x-username'] as string || 'Anonymous User';

    // Validate input
    if (!reason || !description?.trim()) {
      return res.status(400).json({ error: 'Reason and description are required' });
    }

    const questions = await getQuestions();
    const question = questions.find(q => q.id === questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const reports = await getReports();
    const existingReport = reports.find(r => r.questionId === questionId && r.reportedBy === username);
    if (existingReport) {
      return res.status(400).json({ error: 'You have already reported this question' });
    }

    const report: QuestionReport = {
      id: generateId(),
      questionId,
      reportedBy: username,
      reason: reason as any,
      description: description ? description.trim() : '',
      createdAt: Date.now(),
      status: 'pending'
    };

    reports.push(report);
    await saveReports(reports);
    await updateQuestionRating(questionId);

    res.json({ 
      success: true, 
      message: 'Report submitted successfully'
    });
  } catch (error) {
    console.error('Error reporting question:', error);
    res.status(500).json({ error: 'Failed to submit report' });
  }
};

// Moderate a question (moderators only)
export const moderateQuestion = async (req: Request, res: Response) => {
  try {
    const { questionId } = req.params;
    const { action, reason } = req.body;
    const userId = req.headers['x-user-id'] as string || 'anonymous';
    const isModerator = req.headers['x-is-moderator'] === 'true';

    if (!isModerator) {
      return res.status(403).json({ error: 'Moderator access required' });
    }

    const questions = await getQuestions();
    const question = questions.find(q => q.id === questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Update question status based on action
    switch (action) {
      case 'approve':
        question.status = 'approved';
        break;
      case 'reject':
        question.status = 'rejected';
        break;
      case 'flag':
        question.status = 'flagged';
        break;
      case 'unflag':
        question.status = 'approved';
        break;
      default:
        return res.status(400).json({ error: 'Invalid moderation action' });
    }

    await saveQuestions(questions);

    // Log moderation action
    const moderationAction: ModerationAction = {
      id: generateId(),
      questionId,
      moderatorId: userId,
      action: action as any,
      reason: reason ? reason.trim() : undefined,
      createdAt: Date.now()
    };

    const actions = await getModerationActions();
    actions.push(moderationAction);
    await saveModerationActions(actions);

    res.json({ 
      success: true, 
      message: `Question ${action}ed successfully`
    });
  } catch (error) {
    console.error('Error moderating question:', error);
    res.status(500).json({ error: 'Failed to moderate question' });
  }
};

// Get reports (moderators only)
export const getQuestionReports = async (req: Request, res: Response) => {
  try {
    const isModerator = req.headers['x-is-moderator'] === 'true';

    if (!isModerator) {
      return res.status(403).json({ error: 'Moderator access required' });
    }

    const reports = await getReports();
    const sortedReports = reports.sort((a, b) => b.createdAt - a.createdAt);
    res.json({ reports: sortedReports });
  } catch (error) {
    console.error('Error getting reports:', error);
    res.status(500).json({ error: 'Failed to get reports' });
  }
};

// Resolve a report (moderators only)
export const resolveReport = async (req: Request, res: Response) => {
  try {
    const { reportId } = req.params;
    const { action } = req.body;
    const isModerator = req.headers['x-is-moderator'] === 'true';

    if (!isModerator) {
      return res.status(403).json({ error: 'Moderator access required' });
    }

    const reports = await getReports();
    const report = reports.find(r => r.id === reportId);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    report.status = action === 'resolved' ? 'resolved' : 'reviewed';
    await saveReports(reports);

    res.json({ 
      success: true, 
      message: `Report ${action} successfully`
    });
  } catch (error) {
    console.error('Error resolving report:', error);
    res.status(500).json({ error: 'Failed to resolve report' });
  }
};

// Get approved questions for game use
export const getApprovedQuestions = async (req: Request, res: Response) => {
  try {
    const { category, difficulty, limit } = req.query;
    
    const questions = await getQuestions();
    let approved = questions.filter(q => q.status === 'approved');
    
    if (category) {
      approved = approved.filter(q => q.category === category);
    }
    if (difficulty) {
      approved = approved.filter(q => q.difficulty === difficulty);
    }

    // Sort by rating and usage for better quality
    approved.sort((a, b) => {
      const scoreA = a.averageRating * 0.7 + (1 / (a.usageCount + 1)) * 0.3;
      const scoreB = b.averageRating * 0.7 + (1 / (b.usageCount + 1)) * 0.3;
      return scoreB - scoreA;
    });

    if (limit) {
      approved = approved.slice(0, Number(limit));
    }

    // Update usage count for selected questions
    approved.forEach(q => {
      q.usageCount++;
      q.lastUsed = Date.now();
    });

    await saveQuestions(questions);

    res.json({ questions: approved });
  } catch (error) {
    console.error('Error getting approved questions:', error);
    res.status(500).json({ error: 'Failed to get approved questions' });
  }
};

// Get user's question statistics
export const getUserStats = async (req: Request, res: Response) => {
  try {
    const username = req.headers['x-username'] as string || 'Anonymous User';
    
    const questions = await getQuestions();
    const votes = await getVotes();
    
    const userQuestions = questions.filter(q => q.createdBy === username);
    const userVotes = votes.filter(v => v.username === username);
    
    const stats = {
      questionsCreated: userQuestions.length,
      questionsApproved: userQuestions.filter(q => q.status === 'approved').length,
      questionsPending: userQuestions.filter(q => q.status === 'pending').length,
      questionsRejected: userQuestions.filter(q => q.status === 'rejected').length,
      totalUsage: userQuestions.reduce((sum, q) => sum + q.usageCount, 0),
      averageRating: userQuestions.length > 0 
        ? userQuestions.reduce((sum, q) => sum + q.averageRating, 0) / userQuestions.length 
        : 0,
      votesGiven: userVotes.length,
      averageVoteGiven: userVotes.length > 0
        ? userVotes.reduce((sum, v) => sum + v.rating, 0) / userVotes.length
        : 0
    };

    res.json({ stats });
  } catch (error) {
    console.error('Error getting user stats:', error);
    res.status(500).json({ error: 'Failed to get user stats' });
  }
};