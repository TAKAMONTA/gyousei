export type QuestionCategory = "憲法" | "行政法" | "民法" | "商法" | "一般知識";
export type QuestionDifficulty = "基礎" | "標準" | "応用";

export interface Question {
  id: number;
  category: QuestionCategory;
  difficulty: QuestionDifficulty;
  year?: number;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  tags?: string[]; // e.g., ["人権", "表現の自由"], ["行政行為", "取消訴訟"]
}

export interface QuestionSet {
  category: QuestionCategory;
  difficulty: QuestionDifficulty;
  count: number;
}

export const CATEGORIES: QuestionCategory[] = ["憲法", "行政法", "民法", "商法", "一般知識"];
export const DIFFICULTIES: QuestionDifficulty[] = ["基礎", "標準", "応用"];
