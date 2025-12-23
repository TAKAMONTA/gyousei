import questionsData from "./questions-data.json";
import type { Question, QuestionCategory, QuestionDifficulty } from "@shared/question-types";

// Export types for convenience
export type { Question, QuestionCategory, QuestionDifficulty };

// Map the JSON data to match the interface
export const sampleQuestions: Question[] = questionsData.map((q: any) => ({
  id: q.id,
  category: q.category as QuestionCategory,
  difficulty: q.difficulty as QuestionDifficulty,
  year: q.year || 2024,
  questionText: q.question,
  options: q.options,
  correctOptionIndex: q.correctAnswer,
  explanation: q.explanation,
  tags: q.tags || []
}));

// Helper functions for filtering questions
export function getQuestionsByCategory(category: QuestionCategory): Question[] {
  return sampleQuestions.filter(q => q.category === category);
}

export function getQuestionsByDifficulty(difficulty: QuestionDifficulty): Question[] {
  return sampleQuestions.filter(q => q.difficulty === difficulty);
}

export function getQuestionsByCategoryAndDifficulty(
  category: QuestionCategory,
  difficulty: QuestionDifficulty
): Question[] {
  return sampleQuestions.filter(
    q => q.category === category && q.difficulty === difficulty
  );
}

export function getRandomQuestions(count: number): Question[] {
  const shuffled = [...sampleQuestions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// Statistics
export function getQuestionStats() {
  const byCategory: Record<QuestionCategory, number> = {
    "憲法": 0,
    "行政法": 0,
    "民法": 0,
    "商法": 0,
    "一般知識": 0
  };
  
  const byDifficulty: Record<QuestionDifficulty, number> = {
    "基礎": 0,
    "標準": 0,
    "応用": 0
  };

  sampleQuestions.forEach(q => {
    byCategory[q.category]++;
    byDifficulty[q.difficulty]++;
  });

  return {
    total: sampleQuestions.length,
    byCategory,
    byDifficulty
  };
}
