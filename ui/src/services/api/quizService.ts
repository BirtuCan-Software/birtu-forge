import { apiClient } from "./client";
import { Quiz, QuizSubmission } from "../../types";

export const quizService = {
  // 1. Fetch All Quizzes
  async getQuizzes(params: { presentationId?: string; category?: string } = {}): Promise<Quiz[]> {
    const response = await apiClient.get<Quiz[]>("/quizzes", { params });
    return response.data;
  },

  // 2. Fetch Quiz Details by ID
  async getQuizById(id: string): Promise<Quiz> {
    const response = await apiClient.get<Quiz>(`/quizzes/${id}`);
    return response.data;
  },

  // 3. Create Draft Quiz
  async createQuiz(data: Partial<Quiz>): Promise<Quiz> {
    const response = await apiClient.post<Quiz>("/quizzes", data);
    return response.data;
  },

  // 4. Update Quiz & Question Bank
  async updateQuiz(id: string, quizData: Partial<Quiz>): Promise<Quiz> {
    const response = await apiClient.put<Quiz>(`/quizzes/${id}`, quizData);
    return response.data;
  },

  // 5. Publish Quiz
  async publishQuiz(id: string): Promise<Quiz> {
    const response = await apiClient.post<Quiz>(`/quizzes/${id}/publish`);
    return response.data;
  },

  // 6. Delete Quiz
  async deleteQuiz(id: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/quizzes/${id}`);
    return response.data;
  },

  // 7. Submit Quiz Assessment Answers & Auto-Evaluate
  async submitQuiz(quizId: string, answers: Record<string, string>): Promise<QuizSubmission> {
    const response = await apiClient.post<QuizSubmission>(`/quizzes/${quizId}/submit`, {
      answers,
    });
    return response.data;
  },
};
