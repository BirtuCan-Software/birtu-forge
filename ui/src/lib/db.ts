import { Proposal, Presentation, Quiz, QuizSubmission, PeerFeedback, CompetencyRecord, AuditLog, NotificationItem, UserSummary } from "../types";
import { ensure16Categories } from "../utils/format";

// Database helper functions for optional local persistence.
export const db = {
  getProposals: (): Proposal[] => [],
  saveProposals: (data: Proposal[]) => {
    localStorage.setItem("birtucan_proposals", JSON.stringify(data));
  },

  getPresentations: (): Presentation[] => [],
  savePresentations: (data: Presentation[]) => {
    localStorage.setItem("birtucan_presentations", JSON.stringify(data));
  },

  getQuizzes: (): Quiz[] => [],
  saveQuizzes: (data: Quiz[]) => {
    localStorage.setItem("birtucan_quizzes", JSON.stringify(data));
  },

  getQuizSubmissions: (): QuizSubmission[] => [],
  saveQuizSubmissions: (data: QuizSubmission[]) => {
    localStorage.setItem("birtucan_quiz_submissions", JSON.stringify(data));
  },

  getPeerFeedbacks: (): PeerFeedback[] => [],
  savePeerFeedbacks: (data: PeerFeedback[]) => {
    localStorage.setItem("birtucan_peer_feedbacks", JSON.stringify(data));
  },

  getCompetencyRecords: (): Record<string, CompetencyRecord> => {
    const saved = localStorage.getItem("birtucan_competency");
    let records: Record<string, CompetencyRecord> = {};
    if (saved) {
      try {
        records = JSON.parse(saved);
      } catch (e) {
        records = {};
      }
    }
    // Normalize every record so it contains all 16 categories
    const normalized: Record<string, CompetencyRecord> = {};
    Object.keys(records).forEach((uId) => {
      const rec = records[uId];
      const cats = ensure16Categories(rec?.categories);
      const overall = Number((cats.reduce((acc, c) => acc + c.score, 0) / cats.length).toFixed(1));
      normalized[uId] = {
        ...rec,
        userId: uId,
        overallScore: overall,
        categories: cats,
        updatedAt: rec?.updatedAt || new Date().toISOString(),
      };
    });
    return normalized;
  },
  saveCompetencyRecords: (data: Record<string, CompetencyRecord>) => {
    localStorage.setItem("birtucan_competency", JSON.stringify(data));
  },

  getAuditLogs: (): AuditLog[] => [],
  saveAuditLogs: (data: AuditLog[]) => {
    localStorage.setItem("birtucan_audit_logs", JSON.stringify(data));
  },

  getNotifications: (): NotificationItem[] => [],
  saveNotifications: (data: NotificationItem[]) => {
    localStorage.setItem("birtucan_notifications", JSON.stringify(data));
  },

  getUsers: (): UserSummary[] => [],
  saveUsers: (data: UserSummary[]) => {
    localStorage.setItem("birtucan_users", JSON.stringify(data));
  },
};
