import questionsData from "./questions.json";

export interface Question {
  id: number;
  category: string;
  year?: number;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

// Map the JSON data to match the interface
export const sampleQuestions: Question[] = questionsData.map((q: any) => ({
  id: q.id,
  category: q.category,
  year: 2024, // Default year for generated questions
  questionText: q.question,
  options: q.options,
  correctOptionIndex: q.correctAnswer,
  explanation: q.explanation
}));
