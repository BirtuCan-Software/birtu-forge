import { delay, PaginatedResponse } from "./client";
import { db } from "../../lib/db";
import { Quiz, QuizSubmission, QuizQuestion } from "../../types";

export const quizService = {
  async getQuizzes(): Promise<Quiz[]> {
    await delay();
    return db.getQuizzes();
  },

  async getQuizById(id: string): Promise<Quiz | null> {
    await delay();
    const list = db.getQuizzes();
    return list.find((q) => q.id === id) || null;
  },

  async getQuizSubmissions(): Promise<QuizSubmission[]> {
    await delay();
    return db.getQuizSubmissions();
  },

  async createQuiz(data: Partial<Quiz>): Promise<Quiz> {
    await delay();
    const list = db.getQuizzes();
    const newId = `QUIZ-${new Date().getFullYear()}-${String(list.length + 10).padStart(4, "0")}`;
    const newQuiz: Quiz = {
      id: newId,
      presentationId: data.presentationId || "",
      title: data.title || "Untitled Knowledge Evaluation",
      instructions: data.instructions || "Complete all questions to earn competency points.",
      category: data.category || "Engineering",
      status: "published",
      passingScorePercent: data.passingScorePercent || 80,
      highScoreThresholdPercent: data.highScoreThresholdPercent || 95,
      opensAt: data.opensAt || new Date().toISOString(),
      closesAt: data.closesAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      timeLimitMinutes: data.timeLimitMinutes || 15,
      maxAttempts: data.maxAttempts || 2,
      competencyBoostEnabled: true,
      questions: data.questions || [],
    };

    const updated = [newQuiz, ...list];
    db.saveQuizzes(updated);
    return newQuiz;
  },

  async submitQuiz(quizId: string, answers: Record<string, string>, userId: string, userName: string): Promise<QuizSubmission> {
    await delay();
    const quizzes = db.getQuizzes();
    const targetQuiz = quizzes.find((q) => q.id === quizId);
    if (!targetQuiz) throw new Error("Quiz not found");

    let totalPoints = 0;
    let earnedPoints = 0;

    targetQuiz.questions.forEach((q) => {
      totalPoints += q.points || 10;
      const userAns = (answers[q.id] || "").trim().toLowerCase();
      const correctAns = (q.correctAnswer || "").trim().toLowerCase();
      if (userAns === correctAns) {
        earnedPoints += q.points || 10;
      }
    });

    const scorePercent = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 100;
    const passed = scorePercent >= targetQuiz.passingScorePercent;
    const boost = passed ? Number((scorePercent * 0.15).toFixed(1)) : 0;

    const newSubmission: QuizSubmission = {
      id: `sub_${Date.now()}`,
      quizId,
      userId,
      userName,
      scorePercent,
      passed,
      submittedAt: new Date().toISOString(),
      answers,
      competencyBoostEarned: boost,
    };

    const submissions = db.getQuizSubmissions();
    db.saveQuizSubmissions([newSubmission, ...submissions]);
    return newSubmission;
  },
};
