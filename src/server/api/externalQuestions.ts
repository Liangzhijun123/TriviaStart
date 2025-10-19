import { Request, Response } from 'express';

// Example: Fetch questions from Open Trivia Database
export async function fetchExternalQuestions(req: Request, res: Response) {
  try {
    const { amount = 10, category, difficulty } = req.query;
    
    // Build external API URL
    let apiUrl = `https://opentdb.com/api.php?amount=${amount}&type=multiple`;
    if (category) apiUrl += `&category=${category}`;
    if (difficulty) apiUrl += `&difficulty=${difficulty}`;
    
    // Make external fetch call from server
    const response = await fetch(apiUrl);
    const data = await response.json();
    
    // Transform external format to your custom question format
    const transformedQuestions = data.results?.map((q: any, index: number) => ({
      id: `external_${Date.now()}_${index}`,
      text: q.question,
      options: [...q.incorrect_answers, q.correct_answer].sort(() => Math.random() - 0.5),
      correctAnswer: Math.floor(Math.random() * 4), // Recalculate after shuffle
      category: q.category,
      difficulty: q.difficulty,
      createdBy: 'external_api',
      createdAt: Date.now(),
      status: 'approved' as const,
      votes: [],
      averageRating: 4.0,
      totalVotes: 0,
      reports: [],
      usageCount: 0,
    }));
    
    res.json({ questions: transformedQuestions });
  } catch (error) {
    console.error('External API fetch failed:', error);
    res.status(500).json({ error: 'Failed to fetch external questions' });
  }
}