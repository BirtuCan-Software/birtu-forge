import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { db } from "../lib/db";
import {
  UserSummary,
  UserRole,
  Proposal,
  DeletionRequest,
  Deliverable,
  Presentation,
  Quiz,
  QuizQuestion,
  QuizSubmission,
  PeerFeedback,
  CompetencyRecord,
  AuditLog,
  NotificationItem,
  TechnicalCategory,
  ProposalStatus,
  DeliverableType,
  DeliverableStatus,
  MasteryLevel,
  PersonalizationSettings,
} from "../types";
import { SAMPLE_USERS, DEFAULT_CURRENT_USER, TECHNICAL_CATEGORIES } from "../constants";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "warning" | "info";
  message: string;
}

interface AppStoreContextType {
  currentUser: UserSummary | null;
  updateCurrentUser: (updates: Partial<UserSummary>) => void;
  personalization: PersonalizationSettings;
  updatePersonalization: (updates: Partial<PersonalizationSettings>) => void;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  activeRoute: string;
  setActiveRoute: (route: string) => void;
  routeParams: Record<string, string>;
  navigate: (route: string, params?: Record<string, string>) => void;
  
  // Data State
  proposals: Proposal[];
  presentations: Presentation[];
  quizzes: Quiz[];
  quizSubmissions: QuizSubmission[];
  peerFeedbacks: PeerFeedback[];
  competencyRecords: Record<string, CompetencyRecord>;
  auditLogs: AuditLog[];
  notifications: NotificationItem[];
  toasts: ToastMessage[];
  users: UserSummary[];
  bookmarkedIds: string[];

  // Actions
  addToast: (type: ToastMessage["type"], message: string) => void;
  removeToast: (id: string) => void;
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  deleteAllNotifications: () => void;

  // User Actions
  createUser: (userData: Omit<UserSummary, "id">) => void;
  updateUser: (id: string, updates: Partial<UserSummary>) => void;
  deleteUser: (id: string) => void;

  // Proposal Actions
  createProposal: (proposalData: Partial<Proposal>) => Proposal;
  updateProposal: (id: string, updates: Partial<Proposal>) => void;
  submitProposal: (id: string) => void;
  reviewProposal: (
    id: string,
    decision: "approved" | "changes_requested" | "rejected",
    feedback: string
  ) => void;
  startResearch: (id: string) => void;

  // Deliverable Actions
  addDeliverable: (proposalId: string, deliverableData: Partial<Deliverable>) => void;
  submitDeliverableArtifact: (
    deliverableId: string,
    artifactUrl: string,
    notes: string
  ) => void;
  requestExtension: (
    proposalId: string,
    requestedDate: string,
    reason: string
  ) => void;
  adminResetExtension: (proposalId: string, newDeadline: string, note: string) => void;

  // Deletion Request Actions
  requestDeleteProposal: (proposalId: string, reason: string) => void;
  approveDeleteProposal: (proposalId: string, reviewNotes?: string) => void;
  rejectDeleteProposal: (proposalId: string, reviewNotes?: string) => void;

  // Item management actions
  updateDeliverable: (proposalId: string, deliverableId: string, data: Partial<Deliverable>) => void;
  deleteDeliverable: (proposalId: string, deliverableId: string) => void;
  updateQuizQuestion: (quizId: string, questionId: string, data: Partial<QuizQuestion>) => void;
  deleteQuizQuestion: (quizId: string, questionId: string) => void;
  updatePeerFeedback: (feedbackId: string, data: Partial<PeerFeedback>) => void;
  deletePeerFeedback: (feedbackId: string) => void;

  // Presentation Actions
  schedulePresentation: (presentationData: Partial<Presentation>) => Presentation;
  updateAgenda: (presentationId: string, agendaItems: Presentation["agenda"]) => void;
  setPresentationLive: (presentationId: string) => void;
  endPresentation: (presentationId: string, recordingUrl?: string) => void;

  // Quiz Actions
  createQuiz: (quizData: Partial<Quiz>) => Quiz;
  publishQuiz: (quizId: string) => void;
  deleteQuiz: (quizId: string) => void;
  updateQuiz: (quizId: string, quizData: Partial<Quiz>) => void;
  addQuizQuestion: (quizId: string, question: QuizQuestion) => void;
  submitQuiz: (quizId: string, answers: Record<string, string>) => QuizSubmission;

  // Peer Feedback Actions
  submitPeerFeedback: (feedbackData: Omit<PeerFeedback, "id" | "createdAt">) => void;

  // Global Search & Palette
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  isNotificationDrawerOpen: boolean;
  setNotificationDrawerOpen: (open: boolean) => void;
  isCreateQuizOpen: boolean;
  setCreateQuizOpen: (open: boolean) => void;
  
  // Proposal Tour State
  isProposalTourOpen: boolean;
  setProposalTourOpen: (open: boolean) => void;
  proposalTourStep: number;
  setProposalTourStep: (step: number) => void;
  startProposalTour: () => void;
  hasSeenProposalTour: boolean;
  setHasSeenProposalTour: (seen: boolean) => void;
  shouldPulseNewProposalButton: boolean;
  triggerPulseNewProposalButton: () => void;

