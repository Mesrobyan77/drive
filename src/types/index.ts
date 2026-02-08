// API Response Types
export interface Quiz {
  id: number;
  number: string;
  created_at: string;
  updated_at: string;
}

export interface QuizListResponse {
  data: Quiz[];
}

export interface Variant {
  value: string;
}

export interface Description {
  desc_name: string;
  desc_text: string;
}

export interface Question {
  id: number;
  question: string;
  image: string | null;
  description: Description;
  variants: Variant[];
  answer: number; // 0-based correct index
  number: string;
  quiz_id: number | string; // API sends string "2"
  wrongs: string | number;   // API sends string "3097"
  trues: string | number;    // API sends string "160486"
}

export interface QuizDetail {
  id: number;
  number: string;
  questions: Question[];
}

export interface Tag {
  id: number;
  name: string;
  questions_count: string;
  created_at: string;
  updated_at: string;
}

export interface TagListResponse {
  data: Tag[];
}

export interface TagQuestionsResponse {
  data: Question[];
}

// App State Types
export interface QuizProgress {
  currentIndex: number;
  answers: (number | null)[];
  correctCount: number;
  wrongCount: number;
  completed: boolean;
}

export interface QuizScore {
  quizId: string;
  score: number;
  total: number;
  percentage: number;
  date: string;
}
