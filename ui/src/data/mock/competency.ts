import { CompetencyRecord } from "../../types";

export const MOCK_COMPETENCY_RECORDS: Record<string, CompetencyRecord> = {
  usr_001: {
    userId: "usr_001",
    overallScore: 82.5,
    updatedAt: "2026-07-24T00:00:00Z",
    categories: [
      { category: "Systems Architecture", score: 78.4, level: "Advanced", trend: 4.2, researchContribution: 45.0, quizContribution: 33.4, evidenceCount: 6 },
      { category: "AI & Machine Learning", score: 62.0, level: "Proficient", trend: 8.5, researchContribution: 35.0, quizContribution: 27.0, evidenceCount: 4 },
      { category: "Programming", score: 88.0, level: "Expert", trend: 2.1, researchContribution: 50.0, quizContribution: 38.0, evidenceCount: 8 },
      { category: "Engineering", score: 85.0, level: "Expert", trend: 1.5, researchContribution: 48.0, quizContribution: 37.0, evidenceCount: 7 },
      { category: "Frameworks", score: 79.5, level: "Advanced", trend: 3.0, researchContribution: 42.0, quizContribution: 37.5, evidenceCount: 5 },
      { category: "DevOps", score: 74.0, level: "Proficient", trend: 0.5, researchContribution: 40.0, quizContribution: 34.0, evidenceCount: 4 },
      { category: "Research Papers", score: 91.0, level: "Expert", trend: 5.0, researchContribution: 55.0, quizContribution: 36.0, evidenceCount: 9 },
      { category: "Testing & Security", score: 81.2, level: "Advanced", trend: 2.8, researchContribution: 46.0, quizContribution: 35.2, evidenceCount: 6 },
      { category: "Cloud Infrastructure", score: 83.0, level: "Advanced", trend: 3.5, researchContribution: 47.0, quizContribution: 36.0, evidenceCount: 5 },
      { category: "Data Engineering & Analytics", score: 76.8, level: "Proficient", trend: 4.1, researchContribution: 41.0, quizContribution: 35.8, evidenceCount: 4 },
      { category: "Cybersecurity & Governance", score: 84.5, level: "Advanced", trend: 2.0, researchContribution: 48.0, quizContribution: 36.5, evidenceCount: 6 },
      { category: "Mobile & Edge Computing", score: 71.2, level: "Proficient", trend: 1.8, researchContribution: 38.0, quizContribution: 33.2, evidenceCount: 3 },
      { category: "Quantum & Novel Computing", score: 65.0, level: "Emerging", trend: 6.2, researchContribution: 35.0, quizContribution: 30.0, evidenceCount: 2 },
      { category: "Frontend & UI/UX", score: 89.2, level: "Expert", trend: 3.1, researchContribution: 51.0, quizContribution: 38.2, evidenceCount: 7 },
      { category: "Database & Storage Systems", score: 82.0, level: "Advanced", trend: 2.5, researchContribution: 45.0, quizContribution: 37.0, evidenceCount: 5 },
      { category: "Distributed Systems & Networking", score: 87.5, level: "Expert", trend: 4.0, researchContribution: 49.5, quizContribution: 38.0, evidenceCount: 8 },
    ],
  },
};