  isAuthenticated: boolean;
  logout: () => void;
}

// Initial seed data extracted to /src/data/mock

const AppStoreContext = createContext<AppStoreContextType | null>(null);

export const AppStoreProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();

  const [currentUser, setCurrentUser] = useState<UserSummary | null>(() => {
    const saved = localStorage.getItem("birtucan_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return null;
  });

  const [personalization, setPersonalization] = useState<PersonalizationSettings>(() => {
    const saved = localStorage.getItem("birtucan_personalization");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return {
      theme: "dark",
      themeColor: "tangelo",
      fontStyle: "sans",
      timeFormat: "12h",
    };
  });

  const updateCurrentUser = useCallback((updates: Partial<UserSummary>) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : (updates as UserSummary)));
  }, []);

  const updatePersonalization = useCallback((updates: Partial<PersonalizationSettings>) => {
    setPersonalization((prev) => ({ ...prev, ...updates }));
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("birtucan_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("birtucan_user");
    }
  }, [currentUser]);

  useEffect(() => {
    // 1. Theme Color Presets
    const colors: Record<string, Record<string, string>> = {
      tangelo: {
        "tangelo-300": "#FFA766",
        "tangelo-500": "#FF6B1A",
        "tangelo-600": "#E85A0C",
        "tangelo-700": "#C24707",
      },
      emerald: {
        "tangelo-300": "#6EE7B7",
        "tangelo-500": "#10B981",
        "tangelo-600": "#059669",
        "tangelo-700": "#047857",
      },
      blue: {
        "tangelo-300": "#93C5FD",
        "tangelo-500": "#3B82F6",
        "tangelo-600": "#2563EB",
        "tangelo-700": "#1D4ED8",
      },
      purple: {
        "tangelo-300": "#C4B5FD",
        "tangelo-500": "#8B5CF6",
        "tangelo-600": "#7C3AED",
        "tangelo-700": "#6D28D9",
      },
      crimson: {
        "tangelo-300": "#FCA5A5",
        "tangelo-500": "#EF4444",
        "tangelo-600": "#DC2626",
        "tangelo-700": "#B91C1C",
      },
    };

    const root = document.documentElement;
    const selectedColor = colors[personalization.themeColor] || colors.tangelo;

    Object.entries(selectedColor).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });

    // 2. Light/Dark Theme
    if (personalization.theme === "light") {
      root.setAttribute("data-theme", "light");
    } else {
      root.removeAttribute("data-theme");
    }

    // 3. Font Style Presets
    const fonts = {
      sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      serif: "'Georgia', 'Playfair Display', serif",
      mono: "'JetBrains Mono', 'SF Mono', Consolas, monospace",
    };
    root.style.setProperty("--font-sans", fonts[personalization.fontStyle] || fonts.sans);

    // Save to localStorage
    localStorage.setItem("birtucan_personalization", JSON.stringify(personalization));
  }, [personalization]);

  const normalizeRoutePath = useCallback((rawPath: string): string => {
    if (!rawPath) return "/dashboard";
    let path = rawPath.trim();
    if (path.startsWith("#")) path = path.substring(1).trim();
    if (!path) return "/dashboard";
    if (!path.startsWith("/")) path = "/" + path;
    if (path.length > 1 && path.endsWith("/")) {
      path = path.slice(0, -1);
    }
    return path;
  }, []);

  const [activeRole, setActiveRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem("birtucan_user");
    if (saved) {
      try {
        const u = JSON.parse(saved);
        return u.role;
      } catch (e) {}
    }
    return "researcher";
  });
  const [activeRoute, setActiveRoute] = useState<string>(() => {
    const hash = window.location.hash;
    return normalizeRoutePath(hash);
  });
  const [routeParams, setRouteParams] = useState<Record<string, string>>({});

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      const cleanRoute = normalizeRoutePath(hash);
      if (cleanRoute !== activeRoute) {
        setActiveRoute(cleanRoute);
      }
    };

    window.addEventListener("hashchange", handleHashChange);

    const hash = window.location.hash;
    const cleanRoute = normalizeRoutePath(hash);
    if (window.location.hash !== "#" + cleanRoute) {
      window.location.hash = cleanRoute;
    }

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [activeRoute, normalizeRoutePath]);

  const [proposals, setProposals] = useState<Proposal[]>(() => db.getProposals());
  const [presentations, setPresentations] = useState<Presentation[]>(() => db.getPresentations());
  const [quizzes, setQuizzes] = useState<Quiz[]>(() => db.getQuizzes());
  const [quizSubmissions, setQuizSubmissions] = useState<QuizSubmission[]>(() => db.getQuizSubmissions());
  const [peerFeedbacks, setPeerFeedbacks] = useState<PeerFeedback[]>(() => db.getPeerFeedbacks());
  const [competencyRecords, setCompetencyRecords] = useState<Record<string, CompetencyRecord>>(() => db.getCompetencyRecords());
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => db.getAuditLogs());
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => db.getNotifications());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [users, setUsers] = useState<UserSummary[]>(() => db.getUsers());
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("birtucan_bookmarks");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return ["del_1_1", "del_2_1"];
  });

  useEffect(() => {
    db.saveUsers(users);
    queryClient.invalidateQueries();
  }, [users, queryClient]);

  useEffect(() => {
    db.saveProposals(proposals);
    queryClient.invalidateQueries();
  }, [proposals, queryClient]);

  useEffect(() => {
    db.savePresentations(presentations);
    queryClient.invalidateQueries();
  }, [presentations, queryClient]);

  useEffect(() => {
    db.saveQuizzes(quizzes);
    queryClient.invalidateQueries();
  }, [quizzes, queryClient]);

  useEffect(() => {
    db.saveQuizSubmissions(quizSubmissions);
    queryClient.invalidateQueries();
  }, [quizSubmissions, queryClient]);

  useEffect(() => {
    db.savePeerFeedbacks(peerFeedbacks);
    queryClient.invalidateQueries();
  }, [peerFeedbacks, queryClient]);

  useEffect(() => {
    db.saveCompetencyRecords(competencyRecords);
    queryClient.invalidateQueries();
  }, [competencyRecords, queryClient]);

  useEffect(() => {
    db.saveAuditLogs(auditLogs);
    queryClient.invalidateQueries();
  }, [auditLogs, queryClient]);

  useEffect(() => {
    db.saveNotifications(notifications);
    queryClient.invalidateQueries();
  }, [notifications, queryClient]);

  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [isNotificationDrawerOpen, setNotificationDrawerOpen] = useState(false);
  const [isCreateQuizOpen, setCreateQuizOpen] = useState(false);

  // Proposal Tour State
  const [isProposalTourOpen, setProposalTourOpen] = useState(false);
  const [proposalTourStep, setProposalTourStep] = useState(1);
  const [hasSeenProposalTour, setHasSeenProposalTourState] = useState<boolean>(() => {
    return localStorage.getItem("birtucan_seen_proposal_tour") === "true";
  });
  const [shouldPulseNewProposalButton, setShouldPulseNewProposalButton] = useState(false);

  const triggerPulseNewProposalButton = useCallback(() => {
    setShouldPulseNewProposalButton(true);
    setTimeout(() => {
      setShouldPulseNewProposalButton(false);
    }, 5000);
  }, []);

  const setHasSeenProposalTour = useCallback((seen: boolean) => {
    setHasSeenProposalTourState(seen);
    localStorage.setItem("birtucan_seen_proposal_tour", seen ? "true" : "false");
  }, []);

  const startProposalTour = useCallback(() => {
    setProposalTourStep(1);
    setProposalTourOpen(true);
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem("birtucan_user");
    setActiveRoute("/login");
  }, []);

  // Navigation
  const navigate = useCallback((route: string, params: Record<string, string> = {}) => {
    const cleanRoute = normalizeRoutePath(route);
    if (window.location.hash !== "#" + cleanRoute) {
      window.location.hash = cleanRoute;
    }
    setActiveRoute(cleanRoute);
    setRouteParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [normalizeRoutePath]);

  // Toast System
  const addToast = useCallback((type: ToastMessage["type"], message: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    let newlyBookmarked = false;
    setBookmarkedIds((prev) => {
      const isAlready = prev.includes(id);
      newlyBookmarked = !isAlready;
      const next = isAlready ? prev.filter((i) => i !== id) : [...prev, id];
      localStorage.setItem("birtucan_bookmarks", JSON.stringify(next));
      return next;
    });
    addToast("info", newlyBookmarked ? "Item added to personal library bookmarks." : "Item removed from bookmarks.");
  }, [addToast]);

  const isBookmarked = useCallback((id: string) => {
    return bookmarkedIds.includes(id);
  }, [bookmarkedIds]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const deleteAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // User Actions
  const createUser = useCallback((userData: Omit<UserSummary, "id">) => {
    const newId = `USER-${Date.now()}`;
    const newUser: UserSummary = {
      ...userData,
      id: newId,
    };
    setUsers((prev) => [...prev, newUser]);
    addToast("success", `User account for ${newUser.name} created successfully.`);

    if (currentUser) {
      const log: AuditLog = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: currentUser,
        action: "USER_CREATED" as any,
        entityType: "User",
        entityId: newId,
        entityName: newUser.name,
        summary: `Created user account ${newUser.name} (${newUser.email})`,
      };
      setAuditLogs((prev) => [log, ...prev]);
    }
  }, [currentUser, addToast]);

  const updateUser = useCallback((id: string, updates: Partial<UserSummary>) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    );
    // If updating current user, update state too
    if (currentUser && id === currentUser.id) {
      setCurrentUser((prev) => (prev ? { ...prev, ...updates } : null));
    }
    addToast("success", `User account updated successfully.`);

    if (currentUser) {
      const log: AuditLog = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: currentUser,
        action: "USER_UPDATED" as any,
        entityType: "User",
        entityId: id,
        entityName: updates.name || "User",
        summary: `Updated user account ID ${id}`,
      };
      setAuditLogs((prev) => [log, ...prev]);
    }
  }, [currentUser, addToast]);

  const deleteUser = useCallback((id: string) => {
    const targetUser = users.find((u) => u.id === id);
    if (!targetUser) return;

    if (currentUser && id === currentUser.id) {
      addToast("error", "You cannot delete your own active administrator account.");
      return;
    }

    setUsers((prev) => prev.filter((u) => u.id !== id));
    addToast("success", `User account for ${targetUser.name} deleted.`);

    if (currentUser) {
      const log: AuditLog = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: currentUser,
        action: "USER_DELETED" as any,
        entityType: "User",
        entityId: id,
        entityName: targetUser.name,
        summary: `Deleted user account ${targetUser.name} (${targetUser.email})`,
      };
      setAuditLogs((prev) => [log, ...prev]);
    }
  }, [currentUser, users, addToast]);

  // Proposal Actions
  const createProposal = useCallback((proposalData: Partial<Proposal>): Proposal => {
    const nextNum = proposals.length + 10;
    const newId = `PROP-2026-0${nextNum}`;
    const newProposal: Proposal = {
      id: newId,
      title: proposalData.title || "Untitled Research Proposal",
      owner: currentUser,
      reviewer: proposalData.reviewer,
      category: proposalData.category || "Engineering",
      difficulty: proposalData.difficulty || "intermediate",
      tags: proposalData.tags || ["Technical"],
      status: proposalData.status || "draft",
      problemStatement: proposalData.problemStatement || "",
      expectedOutcomes: proposalData.expectedOutcomes || [],
      scope: proposalData.scope || "",
      outOfScope: proposalData.outOfScope || "",
      timeEstimate: proposalData.timeEstimate || "20 hours",
      targetCompletionDate: proposalData.targetCompletionDate || "2026-09-30",
      presentationDurationMinutes: proposalData.presentationDurationMinutes || 30,
      resources: proposalData.resources || [],
      deliverables: proposalData.deliverables || [],
      extension: {
        used: 0,
        maxAllowed: 1,
        status: "none",
        originalDeadline: proposalData.targetCompletionDate || "2026-09-30",
        currentDeadline: proposalData.targetCompletionDate || "2026-09-30",
      },
      progressPercent: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setProposals((prev) => [newProposal, ...prev]);

    // Add Audit Log
    const log: AuditLog = {
      id: `audit_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: currentUser,
      action: "PROPOSAL_CREATED",
      entityType: "Proposal",
      entityId: newId,
      entityName: newProposal.title,
      summary: `Created research proposal ${newId}`,
    };
    setAuditLogs((prev) => [log, ...prev]);

    addToast("success", `Proposal ${newId} created successfully.`);
    return newProposal;
  }, [currentUser, proposals.length, addToast]);

  const updateProposal = useCallback((id: string, updates: Partial<Proposal>) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p))
    );
    addToast("info", "Proposal changes saved.");
  }, [addToast]);

  const submitProposal = useCallback((id: string) => {
    setProposals((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        return {
          ...p,
          status: "pending_review",
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      })
    );

    const log: AuditLog = {
      id: `audit_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: currentUser,
      action: "PROPOSAL_SUBMITTED",
      entityType: "Proposal",
      entityId: id,
      entityName: id,
      summary: `Proposal ${id} submitted for reviewer review.`,
    };
    setAuditLogs((prev) => [log, ...prev]);

    addToast("success", `Proposal ${id} submitted for review.`);
  }, [currentUser, addToast]);

  const reviewProposal = useCallback(
    (id: string, decision: "approved" | "changes_requested" | "rejected", feedback: string) => {
      setProposals((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;

          let newStatus: ProposalStatus = p.status;
          if (decision === "approved") newStatus = "approved";
          else if (decision === "changes_requested") newStatus = "changes_requested";
          else if (decision === "rejected") newStatus = "rejected";

          const historyItem = {
            id: `rev_${Date.now()}`,
            version: (p.reviewHistory?.length || 0) + 1,
            reviewer: currentUser,
            decision,
            feedback,
            reviewedAt: new Date().toISOString(),
          };

          return {
            ...p,
            status: newStatus,
            reviewFeedback: feedback,
            reviewHistory: [...(p.reviewHistory || []), historyItem],
            updatedAt: new Date().toISOString(),
          };
        })
      );

      const log: AuditLog = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: currentUser,
        action: `PROPOSAL_REVIEW_${decision.toUpperCase()}`,
        entityType: "Proposal",
        entityId: id,
        entityName: id,
        summary: `Reviewer decision: ${decision}. Notes: ${feedback}`,
      };
      setAuditLogs((prev) => [log, ...prev]);

      addToast(
        decision === "approved" ? "success" : decision === "changes_requested" ? "warning" : "error",
        `Proposal ${id} ${decision === "approved" ? "approved" : decision === "changes_requested" ? "returned for changes" : "rejected"}.`
      );
    },
    [currentUser, addToast]
  );

  const startResearch = useCallback((id: string) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "in_progress", updatedAt: new Date().toISOString() } : p))
    );
    addToast("success", "Research status transitioned to In Progress.");
  }, [addToast]);

  // Deliverable Actions
  const addDeliverable = useCallback(
    (proposalId: string, deliverableData: Partial<Deliverable>) => {
      const nextId = `DLV-2026-0${Math.floor(100 + Math.random() * 900)}`;
      const newDel: Deliverable = {
        id: nextId,
        proposalId,
        title: deliverableData.title || "New Deliverable",
        type: deliverableData.type || "written_document",
        requirement: deliverableData.requirement || "mandatory",
        description: deliverableData.description || "",
        dueDate: deliverableData.dueDate || new Date().toISOString().split("T")[0],
        status: "not_started",
        versions: [],
      };

      setProposals((prev) =>
        prev.map((p) => (p.id === proposalId ? { ...p, deliverables: [...(p.deliverables || []), newDel] } : p))
      );
      addToast("success", `Deliverable ${nextId} added to proposal.`);
    },
    [addToast]
  );

  const submitDeliverableArtifact = useCallback(
    (deliverableId: string, artifactUrl: string, notes: string) => {
      setProposals((prev) =>
        prev.map((p) => {
          const updatedDels = (p.deliverables || []).map((d) => {
            if (d.id !== deliverableId) return d;

            const verNum = (d.versions?.length || 0) + 1;
            const newVer = {
              version: `${verNum}.0`,
              fileUrl: artifactUrl,
              submittedAt: new Date().toISOString(),
              notes,
            };

            return {
              ...d,
              status: "submitted" as DeliverableStatus,
              currentVersion: newVer,
              versions: [...(d.versions || []), newVer],
            };
          });

          return { ...p, deliverables: updatedDels, updatedAt: new Date().toISOString() };
        })
      );
      addToast("success", "Deliverable artifact version submitted for review.");
    },
    [addToast]
  );

  const requestExtension = useCallback(
    (proposalId: string, requestedDate: string, reason: string) => {
      setProposals((prev) =>
        prev.map((p) => {
          if (p.id !== proposalId) return p;

          const used = p.extension?.used || 0;
          const maxAllowed = p.extension?.maxAllowed || 1;
          if (used >= maxAllowed) {
            return p; // Exhausted
          }

          return {
            ...p,
            extension: {
              ...p.extension,
              used: 1,
              status: "approved", // Self-service 1x extension auto-applies or pending
              currentDeadline: requestedDate,
              reason,
              requestedDate,
            },
            targetCompletionDate: requestedDate,
            updatedAt: new Date().toISOString(),
          };
        })
      );

      const log: AuditLog = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: currentUser,
        action: "EXTENSION_REQUESTED",
        entityType: "Proposal",
        entityId: proposalId,
        entityName: proposalId,
        summary: `Extension requested to ${requestedDate}. Reason: ${reason}`,
      };
      setAuditLogs((prev) => [log, ...prev]);

      addToast("warning", "Deadline extension (1/1) applied to proposal.");
    },
    [currentUser, addToast]
  );

  const adminResetExtension = useCallback(
    (proposalId: string, newDeadline: string, note: string) => {
      setProposals((prev) =>
        prev.map((p) => {
          if (p.id !== proposalId) return p;
          return {
            ...p,
            extension: {
              used: 0,
              maxAllowed: 1,
              status: "none",
              originalDeadline: p.extension.originalDeadline,
              currentDeadline: newDeadline,
              adminResetNote: note,
            },
            status: p.status === "overdue" ? "in_progress" : p.status,
            targetCompletionDate: newDeadline,
            updatedAt: new Date().toISOString(),
          };
        })
      );

      const log: AuditLog = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: currentUser,
        action: "ADMIN_EXTENSION_RESET",
        entityType: "Proposal",
        entityId: proposalId,
        entityName: proposalId,
        summary: `Admin extension reset performed. New deadline: ${newDeadline}. Audit Note: ${note}`,
      };
      setAuditLogs((prev) => [log, ...prev]);

      addToast("success", "Admin extension allowance reset recorded in audit log.");
    },
    [currentUser, addToast]
  );

  const requestDeleteProposal = useCallback(
    (proposalId: string, reason: string) => {
      let targetTitle = proposalId;
      setProposals((prev) =>
        prev.map((p) => {
          if (p.id !== proposalId) return p;
          targetTitle = p.title;
          const delReq: DeletionRequest = {
            id: `del_req_${Date.now()}`,
            requestedBy: currentUser,
            requestedAt: new Date().toISOString(),
            reason,
            status: "pending",
          };
          const actItem = {
            id: `act_${Date.now()}`,
            timestamp: new Date().toISOString(),
            actor: currentUser,
            action: "Deletion Requested",
            note: `Reason: ${reason}`,
          };
          return {
            ...p,
            deletionRequest: delReq,
            activityHistory: [...(p.activityHistory || []), actItem],
            updatedAt: new Date().toISOString(),
          };
        })
      );

      const log: AuditLog = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: currentUser,
        action: "PROPOSAL_DELETE_REQUESTED",
        entityType: "Proposal",
        entityId: proposalId,
        entityName: targetTitle,
        summary: `Deletion requested for proposal ${proposalId} by ${currentUser.name}. Reason: ${reason}`,
      };
      setAuditLogs((prev) => [log, ...prev]);

      addToast("info", `Deletion request submitted for proposal ${proposalId}. Pending admin approval.`);
    },
    [currentUser, addToast]
  );

  const approveDeleteProposal = useCallback(
    (proposalId: string, reviewNotes?: string) => {
      let targetTitle = proposalId;
      const targetProp = proposals.find((p) => p.id === proposalId);
      if (targetProp) targetTitle = targetProp.title;

      // Permanently remove proposal
      setProposals((prev) => prev.filter((p) => p.id !== proposalId));

      // Permanently remove associated presentations
      const presIdsToRemove: string[] = [];
      setPresentations((prev) => {
        const remaining = prev.filter((pres) => {
          if (pres.proposalId === proposalId) {
            presIdsToRemove.push(pres.id);
            return false;
          }
          return true;
        });
        return remaining;
      });

      // Permanently remove associated quizzes
      setQuizzes((prev) =>
        prev.filter((q) => q.presentationId !== proposalId && !presIdsToRemove.includes(q.presentationId))
      );

      // Permanently remove associated peer feedback
      setPeerFeedbacks((prev) =>
        prev.filter((f) => f.presentationId !== proposalId && !presIdsToRemove.includes(f.presentationId))
      );

      const log: AuditLog = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: currentUser,
        action: "PROPOSAL_PERMANENTLY_DELETED",
        entityType: "Proposal",
        entityId: proposalId,
        entityName: targetTitle,
        summary: `Proposal ${proposalId} ("${targetTitle}") and associated assets permanently deleted by admin ${currentUser.name}.${reviewNotes ? ` Notes: ${reviewNotes}` : ""}`,
      };
      setAuditLogs((prev) => [log, ...prev]);

      addToast("success", `Proposal ${proposalId} and associated assets permanently deleted.`);
    },
    [currentUser, proposals, addToast]
  );

  const rejectDeleteProposal = useCallback(
    (proposalId: string, reviewNotes?: string) => {
      let targetTitle = proposalId;
      setProposals((prev) =>
        prev.map((p) => {
          if (p.id !== proposalId) return p;
          targetTitle = p.title;
          if (!p.deletionRequest) return p;
          const updatedDelReq: DeletionRequest = {
            ...p.deletionRequest,
            status: "rejected",
            reviewedBy: currentUser,
            reviewedAt: new Date().toISOString(),
            reviewNotes,
          };
          const actItem = {
            id: `act_${Date.now()}`,
            timestamp: new Date().toISOString(),
            actor: currentUser,
            action: "Deletion Request Rejected",
            note: reviewNotes || "Rejected by administrator",
          };
          return {
            ...p,
            deletionRequest: updatedDelReq,
            activityHistory: [...(p.activityHistory || []), actItem],
            updatedAt: new Date().toISOString(),
          };
        })
      );

      const log: AuditLog = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: currentUser,
        action: "PROPOSAL_DELETE_REJECTED",
        entityType: "Proposal",
        entityId: proposalId,
        entityName: targetTitle,
        summary: `Deletion request for proposal ${proposalId} rejected by admin ${currentUser.name}.${reviewNotes ? ` Notes: ${reviewNotes}` : ""}`,
      };
      setAuditLogs((prev) => [log, ...prev]);

      addToast("info", `Deletion request for proposal ${proposalId} rejected.`);
    },
    [currentUser, addToast]
  );

  const updateDeliverable = useCallback(
    (proposalId: string, deliverableId: string, data: Partial<Deliverable>) => {
      setProposals((prev) =>
        prev.map((p) => {
          if (p.id !== proposalId) return p;
          const updatedDels = (p.deliverables || []).map((d) => {
            if (d.id !== deliverableId) return d;
            return {
              ...d,
              ...data,
              updatedAt: new Date().toISOString(),
            };
          });
          return {
            ...p,
            deliverables: updatedDels,
            updatedAt: new Date().toISOString(),
          };
        })
      );
      addToast("success", "Deliverable updated successfully.");
    },
    [addToast]
  );

  const deleteDeliverable = useCallback(
    (proposalId: string, deliverableId: string) => {
      setProposals((prev) =>
        prev.map((p) => {
          if (p.id !== proposalId) return p;
          const updatedDels = (p.deliverables || []).filter((d) => d.id !== deliverableId);
          return {
            ...p,
            deliverables: updatedDels,
            updatedAt: new Date().toISOString(),
          };
        })
      );
      addToast("info", "Deliverable deleted.");
    },
    [addToast]
  );

  const updateQuizQuestion = useCallback(
    (quizId: string, questionId: string, data: Partial<QuizQuestion>) => {
      setQuizzes((prev) =>
        prev.map((q) => {
          if (q.id !== quizId) return q;
          const updatedQuestions = (q.questions || []).map((question) => {
            if (question.id !== questionId) return question;
            return {
              ...question,
              ...data,
              updatedAt: new Date().toISOString(),
            };
          });
          return {
            ...q,
            questions: updatedQuestions,
          };
        })
      );
      addToast("success", "Quiz question updated successfully.");
    },
    [addToast]
  );

  const deleteQuizQuestion = useCallback(
    (quizId: string, questionId: string) => {
      setQuizzes((prev) =>
        prev.map((q) => {
          if (q.id !== quizId) return q;
          return {
            ...q,
            questions: (q.questions || []).filter((question) => question.id !== questionId),
          };
        })
      );
      addToast("info", "Quiz question deleted.");
    },
    [addToast]
  );

  const updatePeerFeedback = useCallback(
    (feedbackId: string, data: Partial<PeerFeedback>) => {
      setPeerFeedbacks((prev) =>
        prev.map((f) => {
          if (f.id !== feedbackId) return f;
          return {
            ...f,
            ...data,
            updatedAt: new Date().toISOString(),
          };
        })
      );
      addToast("success", "Peer feedback updated successfully.");
    },
    [addToast]
  );

  const deletePeerFeedback = useCallback(
    (feedbackId: string) => {
      setPeerFeedbacks((prev) => prev.filter((f) => f.id !== feedbackId));
      addToast("info", "Peer feedback deleted.");
    },
    [addToast]
  );

  // Presentation Actions
  const schedulePresentation = useCallback(
    (presentationData: Partial<Presentation>): Presentation => {
      const nextId = `PRES-2026-0${Math.floor(10 + Math.random() * 90)}`;
      const newPres: Presentation = {
        id: nextId,
        proposalId: presentationData.proposalId || "",
        title: presentationData.title || "Technical Showcase",
        presenter: currentUser,
        category: presentationData.category || "Engineering",
        status: "scheduled",
        startsAt: presentationData.startsAt || new Date().toISOString(),
        durationMinutes: presentationData.durationMinutes || 45,
        timezone: presentationData.timezone || "Europe/London",
        locationType: presentationData.locationType || "hybrid",
        location: presentationData.location || "Auditorium A",
        meetingUrl: presentationData.meetingUrl || "https://meet.google.com/birtu-pres",
        capacity: presentationData.capacity || 100,
        attendeeCount: 1,
        agenda: presentationData.agenda || [
          { id: "ag1", title: "Problem Context & Methodology", durationMinutes: 15, description: "Overview", completed: false },
          { id: "ag2", title: "Technical Architecture & Benchmarks", durationMinutes: 20, description: "Technical Deep Dive", completed: false },
          { id: "ag3", title: "Interactive Q&A", durationMinutes: 10, description: "Open Floor", completed: false },
        ],
      };

      setPresentations((prev) => [newPres, ...prev]);

      // Update proposal state
      if (presentationData.proposalId) {
        setProposals((prev) =>
          prev.map((p) =>
            p.id === presentationData.proposalId ? { ...p, status: "presentation_scheduled" } : p
          )
        );
      }

      addToast("success", `Presentation ${nextId} scheduled successfully.`);
      return newPres;
    },
    [currentUser, addToast]
  );

  const updateAgenda = useCallback((presentationId: string, agendaItems: Presentation["agenda"]) => {
    setPresentations((prev) =>
      prev.map((p) => (p.id === presentationId ? { ...p, agenda: agendaItems } : p))
    );
    addToast("info", "Presentation agenda updated.");
  }, [addToast]);

  const setPresentationLive = useCallback((presentationId: string) => {
    setPresentations((prev) =>
      prev.map((p) => (p.id === presentationId ? { ...p, status: "live" } : p))
    );
    addToast("warning", "Presentation is now LIVE!");
  }, [addToast]);

  const endPresentation = useCallback((presentationId: string, recordingUrl?: string) => {
    setPresentations((prev) =>
      prev.map((p) =>
        p.id === presentationId
          ? { ...p, status: "completed", recordingUrl: recordingUrl || p.recordingUrl }
          : p
      )
    );
    addToast("success", "Presentation marked as COMPLETED.");
  }, [addToast]);

  // Quiz Actions
  const createQuiz = useCallback(
    (quizData: Partial<Quiz>): Quiz => {
      const nextId = `QUIZ-2026-0${Math.floor(100 + Math.random() * 900)}`;
      const newQuiz: Quiz = {
        id: nextId,
        presentationId: quizData.presentationId || "",
        title: quizData.title || "Technical Quiz",
        instructions: quizData.instructions || "Answer questions to earn competency boost.",
        category: quizData.category || "Engineering",
        status: "draft",
        passingScorePercent: quizData.passingScorePercent || 80,
        highScoreThresholdPercent: quizData.highScoreThresholdPercent || 95,
        opensAt: quizData.opensAt || new Date().toISOString(),
        closesAt: quizData.closesAt || new Date(Date.now() + 7 * 86400000).toISOString(),
        timeLimitMinutes: quizData.timeLimitMinutes || 15,
        maxAttempts: quizData.maxAttempts || 2,
        competencyBoostEnabled: true,
        questions: quizData.questions || [],
      };

      setQuizzes((prev) => [newQuiz, ...prev]);
      addToast("success", `Quiz ${nextId} created in draft state.`);
      return newQuiz;
    },
    [addToast]
  );

  const publishQuiz = useCallback((quizId: string) => {
    setQuizzes((prev) =>
      prev.map((q) => (q.id === quizId ? { ...q, status: "published" } : q))
    );
    addToast("success", `Quiz ${quizId} is now published and open for attendees!`);
  }, [addToast]);

  const deleteQuiz = useCallback((quizId: string) => {
    setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
    addToast("info", `Quiz ${quizId} has been deleted.`);
  }, [addToast]);

  const updateQuiz = useCallback((quizId: string, quizData: Partial<Quiz>) => {
    setQuizzes((prev) =>
      prev.map((q) => (q.id === quizId ? { ...q, ...quizData } : q))
    );
    addToast("success", `Quiz successfully updated.`);
  }, [addToast]);

  const addQuizQuestion = useCallback(
    (quizId: string, question: QuizQuestion) => {
      setQuizzes((prev) =>
        prev.map((q) =>
          q.id === quizId ? { ...q, questions: [...q.questions, question] } : q
        )
      );
      addToast("success", "Quiz question added successfully.");
    },
    [addToast]
  );

  const submitQuiz = useCallback(
    (quizId: string, answers: Record<string, string>): QuizSubmission => {
      const targetQuiz = quizzes.find((q) => q.id === quizId);
      let totalPoints = 0;
      let earnedPoints = 0;

      if (targetQuiz) {
        targetQuiz.questions.forEach((quest) => {
          totalPoints += quest.points;
          const userAns = (answers[quest.id] || "").trim().toLowerCase();
          const correct = quest.correctAnswer.trim().toLowerCase();
          if (userAns === correct) {
            earnedPoints += quest.points;
          }
        });
      }

      const scorePercent = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 100;
      const passed = targetQuiz ? scorePercent >= targetQuiz.passingScorePercent : scorePercent >= 75;
      const boost = passed ? Math.round((scorePercent / 100) * 15 * 10) / 10 : 0;

      const submission: QuizSubmission = {
        id: `sub_${Date.now()}`,
        quizId,
        userId: currentUser.id,
        userName: currentUser.name,
        scorePercent,
        passed,
        submittedAt: new Date().toISOString(),
        answers,
        competencyBoostEarned: boost,
      };

      setQuizSubmissions((prev) => [submission, ...prev]);

      if (passed) {
        addToast("success", `Quiz passed! Score: ${scorePercent}%. Competency boost +${boost} awarded!`);
      } else {
        addToast("error", `Quiz failed. Score: ${scorePercent}%. Passing threshold is ${targetQuiz?.passingScorePercent}%.`);
      }

      return submission;
    },
    [quizzes, currentUser, addToast]
  );

  // Peer Feedback Actions
  const submitPeerFeedback = useCallback(
    (feedbackData: Omit<PeerFeedback, "id" | "createdAt">) => {
      const newFb: PeerFeedback = {
        ...feedbackData,
        id: `fb_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setPeerFeedbacks((prev) => [newFb, ...prev]);
      addToast("success", "Peer mastery feedback submitted.");
    },
    [addToast]
  );

  return (
    <AppStoreContext.Provider
      value={{
        currentUser,
        updateCurrentUser,
        personalization,
        updatePersonalization,
        activeRole,
        setActiveRole,
        activeRoute,
        setActiveRoute,
        routeParams,
        navigate,
        proposals,
        presentations,
        quizzes,
        quizSubmissions,
        peerFeedbacks,
        competencyRecords,
        auditLogs,
        notifications,
        toasts,
        users,
        bookmarkedIds,
        addToast,
        removeToast,
        toggleBookmark,
        isBookmarked,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        deleteAllNotifications,
        createUser,
        updateUser,
        deleteUser,
        createProposal,
        updateProposal,
        submitProposal,
        reviewProposal,
        startResearch,
        addDeliverable,
        submitDeliverableArtifact,
        requestExtension,
        adminResetExtension,
        requestDeleteProposal,
        approveDeleteProposal,
        rejectDeleteProposal,
        updateDeliverable,
        deleteDeliverable,
        updateQuizQuestion,
        deleteQuizQuestion,
        updatePeerFeedback,
        deletePeerFeedback,
        schedulePresentation,
        updateAgenda,
        setPresentationLive,
        endPresentation,
        createQuiz,
        publishQuiz,
        deleteQuiz,
        updateQuiz,
        addQuizQuestion,
        submitQuiz,
        submitPeerFeedback,
        isCommandPaletteOpen,
        setCommandPaletteOpen,
        isNotificationDrawerOpen,
        setNotificationDrawerOpen,
        isCreateQuizOpen,
        setCreateQuizOpen,
        isProposalTourOpen,
        setProposalTourOpen,
        proposalTourStep,
        setProposalTourStep,
        startProposalTour,
        hasSeenProposalTour,
        setHasSeenProposalTour,
        shouldPulseNewProposalButton,
        triggerPulseNewProposalButton,
        isAuthenticated: !!currentUser,
        logout,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppStoreContext);
  if (!context) {
    throw new Error("useAppStore must be used within an AppStoreProvider");
  }
  return context;
};
