import { describe, it, expect } from 'vitest';
import { 
  QUESTION_POOL,
  validateQuestion,
  formatQuestion,
  selectRandomQuestions,
  getQuestionsByCategory,
  getQuestionsByDifficulty,
  getAvailableCategories,
  getQuestionStats
} from './questions';
import { Question } from '../../shared/types/api';

describe('Question Management System', () => {
  describe('validateQuestion', () => {
    it('should validate a properly formatted question', () => {
      const validQuestion: Question = {
        id: 'test_001',
        text: 'What is 2 + 2?',
        options: ['3', '4', '5', '6'],
        correctAnswer: 1,
        category: 'Math',
        difficulty: 'easy'
      };

      expect(validateQuestion(validQuestion)).toBe(true);
    });

    it('should reject question with missing required fields', () => {
      const invalidQuestion = {
        id: 'test_001',
        text: 'What is 2 + 2?',
        options: ['3', '4', '5', '6'],
        // missing correctAnswer, category, difficulty
      } as Question;

      expect(validateQuestion(invalidQuestion)).toBe(false);
    });

    it('should reject question with wrong number of options', () => {
      const invalidQuestion: Question = {
        id: 'test_001',
        text: 'What is 2 + 2?',
        options: ['3', '4', '5'], // only 3 options
        correctAnswer: 1,
        category: 'Math',
        difficulty: 'easy'
      };

      expect(validateQuestion(invalidQuestion)).toBe(false);
    });

    it('should reject question with invalid correctAnswer index', () => {
      const invalidQuestion: Question = {
        id: 'test_001',
        text: 'What is 2 + 2?',
        options: ['3', '4', '5', '6'],
        correctAnswer: 4, // invalid index (should be 0-3)
        category: 'Math',
        difficulty: 'easy'
      };

      expect(validateQuestion(invalidQuestion)).toBe(false);
    });

    it('should reject question with invalid difficulty', () => {
      const invalidQuestion: Question = {
        id: 'test_001',
        text: 'What is 2 + 2?',
        options: ['3', '4', '5', '6'],
        correctAnswer: 1,
        category: 'Math',
        difficulty: 'invalid' as any
      };

      expect(validateQuestion(invalidQuestion)).toBe(false);
    });

    it('should reject question with empty options', () => {
      const invalidQuestion: Question = {
        id: 'test_001',
        text: 'What is 2 + 2?',
        options: ['3', '', '5', '6'], // empty option
        correctAnswer: 1,
        category: 'Math',
        difficulty: 'easy'
      };

      expect(validateQuestion(invalidQuestion)).toBe(false);
    });
  });

  describe('formatQuestion', () => {
    it('should trim whitespace from question text and options', () => {
      const question: Question = {
        id: 'test_001',
        text: '  What is 2 + 2?  ',
        options: ['  3  ', '4', '  5', '6  '],
        correctAnswer: 1,
        category: '  Math  ',
        difficulty: 'easy'
      };

      const formatted = formatQuestion(question);

      expect(formatted.text).toBe('What is 2 + 2?');
      expect(formatted.options).toEqual(['3', '4', '5', '6']);
      expect(formatted.category).toBe('Math');
    });
  });

  describe('selectRandomQuestions', () => {
    it('should return the requested number of questions', () => {
      const questions = selectRandomQuestions(3);
      expect(questions).toHaveLength(3);
    });

    it('should return unique questions (no duplicates)', () => {
      const questions = selectRandomQuestions(10);
      const questionIds = questions.map(q => q.id);
      const uniqueIds = new Set(questionIds);
      expect(uniqueIds.size).toBe(questions.length);
    });

    it('should exclude specified question IDs', () => {
      const excludeIds = ['sci_001', 'hist_001', 'geo_001'];
      const questions = selectRandomQuestions(5, excludeIds);
      
      questions.forEach(question => {
        expect(excludeIds).not.toContain(question.id);
      });
    });

    it('should filter by category when specified', () => {
      const questions = selectRandomQuestions(5, [], 'Science');
      
      questions.forEach(question => {
        expect(question.category).toBe('Science');
      });
    });

    it('should filter by difficulty when specified', () => {
      const questions = selectRandomQuestions(5, [], undefined, 'easy');
      
      questions.forEach(question => {
        expect(question.difficulty).toBe('easy');
      });
    });

    it('should throw error when not enough questions available', () => {
      // Try to get more questions than exist in the pool
      expect(() => {
        selectRandomQuestions(QUESTION_POOL.length + 1);
      }).toThrow('Not enough questions available');
    });

    it('should return different questions on multiple calls (randomness)', () => {
      const questions1 = selectRandomQuestions(5);
      const questions2 = selectRandomQuestions(5);
      
      // While it's possible they could be the same due to randomness,
      // it's extremely unlikely with a large question pool
      const ids1 = questions1.map(q => q.id).sort();
      const ids2 = questions2.map(q => q.id).sort();
      
      expect(ids1).not.toEqual(ids2);
    });
  });

  describe('getQuestionsByCategory', () => {
    it('should return only questions from specified category', () => {
      const scienceQuestions = getQuestionsByCategory('Science');
      
      expect(scienceQuestions.length).toBeGreaterThan(0);
      scienceQuestions.forEach(question => {
        expect(question.category).toBe('Science');
      });
    });

    it('should return empty array for non-existent category', () => {
      const questions = getQuestionsByCategory('NonExistentCategory');
      expect(questions).toHaveLength(0);
    });
  });

  describe('getQuestionsByDifficulty', () => {
    it('should return only questions of specified difficulty', () => {
      const easyQuestions = getQuestionsByDifficulty('easy');
      
      expect(easyQuestions.length).toBeGreaterThan(0);
      easyQuestions.forEach(question => {
        expect(question.difficulty).toBe('easy');
      });
    });

    it('should work for all difficulty levels', () => {
      const difficulties: ('easy' | 'medium' | 'hard')[] = ['easy', 'medium', 'hard'];
      
      difficulties.forEach(difficulty => {
        const questions = getQuestionsByDifficulty(difficulty);
        expect(questions.length).toBeGreaterThan(0);
        questions.forEach(question => {
          expect(question.difficulty).toBe(difficulty);
        });
      });
    });
  });

  describe('getAvailableCategories', () => {
    it('should return all unique categories', () => {
      const categories = getAvailableCategories();
      
      expect(categories.length).toBeGreaterThan(0);
      expect(categories).toContain('Science');
      expect(categories).toContain('History');
      expect(categories).toContain('Geography');
      expect(categories).toContain('Sports');
    });

    it('should return categories in sorted order', () => {
      const categories = getAvailableCategories();
      const sortedCategories = [...categories].sort();
      
      expect(categories).toEqual(sortedCategories);
    });

    it('should not contain duplicates', () => {
      const categories = getAvailableCategories();
      const uniqueCategories = new Set(categories);
      
      expect(categories.length).toBe(uniqueCategories.size);
    });
  });

  describe('getQuestionStats', () => {
    it('should return correct total count', () => {
      const stats = getQuestionStats();
      
      expect(stats.total).toBe(QUESTION_POOL.length);
      expect(stats.total).toBeGreaterThanOrEqual(100); // Should have 100+ questions
    });

    it('should have category breakdown that sums to total', () => {
      const stats = getQuestionStats();
      
      const categorySum = Object.values(stats.byCategory).reduce((sum, count) => sum + count, 0);
      expect(categorySum).toBe(stats.total);
    });

    it('should have difficulty breakdown that sums to total', () => {
      const stats = getQuestionStats();
      
      const difficultySum = Object.values(stats.byDifficulty).reduce((sum, count) => sum + count, 0);
      expect(difficultySum).toBe(stats.total);
    });

    it('should include all expected categories', () => {
      const stats = getQuestionStats();
      
      expect(stats.categories).toContain('Science');
      expect(stats.categories).toContain('History');
      expect(stats.categories).toContain('Geography');
      expect(stats.categories).toContain('Sports');
    });

    it('should have balanced distribution across difficulties', () => {
      const stats = getQuestionStats();
      
      // Each difficulty should have at least some questions
      expect(stats.byDifficulty.easy).toBeGreaterThan(0);
      expect(stats.byDifficulty.medium).toBeGreaterThan(0);
      expect(stats.byDifficulty.hard).toBeGreaterThan(0);
    });

    it('should have balanced distribution across categories', () => {
      const stats = getQuestionStats();
      
      // Each category should have at least 20 questions (as per our design)
      Object.values(stats.byCategory).forEach(count => {
        expect(count).toBeGreaterThanOrEqual(20);
      });
    });
  });

  describe('Question Pool Validation', () => {
    it('should have all questions properly formatted', () => {
      QUESTION_POOL.forEach((question, index) => {
        expect(validateQuestion(question), `Question at index ${index} (${question.id}) is invalid`).toBe(true);
      });
    });

    it('should have unique question IDs', () => {
      const questionIds = QUESTION_POOL.map(q => q.id);
      const uniqueIds = new Set(questionIds);
      
      expect(uniqueIds.size).toBe(QUESTION_POOL.length);
    });

    it('should have questions distributed across multiple categories', () => {
      const categories = getAvailableCategories();
      expect(categories.length).toBeGreaterThanOrEqual(4); // At least 4 categories
    });

    it('should have questions distributed across all difficulty levels', () => {
      const stats = getQuestionStats();
      
      expect(stats.byDifficulty.easy).toBeGreaterThan(0);
      expect(stats.byDifficulty.medium).toBeGreaterThan(0);
      expect(stats.byDifficulty.hard).toBeGreaterThan(0);
    });
  });
});