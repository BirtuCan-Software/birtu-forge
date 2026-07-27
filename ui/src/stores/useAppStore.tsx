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
import { authService } from "../services/api/authService";
import { proposalService } from "../services/api/proposalService";
import { presentationService } from "../services/api/presentationService";
import { quizService } from "../services/api/quizService";
import { feedbackService } from "../services/api/feedbackService";
import { competencyService } from "../services/api/competencyService";
import { userService } from "../services/api/userService";
import { notificationService } from "../services/api/notificationService";
import { apiClient } from "../services/api/client";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "warning" | "info" | "loading";
  message: string;
  persistent?: boolean;
}

type ToastOptions = {
  duration?: number;
  persistent?: boolean;
};

type ToastPromiseMessages<T> = {
  loading: string;
  success: string | ((value: T) => string);
  error: string | ((error: any) => string);
};

interface AppStoreContextType {
  currentUser: UserSummary | null;
  token: string | null;
  isAuthLoading: boolean;
  login: (email: string, password: string) => Promise<UserSummary>;
  updateCurrentUser: (updates: Partial<UserSummary>) => Promise<void>;
  personalization: PersonalizationSettings;
  updatePersonalization: (updates: Partial<PersonalizationSettings>) => Promise<void>;
  activeRole: UserRole;
  setActiveRole: (role: UserRole) => void;
  activeRoute: string;
  setActiveRoute: (route: string) => void;
  routeParams: Record<string, string>;
  navigate: (route: string, params?: Record<string, string>) => void;
  
  // Data State
  isRouteDataLoading: boolean;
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
  addToast: (type: ToastMessage["type"], message: string, options?: ToastOptions) => string;
  updateToast: (id: string, updates: Partial<Omit<ToastMessage, "id">>, options?: ToastOptions) => void;
  toastPromise: <T>(promise: Promise<T>, messages: ToastPromiseMessages<T>) => Promise<T>;
  removeToast: (id: string) => void;
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  deleteAllNotifications: () => Promise<void>;

