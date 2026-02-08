import axios from "axios";
import {
  QuizListResponse,
  QuizDetail,
  TagListResponse,
  TagQuestionsResponse,
} from "../types";

const API_BASE_URL = "https://api.avtodas.am/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const api = {
  // Get all quizzes
  getQuizzes: async (): Promise<QuizListResponse> => {
    const response = await apiClient.get("/quizes");
    return response.data;
  },

  // Get single quiz with questions
  getQuiz: async (id: number): Promise<QuizDetail> => {
    const response = await apiClient.get(`/quizes/${id}`);
    return response.data;
  },

  // Get all tags/categories
  getTags: async (): Promise<TagListResponse> => {
    const response = await apiClient.get("/tags");
    return response.data;
  },

  // Get questions by tag
  getTagQuestions: async (id: number): Promise<TagQuestionsResponse> => {
    const response = await apiClient.get(`/tags/${id}`);
    return response.data;
  },
};
