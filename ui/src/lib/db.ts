import { Proposal, Presentation, Quiz, QuizSubmission, PeerFeedback, CompetencyRecord, AuditLog, NotificationItem, UserSummary } from "../types";
import { ensure16Categories } from "../utils/format";
import {
  MOCK_USERS,
  DEFAULT_CURRENT_USER,
  MOCK_PROPOSALS,
  MOCK_PRESENTATIONS,
  MOCK_QUIZZES,
  MOCK_SUBMISSIONS,
  MOCK_FEEDBACKS,
  MOCK_COMPETENCY_RECORDS,
  MOCK_AUDIT_LOGS,
  MOCK_NOTIFICATIONS,
} from "../data/mock";

export const SAMPLE_USERS = MOCK_USERS;
export { DEFAULT_CURRENT_USER };

// Database helper functions with localStorage persistence & mock fallbacks
export const db = {
  getProposals: (): Proposal[] => {
    const saved = localStorage.getItem("birtucan_proposals");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback on corrupt JSON
      }
    }
    localStorage.setItem("birtucan_proposals", JSON.stringify(MOCK_PROPOSALS));
    return MOCK_PROPOSALS;
  },
  saveProposals: (data: Proposal[]) => {
    localStorage.setItem("birtucan_proposals", JSON.stringify(data));
  },

  getPresentations: (): Presentation[] => {
    const saved = localStorage.getItem("birtucan_presentations");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    localStorage.setItem("birtucan_presentations", JSON.stringify(MOCK_PRESENTATIONS));
    return MOCK_PRESENTATIONS;
  },
  savePresentations: (data: Presentation[]) => {
    localStorage.setItem("birtucan_presentations", JSON.stringify(data));
  },

  getQuizzes: (): Quiz[] => {
    const saved = localStorage.getItem("birtucan_quizzes");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    localStorage.setItem("birtucan_quizzes", JSON.stringify(MOCK_QUIZZES));
    return MOCK_QUIZZES;
  },
  saveQuizzes: (data: Quiz[]) => {
    localStorage.setItem("birtucan_quizzes", JSON.stringify(data));
  },

  getQuizSubmissions: (): QuizSubmission[] => {
    const saved = localStorage.getItem("birtucan_quiz_submissions");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    localStorage.setItem("birtucan_quiz_submissions", JSON.stringify(MOCK_SUBMISSIONS));
    return MOCK_SUBMISSIONS;
  },
  saveQuizSubmissions: (data: QuizSubmission[]) => {
    localStorage.setItem("birtucan_quiz_submissions", JSON.stringify(data));
  },

  getPeerFeedbacks: (): PeerFeedback[] => {
    const saved = localStorage.getItem("birtucan_peer_feedbacks");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    localStorage.setItem("birtucan_peer_feedbacks", JSON.stringify(MOCK_FEEDBACKS));
    return MOCK_FEEDBACKS;
  },
  savePeerFeedbacks: (data: PeerFeedback[]) => {
    localStorage.setItem("birtucan_peer_feedbacks", JSON.stringify(data));
  },

  getCompetencyRecords: (): Record<string, CompetencyRecord> => {
    const saved = localStorage.getItem("birtucan_competency");
    let records: Record<string, CompetencyRecord> = MOCK_COMPETENCY_RECORDS;
    if (saved) {
      try {
        records = JSON.parse(saved);
      } catch (e) {
        records = MOCK_COMPETENCY_RECORDS;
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

  getAuditLogs: (): AuditLog[] => {
    const saved = localStorage.getItem("birtucan_audit_logs");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    localStorage.setItem("birtucan_audit_logs", JSON.stringify(MOCK_AUDIT_LOGS));
    return MOCK_AUDIT_LOGS;
  },
  saveAuditLogs: (data: AuditLog[]) => {
    localStorage.setItem("birtucan_audit_logs", JSON.stringify(data));
  },

  getNotifications: (): NotificationItem[] => {
    const saved = localStorage.getItem("birtucan_notifications");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    localStorage.setItem("birtucan_notifications", JSON.stringify(MOCK_NOTIFICATIONS));
    return MOCK_NOTIFICATIONS;
  },
  saveNotifications: (data: NotificationItem[]) => {
    localStorage.setItem("birtucan_notifications", JSON.stringify(data));
  },

  getUsers: (): UserSummary[] => {
    const saved = localStorage.getItem("birtucan_users");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    localStorage.setItem("birtucan_users", JSON.stringify(MOCK_USERS));
    return MOCK_USERS;
  },
  saveUsers: (data: UserSummary[]) => {
    localStorage.setItem("birtucan_users", JSON.stringify(data));
  },
};