  // User Actions
  createUser: (userData: Omit<UserSummary, "id">) => Promise<void>;
  updateUser: (id: string, updates: Partial<UserSummary>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;

  // Proposal Actions
  createProposal: (proposalData: Partial<Proposal>) => Promise<Proposal>;
  updateProposal: (id: string, updates: Partial<Proposal>) => Promise<void>;
  submitProposal: (id: string) => Promise<Proposal>;
  reviewProposal: (
    id: string,
    decision: "approved" | "changes_requested" | "rejected",
    feedback: string
  ) => Promise<void>;
  startResearch: (id: string) => Promise<void>;

  // Deliverable Actions
  addDeliverable: (proposalId: string, deliverableData: Partial<Deliverable>) => Promise<void>;
  submitDeliverableArtifact: (
    deliverableId: string,
    artifactUrl: string,
    notes: string
  ) => Promise<void>;
  requestExtension: (
    proposalId: string,
    requestedDate: string,
    reason: string
  ) => Promise<void>;
  adminResetExtension: (proposalId: string, newDeadline: string, note: string) => Promise<void>;

  // Deletion Request Actions
  requestDeleteProposal: (proposalId: string, reason: string) => Promise<void>;
  approveDeleteProposal: (proposalId: string, reviewNotes?: string) => Promise<void>;
  rejectDeleteProposal: (proposalId: string, reviewNotes?: string) => Promise<void>;

  // Item management actions
  updateDeliverable: (proposalId: string, deliverableId: string, data: Partial<Deliverable>) => Promise<void>;
  deleteDeliverable: (proposalId: string, deliverableId: string) => Promise<void>;
  updateQuizQuestion: (quizId: string, questionId: string, data: Partial<QuizQuestion>) => void;
  deleteQuizQuestion: (quizId: string, questionId: string) => void;
  updatePeerFeedback: (feedbackId: string, data: Partial<PeerFeedback>) => void;
  deletePeerFeedback: (feedbackId: string) => void;

  // Presentation Actions
  schedulePresentation: (presentationData: Partial<Presentation>) => Presentation;
  updateAgenda: (presentationId: string, agendaItems: Presentation["agenda"]) => Promise<void>;
  setPresentationLive: (presentationId: string) => Promise<void>;
  endPresentation: (presentationId: string, recordingUrl?: string) => Promise<void>;

  // Quiz Actions
  createQuiz: (quizData: Partial<Quiz>) => Quiz;
  publishQuiz: (quizId: string) => Promise<void>;
  deleteQuiz: (quizId: string) => Promise<void>;
  updateQuiz: (quizId: string, quizData: Partial<Quiz>) => Promise<void>;
  addQuizQuestion: (quizId: string, question: QuizQuestion) => void;
  submitQuiz: (quizId: string, answers: Record<string, string>) => QuizSubmission;

  // Peer Feedback Actions
  submitPeerFeedback: (feedbackData: Omit<PeerFeedback, "id" | "createdAt">) => Promise<void>;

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
  logout: () => Promise<void>;
}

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
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("birtucan_token"));
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  // Restore authenticated session from backend on app startup
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("birtucan_token");
      if (storedToken) {
        try {
          const res = await queryClient.fetchQuery({
            queryKey: ["auth", "me"],
            queryFn: () => authService.me(),
            staleTime: 5 * 60_000,
          });
          setCurrentUser(res.user);
          if (res.personalization) {
            setPersonalization((prev) => ({ ...prev, ...res.personalization }));
          }
          localStorage.setItem("birtucan_user", JSON.stringify(res.user));
        } catch (err) {
          localStorage.removeItem("birtucan_token");
          localStorage.removeItem("birtucan_user");
          setToken(null);
          setCurrentUser(null);
        }
      }
      setIsAuthLoading(false);
    };

    initAuth();
  }, [queryClient]);

  const isAuthenticated = !!currentUser && !!token;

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

  const updateCurrentUser = useCallback(async (updates: Partial<UserSummary>) => {
    try {
      const res = await authService.updateProfile(updates);
      setCurrentUser(res.user);
      localStorage.setItem("birtucan_user", JSON.stringify(res.user));
    } catch (e) {
      setCurrentUser((prev) => (prev ? { ...prev, ...updates } : null));
    }
  }, []);

  const updatePersonalization = useCallback(async (updates: Partial<PersonalizationSettings>) => {
    setPersonalization((prev) => ({ ...prev, ...updates }));
    try {
      await apiClient.put("/personalization", updates);
    } catch (e) {}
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
  const [isRouteDataLoading, setIsRouteDataLoading] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("birtucan_bookmarks");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return [];
  });

  // Only hydrate shared data on screens that combine several collections.
  // Paginated lists and detail screens fetch their own smaller payloads.
  useEffect(() => {
    if (!currentUser || !token) {
      setIsRouteDataLoading(false);
      return;
    }

    let isCurrent = true;

    const dashboard = activeRoute === "/" || activeRoute === "/dashboard";
    const stats =
      activeRoute === "/stats" ||
      activeRoute.startsWith("/stats/") ||
      activeRoute.startsWith("/users/");
    const competency = activeRoute.startsWith("/competency");
    const proposalDetail =
      activeRoute.startsWith("/proposals/") &&
      activeRoute !== "/proposals/new" &&
      !activeRoute.endsWith("/edit") &&
      !activeRoute.endsWith("/review");
    const cached = <T,>(key: string[], queryFn: () => Promise<T>) =>
      queryClient.fetchQuery({ queryKey: ["store", ...key], queryFn, staleTime: 5 * 60_000 });
    const pending: Promise<unknown>[] = [];

    if (dashboard || stats || competency || activeRoute === "/bookmarks" || activeRoute === "/presentations/new") {
      pending.push(
        cached(["proposals"], () => proposalService.getProposals({ limit: 100 }))
          .then((res) => setProposals(res.data))
          .catch(() => {})
      );
    }
    if (dashboard || stats) {
      pending.push(
        cached(["presentations"], () => presentationService.getPresentations({ limit: 100 }))
          .then((res) => setPresentations(res.data))
          .catch(() => {})
      );
    }
    if (stats || competency || proposalDetail) {
      pending.push(cached(["quizzes"], () => quizService.getQuizzes()).then(setQuizzes).catch(() => {}));
    }
    if (stats || proposalDetail) {
      const proposalId = proposalDetail ? activeRoute.split("/")[2] : undefined;
      pending.push(
        cached(["peer-feedbacks", proposalId || "all"], () => feedbackService.getPeerFeedbacks({ proposalId }))
          .then(setPeerFeedbacks)
          .catch(() => {})
      );
    }
    if (dashboard || stats || competency) {
      pending.push(
        cached(["competency", currentUser.id], () => competencyService.getPersonalCompetency(currentUser.id))
          .then((record) => setCompetencyRecords((prev) => ({ ...prev, [currentUser.id]: record })))
          .catch(() => {})
      );
    }
    if (activeRoute === "/proposals/new" || activeRoute.endsWith("/edit")) {
      pending.push(
        cached(["users"], () => userService.getUsers({ limit: 100 }))
          .then((res) => setUsers(res.data))
          .catch(() => {})
      );
    }

    if (pending.length === 0) {
      setIsRouteDataLoading(false);
      return;
    }

    setIsRouteDataLoading(true);
    Promise.allSettled(pending).then(() => {
      if (isCurrent) setIsRouteDataLoading(false);
    });

    return () => {
      isCurrent = false;
    };
  }, [activeRoute, currentUser?.id, token, queryClient]);

  useEffect(() => {
    const validIds = new Set(proposals.flatMap((p) => [p.id, ...(p.deliverables || []).map((d) => d.id)]));
    setBookmarkedIds((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      if (next.length === prev.length) return prev;
      localStorage.setItem("birtucan_bookmarks", JSON.stringify(next));
      return next;
    });
  }, [proposals]);

  useEffect(() => {
    db.saveUsers(users);
  }, [users]);

  useEffect(() => {
    db.saveProposals(proposals);
  }, [proposals]);

  useEffect(() => {
    db.savePresentations(presentations);
  }, [presentations]);

  useEffect(() => {
    db.saveQuizzes(quizzes);
  }, [quizzes]);

  useEffect(() => {
    db.saveQuizSubmissions(quizSubmissions);
  }, [quizSubmissions]);

  useEffect(() => {
    db.savePeerFeedbacks(peerFeedbacks);
  }, [peerFeedbacks]);

  useEffect(() => {
    db.saveCompetencyRecords(competencyRecords);
  }, [competencyRecords]);

  useEffect(() => {
    db.saveAuditLogs(auditLogs);
  }, [auditLogs]);

  useEffect(() => {
    db.saveNotifications(notifications);
  }, [notifications]);

  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [isNotificationDrawerOpen, setNotificationDrawerOpen] = useState(false);
  const [isCreateQuizOpen, setCreateQuizOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }

    queryClient.fetchQuery({
      queryKey: ["notifications"],
      queryFn: () => notificationService.getNotifications(),
      staleTime: 60_000,
    }).then(setNotifications).catch(() => {});
  }, [isAuthenticated, isNotificationDrawerOpen, queryClient]);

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

  const login = async (email: string, password: string): Promise<UserSummary> => {
    const res = await authService.login(email, password);
    setToken(res.access_token);
    setCurrentUser(res.user);
    localStorage.setItem("birtucan_token", res.access_token);
    localStorage.setItem("birtucan_user", JSON.stringify(res.user));
    setActiveRole(res.user.role);
    return res.user;
  };

  const logout = async () => {
    try {
      if (token) {
        await authService.logout();
      }
    } catch (e) {
      // Ignore network failures on logout
    } finally {
      setToken(null);
      setCurrentUser(null);
      localStorage.removeItem("birtucan_token");
      localStorage.removeItem("birtucan_user");
      setActiveRoute("/login");
    }
  };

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
  const addToast = useCallback((type: ToastMessage["type"], message: string, options: ToastOptions = {}) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message, persistent: options.persistent }]);
    if (!options.persistent) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, options.duration ?? 5000);
    }
    return id;
  }, []);

  const updateToast = useCallback((id: string, updates: Partial<Omit<ToastMessage, "id">>, options: ToastOptions = {}) => {
    setToasts((prev) =>
      prev.map((toast) => (toast.id === id ? { ...toast, ...updates, persistent: options.persistent } : toast))
    );
    if (!options.persistent) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, options.duration ?? 5000);
    }
  }, []);

  const toastPromise = useCallback(
    async <T,>(promise: Promise<T>, messages: ToastPromiseMessages<T>): Promise<T> => {
      const id = addToast("loading", messages.loading, { persistent: true });
      try {
        const value = await promise;
        updateToast(id, {
          type: "success",
          message: typeof messages.success === "function" ? messages.success(value) : messages.success,
        });
        return value;
      } catch (err: any) {
        updateToast(id, {
          type: "error",
          message: typeof messages.error === "function" ? messages.error(err) : messages.error,
        });
        throw err;
      }
    },
    [addToast, updateToast]
  );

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

  const markNotificationRead = useCallback(async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await notificationService.markNotificationRead(id);
    } catch (e) {}
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await notificationService.markAllNotificationsRead();
    } catch (e) {}
  }, []);

  const deleteNotification = useCallback(async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    try {
      await notificationService.deleteNotification(id);
    } catch (e) {}
  }, []);

  const deleteAllNotifications = useCallback(async () => {
    setNotifications([]);
    try {
      await notificationService.deleteAllNotifications();
    } catch (e) {}
  }, []);

  // User Actions
  const createUser = useCallback(async (userData: Omit<UserSummary, "id">) => {
    try {
      const created = await userService.createUser(userData);
      setUsers((prev) => [created, ...prev]);
      queryClient.invalidateQueries({ queryKey: ["users"] });
      addToast("success", `User account for ${created.name} created successfully.`);
    } catch (err: any) {
      addToast("error", err.response?.data?.message || "Failed to create user account.");
    }
  }, [queryClient, addToast]);

  const updateUser = useCallback(async (id: string, updates: Partial<UserSummary>) => {
    try {
      const updated = await userService.updateUser(id, updates);
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      if (currentUser && id === currentUser.id) {
        setCurrentUser(updated);
      }
      queryClient.invalidateQueries({ queryKey: ["users"] });
      addToast("success", "User account updated successfully.");
    } catch (err: any) {
      addToast("error", err.response?.data?.message || "Failed to update user account.");
    }
  }, [currentUser, queryClient, addToast]);

  const deleteUser = useCallback(async (id: string) => {
    if (currentUser && id === currentUser.id) {
      addToast("error", "You cannot delete your own active administrator account.");
      return;
    }
    try {
      await userService.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
      queryClient.invalidateQueries({ queryKey: ["users"] });
      addToast("success", "User account deleted successfully.");
    } catch (err: any) {
      addToast("error", err.response?.data?.message || "Failed to delete user account.");
    }
  }, [currentUser, queryClient, addToast]);

  // Proposal Actions Connected to Live API
  const createProposal = useCallback(async (proposalData: Partial<Proposal>): Promise<Proposal> => {
    // Generate optimistic proposal object for immediate UI transition
    const optimisticProposal: Proposal = {
      id: `PROP-2026-PENDING-${Date.now()}`,
      title: proposalData.title || "Untitled Research Proposal",
      owner: currentUser!,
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

    setProposals((prev) => [optimisticProposal, ...prev]);

    try {
      const created = await toastPromise(proposalService.createProposal(proposalData), {
        loading: "Creating proposal...",
        success: (created) => `Proposal ${created.id} created successfully.`,
        error: (err) => err.response?.data?.message || "Failed to create proposal.",
      });
      setProposals((prev) => [created, ...prev.filter((p) => p.id !== optimisticProposal.id)]);
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      return created;
    } catch (err) {
      setProposals((prev) => prev.filter((p) => p.id !== optimisticProposal.id));
      throw err;
    }
  }, [currentUser, queryClient, toastPromise]);

  const updateProposal = useCallback(async (id: string, updates: Partial<Proposal>) => {
    try {
      const updated = await proposalService.updateProposal(id, updates);
      setProposals((prev) => prev.map((p) => (p.id === id ? updated : p)));
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      addToast("info", "Proposal changes saved.");
    } catch (err: any) {
      addToast("error", err.response?.data?.message || "Failed to save proposal updates.");
    }
  }, [queryClient, addToast]);

  const submitProposal = useCallback(async (id: string) => {
    try {
      const updated = await toastPromise(proposalService.submitProposal(id), {
        loading: `Submitting proposal ${id} for review...`,
        success: (updated) => `Proposal ${updated.id} submitted for review.`,
        error: (err) => err.response?.data?.message || "Failed to submit proposal.",
      });
      setProposals((prev) => prev.map((p) => (p.id === id ? updated : p)));
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      return updated;
    } catch (err: any) {
      throw err;
    }
  }, [queryClient, toastPromise]);

  const reviewProposal = useCallback(
    async (id: string, decision: "approved" | "changes_requested" | "rejected", feedback: string) => {
      try {
        const updated = await proposalService.reviewProposal(id, decision, feedback);
        setProposals((prev) => prev.map((p) => (p.id === id ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
        addToast(
          decision === "approved" ? "success" : decision === "changes_requested" ? "warning" : "error",
          `Proposal ${id} decision: ${decision}`
        );
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to process proposal review.");
      }
    },
    [queryClient, addToast]
  );

  const startResearch = useCallback(async (id: string) => {
    try {
      const updated = await proposalService.startResearch(id);
      setProposals((prev) => prev.map((p) => (p.id === id ? updated : p)));
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      addToast("success", "Research session initiated.");
    } catch (err: any) {
      addToast("error", err.response?.data?.message || "Failed to start research.");
    }
  }, [queryClient, addToast]);

  // Deliverable Actions
  const addDeliverable = useCallback(
    async (proposalId: string, deliverableData: Partial<Deliverable>) => {
      try {
        const created = await proposalService.addDeliverable(proposalId, deliverableData);
        setProposals((prev) =>
          prev.map((p) => (p.id === proposalId ? { ...p, deliverables: [...(p.deliverables || []), created] } : p))
        );
        queryClient.invalidateQueries({ queryKey: ["deliverables"] });
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
        addToast("success", `Deliverable added to proposal.`);
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to add deliverable.");
      }
    },
    [queryClient, addToast]
  );

  const submitDeliverableArtifact = useCallback(
    async (deliverableId: string, artifactUrl: string, notes: string) => {
      try {
        const updatedDeliverable = await proposalService.submitDeliverableArtifact(deliverableId, artifactUrl, notes);
        setProposals((prev) =>
          prev.map((p) => {
            const hasDel = (p.deliverables || []).some((d) => d.id === deliverableId);
            if (!hasDel) return p;
            const updatedDels = (p.deliverables || []).map((d) => (d.id === deliverableId ? updatedDeliverable : d));
            return { ...p, deliverables: updatedDels };
          })
        );
        queryClient.invalidateQueries({ queryKey: ["deliverables"] });
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
        addToast("success", "Deliverable artifact version submitted successfully.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to submit artifact.");
      }
    },
    [queryClient, addToast]
  );

  const requestExtension = useCallback(
    async (proposalId: string, requestedDate: string, reason: string) => {
      try {
        const updated = await proposalService.requestExtension(proposalId, requestedDate, reason);
        setProposals((prev) => prev.map((p) => (p.id === proposalId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
        addToast("warning", "Deadline extension requested.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to request extension.");
      }
    },
    [queryClient, addToast]
  );

  const adminResetExtension = useCallback(
    async (proposalId: string, newDeadline: string, note: string) => {
      try {
        const updated = await proposalService.adminResetExtension(proposalId, newDeadline, note);
        setProposals((prev) => prev.map((p) => (p.id === proposalId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
        addToast("success", "Admin extension reset applied.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to reset extension.");
      }
    },
    [queryClient, addToast]
  );

  const requestDeleteProposal = useCallback(
    async (proposalId: string, reason: string) => {
      try {
        const updated = await proposalService.requestDeletion(proposalId, reason);
        setProposals((prev) => prev.map((p) => (p.id === proposalId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
        addToast("info", "Deletion request submitted for administrative review.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to submit deletion request.");
      }
    },
    [queryClient, addToast]
  );

  const approveDeleteProposal = useCallback(
    async (proposalId: string, reviewNotes?: string) => {
      try {
        await proposalService.approveDeletion(proposalId, reviewNotes);
        setProposals((prev) => prev.filter((p) => p.id !== proposalId));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
        addToast("success", `Proposal ${proposalId} permanently deleted.`);
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to delete proposal.");
      }
    },
    [queryClient, addToast]
  );

  const rejectDeleteProposal = useCallback(
    async (proposalId: string, reviewNotes?: string) => {
      try {
        const updated = await proposalService.rejectDeletion(proposalId, reviewNotes);
        setProposals((prev) => prev.map((p) => (p.id === proposalId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
        addToast("info", "Deletion request rejected.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to reject deletion request.");
      }
    },
    [queryClient, addToast]
  );

  const updateDeliverable = useCallback(
    async (proposalId: string, deliverableId: string, data: Partial<Deliverable>) => {
      try {
        const updated = await proposalService.updateDeliverable(proposalId, deliverableId, data);
        setProposals((prev) =>
          prev.map((p) => {
            if (p.id !== proposalId) return p;
            const updatedDels = (p.deliverables || []).map((d) => (d.id === deliverableId ? updated : d));
            return { ...p, deliverables: updatedDels };
          })
        );
        queryClient.invalidateQueries({ queryKey: ["deliverables"] });
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
        addToast("success", "Deliverable updated successfully.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to update deliverable.");
      }
    },
    [queryClient, addToast]
  );

  const deleteDeliverable = useCallback(
    async (proposalId: string, deliverableId: string) => {
      try {
        await proposalService.deleteDeliverable(proposalId, deliverableId);
        setProposals((prev) =>
          prev.map((p) => {
            if (p.id !== proposalId) return p;
            const updatedDels = (p.deliverables || []).filter((d) => d.id !== deliverableId);
            return { ...p, deliverables: updatedDels };
          })
        );
        queryClient.invalidateQueries({ queryKey: ["deliverables"] });
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
        addToast("info", "Deliverable deleted.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to delete deliverable.");
      }
    },
    [queryClient, addToast]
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
      const optimisticPres: Presentation = {
        id: `PRES-2026-PENDING`,
        proposalId: presentationData.proposalId || "",
        title: presentationData.title || "Technical Showcase",
        presenter: currentUser!,
        category: presentationData.category || "Engineering",
        status: "scheduled",
        startsAt: presentationData.startsAt || new Date().toISOString(),
        durationMinutes: presentationData.durationMinutes || 45,
        timezone: "Europe/London",
        locationType: presentationData.locationType || "hybrid",
        location: presentationData.location || "Auditorium A",
        meetingUrl: presentationData.meetingUrl || "https://meet.google.com/birtu-pres",
        capacity: presentationData.capacity || 100,
        attendeeCount: 1,
        agenda: presentationData.agenda || [],
      };

      setPresentations((prev) => [optimisticPres, ...prev]);

      presentationService.schedulePresentation(presentationData).then((created) => {
        setPresentations((prev) => [created, ...prev.filter((p) => p.id !== optimisticPres.id)]);
        queryClient.invalidateQueries({ queryKey: ["presentations"] });
        addToast("success", `Presentation ${created.id} scheduled successfully.`);
      }).catch((err) => {
        setPresentations((prev) => prev.filter((p) => p.id !== optimisticPres.id));
        addToast("error", err.response?.data?.message || "Failed to schedule presentation.");
      });

      return optimisticPres;
    },
    [currentUser, queryClient, addToast]
  );

  const updateAgenda = useCallback(
    async (presentationId: string, agendaItems: Presentation["agenda"]) => {
      try {
        const updated = await presentationService.updateAgenda(presentationId, agendaItems || []);
        setPresentations((prev) => prev.map((p) => (p.id === presentationId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["presentations"] });
        addToast("info", "Presentation agenda updated.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to update agenda.");
      }
    },
    [queryClient, addToast]
  );

  const setPresentationLive = useCallback(
    async (presentationId: string) => {
      try {
        const updated = await presentationService.setPresentationLive(presentationId);
        setPresentations((prev) => prev.map((p) => (p.id === presentationId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["presentations"] });
        addToast("warning", "Presentation is now LIVE!");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to start live session.");
      }
    },
    [queryClient, addToast]
  );

  const endPresentation = useCallback(
    async (presentationId: string, recordingUrl?: string) => {
      try {
        const updated = await presentationService.endPresentation(presentationId, recordingUrl);
        setPresentations((prev) => prev.map((p) => (p.id === presentationId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["presentations"] });
        addToast("success", "Presentation marked as COMPLETED.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to complete presentation.");
      }
    },
    [queryClient, addToast]
  );

  // Quiz Actions
  const createQuiz = useCallback(
    (quizData: Partial<Quiz>): Quiz => {
      const optimisticQuiz: Quiz = {
        id: `QUIZ-2026-PENDING`,
        presentationId: quizData.presentationId || "",
        title: quizData.title || "Technical Quiz",
        instructions: quizData.instructions || "",
        category: quizData.category || "Engineering",
        status: "draft",
        passingScorePercent: quizData.passingScorePercent || 80,
        highScoreThresholdPercent: 95,
        opensAt: new Date().toISOString(),
        closesAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        timeLimitMinutes: 15,
        maxAttempts: 2,
        competencyBoostEnabled: true,
        questions: quizData.questions || [],
      };

      setQuizzes((prev) => [optimisticQuiz, ...prev]);

      quizService.createQuiz(quizData).then((created) => {
        setQuizzes((prev) => [created, ...prev.filter((q) => q.id !== optimisticQuiz.id)]);
        queryClient.invalidateQueries({ queryKey: ["quizzes"] });
        addToast("success", `Quiz ${created.id} created successfully.`);
      }).catch((err) => {
        setQuizzes((prev) => prev.filter((q) => q.id !== optimisticQuiz.id));
        addToast("error", err.response?.data?.message || "Failed to create quiz.");
      });

      return optimisticQuiz;
    },
    [queryClient, addToast]
  );

  const publishQuiz = useCallback(
    async (quizId: string) => {
      try {
        const updated = await quizService.publishQuiz(quizId);
        setQuizzes((prev) => prev.map((q) => (q.id === quizId ? updated : q)));
        addToast("success", `Quiz ${quizId} published!`);
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to publish quiz.");
      }
    },
    [addToast]
  );

  const deleteQuiz = useCallback(
    async (quizId: string) => {
      try {
        await quizService.deleteQuiz(quizId);
        setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
        addToast("info", `Quiz ${quizId} deleted.`);
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to delete quiz.");
      }
    },
    [addToast]
  );

  const updateQuiz = useCallback(
    async (quizId: string, quizData: Partial<Quiz>) => {
      try {
        const updated = await quizService.updateQuiz(quizId, quizData);
        setQuizzes((prev) => prev.map((q) => (q.id === quizId ? updated : q)));
        addToast("success", "Quiz updated successfully.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to update quiz.");
      }
    },
    [addToast]
  );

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
      const optimisticSub: QuizSubmission = {
        id: `sub_${Date.now()}`,
        quizId,
        userId: currentUser?.id || "usr_001",
        userName: currentUser?.name || "Alex Rivera",
        scorePercent: 100,
        passed: true,
        submittedAt: new Date().toISOString(),
        answers,
        competencyBoostEarned: 12.5,
      };

      quizService.submitQuiz(quizId, answers).then((submission) => {
        setQuizSubmissions((prev) => [submission, ...prev]);
        queryClient.invalidateQueries({ queryKey: ["competency"] });
        if (submission.passed) {
          addToast("success", `Quiz passed! Score: ${submission.scorePercent}%. Competency boost +${submission.competencyBoostEarned} awarded!`);
        } else {
          addToast("error", `Quiz failed. Score: ${submission.scorePercent}%.`);
        }
      }).catch((err) => {
        addToast("error", err.response?.data?.message || "Quiz submission failed.");
      });

      return optimisticSub;
    },
    [currentUser, queryClient, addToast]
  );

  // Peer Feedback Actions
  const submitPeerFeedback = useCallback(
    async (feedbackData: Omit<PeerFeedback, "id" | "createdAt">) => {
      try {
        const created = await feedbackService.submitPeerFeedback(feedbackData);
        setPeerFeedbacks((prev) => [created, ...prev]);
        addToast("success", "Peer feedback submitted successfully.");
      } catch (err: any) {
        addToast("error", err.response?.data?.message || "Failed to submit peer feedback.");
      }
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
        isRouteDataLoading,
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
        updateToast,
        toastPromise,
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
        isAuthenticated: !!currentUser && !!token,
        login,
        token,
        isAuthLoading,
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
