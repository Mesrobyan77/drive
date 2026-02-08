import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- Interfaces ---
export interface Question {
  id: number;
  question: string;
  image: string | null;
  description: {
    desc_name: string;
    desc_text: string;
  };
  variants: { value: string }[];
  answer: number;
  quiz_id: string | number;
  wrongs: string | number;
  trues: string | number;
}

export interface QuizScore {
  quizId: string;
  score: number;
  total: number;
  percentage: number;
  date: string;
}

interface QuizState {
  questions: Question[];
  currentIndex: number;
  answers: (number | null)[];
  correctCount: number;
  wrongCount: number;
  completed: boolean;
  scores: QuizScore[];

  startQuiz: (questions: Question[], quizId: string) => void;
  answerQuestion: (answerIndex: number) => void;
  nextQuestion: () => void;
  resetQuiz: () => void;
  saveScore: (score: QuizScore) => void;
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      questions: [],
      currentIndex: 0,
      answers: [],
      correctCount: 0,
      wrongCount: 0,
      completed: false,
      scores: [],

      startQuiz: (questions, quizId) => {
        set({
          questions,
          currentIndex: 0,
          answers: new Array(questions.length).fill(null),
          correctCount: 0,
          wrongCount: 0,
          completed: false,
        });
      },

      answerQuestion: (answerIndex) => {
        const { questions, currentIndex, correctCount, wrongCount, answers } = get();
        const currentQuestion = questions[currentIndex];
        if (!currentQuestion) return;

        const isCorrect = answerIndex === currentQuestion.answer;
        const newAnswers = [...answers];
        newAnswers[currentIndex] = answerIndex;

        set({
          answers: newAnswers,
          correctCount: correctCount + (isCorrect ? 1 : 0),
          wrongCount: wrongCount + (isCorrect ? 0 : 1),
        });
      },

      nextQuestion: () => {
        const { currentIndex, questions } = get();
        if (currentIndex + 1 >= questions.length) {
          set({ completed: true });
        } else {
          set({ currentIndex: currentIndex + 1 });
        }
      },

      resetQuiz: () => {
        set({
          questions: [],
          currentIndex: 0,
          answers: [],
          correctCount: 0,
          wrongCount: 0,
          completed: false,
        });
      },

      saveScore: (score) => {
        const { scores } = get();
        const filtered = scores.filter((s) => s.quizId !== score.quizId);
        const existing = scores.find((s) => s.quizId === score.quizId);

        if (!existing || score.percentage > existing.percentage) {
          set({ scores: [...filtered, score] });
        }
      },
    }),
    {
      name: 'quiz-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ scores: state.scores }), // Պահպանում ենք միայն սքորերը
    }
  )
);