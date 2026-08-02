import { useState, useEffect, useCallback, createContext, useContext, ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { sileo } from "sileo";
import { storage } from "../lib/storage";
import {
  UserSummary,
  UserRole,
  Proposal,
  ProposalInput,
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
  updateCurrentUser: (updates: Partial<UserSummary> & { avatarFile?: File }) => Promise<void>;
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
  users: UserSummary[];
  bookmarkedIds: string[];

  // Actions
  addToast: (type: ToastMessage["type"], message: string, options?: ToastOptions) => string;
  toastPromise: <T>(promise: Promise<T>, messages: ToastPromiseMessages<T>) => Promise<T>;
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  deleteAllNotifications: () => Promise<void>;

  // User Actions
  createUser: (userData: Omit<UserSummary, "id"> & { avatarFile?: File }) => Promise<void>;
  updateUser: (id: string, updates: Partial<UserSummary> & { avatarFile?: File }) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;

  // Proposal Actions
  createProposal: (proposalData: ProposalInput) => Promise<Proposal>;
  updateProposal: (id: string, updates: Partial<Proposal>) => Promise<boolean>;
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
    artifactUrl: string | File,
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
  updatePeerFeedback: (feedbackId: string, data: Partial<PeerFeedback>) => Promise<void>;
  deletePeerFeedback: (feedbackId: string) => Promise<void>;

  // Presentation Actions
  schedulePresentation: (presentationData: Partial<Presentation>) => Promise<Presentation>;
  updateAgenda: (presentationId: string, agendaItems: Presentation["agenda"]) => Promise<void>;
  setPresentationLive: (presentationId: string) => Promise<void>;
  endPresentation: (presentationId: string, recordingUrl?: string) => Promise<void>;

  // Quiz Actions
  createQuiz: (quizData: Partial<Quiz>) => Promise<Quiz>;
  publishQuiz: (quizId: string) => Promise<void>;
  deleteQuiz: (quizId: string) => Promise<void>;
  updateQuiz: (quizId: string, quizData: Partial<Quiz>) => Promise<void>;
  addQuizQuestion: (quizId: string, question: QuizQuestion) => void;
  submitQuiz: (quizId: string, answers: Record<string, string>) => Promise<QuizSubmission>;

  // Peer Feedback Actions
  submitPeerFeedback: (feedbackData: Partial<PeerFeedback> & Pick<PeerFeedback, "presentationId">) => Promise<void>;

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
const LEGACY_DATA_KEYS = [
  "birtucan_proposals",
  "birtucan_presentations",
  "birtucan_quizzes",
  "birtucan_quiz_submissions",
  "birtucan_peer_feedbacks",
  "birtucan_competency",
  "birtucan_audit_logs",
  "birtucan_notifications",
  "birtucan_users",
];

export const AppStoreProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    LEGACY_DATA_KEYS.forEach(storage.remove);
  }, []);

  const [currentUser, setCurrentUser] = useState<UserSummary | null>(() => {
    const saved = storage.get("birtucan_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return null;
  });
  const [token, setToken] = useState<string | null>(() => storage.get("birtucan_token"));
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  // Restore authenticated session from backend on app startup
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = storage.get("birtucan_token");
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
          storage.set("birtucan_user", JSON.stringify(res.user));
        } catch (err) {
          storage.remove("birtucan_token");
          storage.remove("birtucan_user");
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
    const saved = storage.get("birtucan_personalization");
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

  const updateCurrentUser = useCallback(async (updates: Partial<UserSummary> & { avatarFile?: File }) => {
    const res = await sileo.promise(authService.updateProfile(updates), {
      loading: { title: "Updating profile..." },
      success: { title: "Profile updated successfully." },
      error: (err: any) => ({
        title: err.response?.data?.message || "Failed to update profile.",
      }),
    });
    setCurrentUser(res.user);
    storage.set("birtucan_user", JSON.stringify(res.user));
  }, []);

  const updatePersonalization = useCallback(async (updates: Partial<PersonalizationSettings>) => {
    const previous = personalization;
    setPersonalization({ ...previous, ...updates });
    try {
      await sileo.promise(apiClient.put("/personalization", updates), {
        loading: { title: "Saving appearance settings..." },
        success: { title: "Appearance settings saved." },
        error: { title: "Could not save appearance settings." },
      });
    } catch {
      setPersonalization(previous);
    }
  }, [personalization]);

  useEffect(() => {
    if (currentUser) {
      storage.set("birtucan_user", JSON.stringify(currentUser));
    } else {
      storage.remove("birtucan_user");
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
    storage.set("birtucan_personalization", JSON.stringify(personalization));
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
    const saved = storage.get("birtucan_user");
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

  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [quizSubmissions, setQuizSubmissions] = useState<QuizSubmission[]>([]);
  const [peerFeedbacks, setPeerFeedbacks] = useState<PeerFeedback[]>([]);
  const [competencyRecords, setCompetencyRecords] = useState<Record<string, CompetencyRecord>>({});
  const [auditLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [isRouteDataLoading, setIsRouteDataLoading] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    const saved = storage.get("birtucan_bookmarks");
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
    return storage.get("birtucan_seen_proposal_tour") === "true";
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
    storage.set("birtucan_seen_proposal_tour", seen ? "true" : "false");
  }, []);

  const startProposalTour = useCallback(() => {
    setProposalTourStep(1);
    setProposalTourOpen(true);
  }, []);

  const login = async (email: string, password: string): Promise<UserSummary> => {
    const res = await sileo.promise(authService.login(email, password), {
      loading: { title: "Signing in..." },
      success: (result) => ({ title: `Welcome back, ${result.user.name}` }),
      error: (err: any) => ({
        title: err.response?.data?.message || "Invalid email or password.",
      }),
    });
    setToken(res.access_token);
    setCurrentUser(res.user);
    storage.set("birtucan_token", res.access_token);
    storage.set("birtucan_user", JSON.stringify(res.user));
    setActiveRole(res.user.role);
    return res.user;
  };

  const logout = async () => {
    try {
      if (token) {
        await sileo.promise(authService.logout().catch(() => ({ message: "Signed out locally." })), {
          loading: { title: "Signing out..." },
          success: { title: "Logged out successfully." },
          error: { title: "Could not sign out." },
        });
      }
    } catch (e) {
      // Ignore network failures on logout
    } finally {
      setToken(null);
      setCurrentUser(null);
      storage.remove("birtucan_token");
      storage.remove("birtucan_user");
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
    return sileo.show({
      type,
      title: message,
      duration: options.persistent ? null : options.duration,
    });
  }, []);

  const toastPromise = useCallback(
    <T,>(promise: Promise<T>, messages: ToastPromiseMessages<T>): Promise<T> =>
      sileo.promise(promise, {
        loading: { title: messages.loading },
        success: (value) => ({
          title: typeof messages.success === "function" ? messages.success(value) : messages.success,
        }),
        error: (error) => ({
          title: typeof messages.error === "function" ? messages.error(error) : messages.error,
        }),
      }),
    []
  );

  const toggleBookmark = useCallback((id: string) => {
    let newlyBookmarked = false;
    setBookmarkedIds((prev) => {
      const isAlready = prev.includes(id);
      newlyBookmarked = !isAlready;
      const next = isAlready ? prev.filter((i) => i !== id) : [...prev, id];
      storage.set("birtucan_bookmarks", JSON.stringify(next));
      return next;
    });
    addToast("info", newlyBookmarked ? "Item added to personal library bookmarks." : "Item removed from bookmarks.");
  }, [addToast]);

  const isBookmarked = useCallback((id: string) => {
    return bookmarkedIds.includes(id);
  }, [bookmarkedIds]);

  const markNotificationRead = useCallback(async (id: string) => {
    try {
      await toastPromise(notificationService.markNotificationRead(id), {
        loading: "Marking notification as read...",
        success: "Notification marked as read.",
        error: "Could not update notification.",
      });
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch {}
  }, [toastPromise]);

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await toastPromise(notificationService.markAllNotificationsRead(), {
        loading: "Marking notifications as read...",
        success: "All notifications marked as read.",
        error: "Could not update notifications.",
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {}
  }, [toastPromise]);

  const deleteNotification = useCallback(async (id: string) => {
    try {
      await toastPromise(notificationService.deleteNotification(id), {
        loading: "Deleting notification...",
        success: "Notification deleted.",
        error: "Could not delete notification.",
      });
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch {}
  }, [toastPromise]);

  const deleteAllNotifications = useCallback(async () => {
    try {
      await toastPromise(notificationService.deleteAllNotifications(), {
        loading: "Deleting notifications...",
        success: "All notifications deleted.",
        error: "Could not delete notifications.",
      });
      setNotifications([]);
    } catch {}
  }, [toastPromise]);

  // User Actions
  const createUser = useCallback(async (userData: Omit<UserSummary, "id"> & { avatarFile?: File }) => {
    try {
      const created = await toastPromise(userService.createUser(userData), {
        loading: "Creating user account...",
        success: (user) => `User account for ${user.name} created successfully.`,
        error: (err) => err.response?.data?.message || "Failed to create user account.",
      });
      setUsers((prev) => [created, ...prev]);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch {
      // Sileo reports the rejected action.
    }
  }, [queryClient, toastPromise]);

  const updateUser = useCallback(async (id: string, updates: Partial<UserSummary> & { avatarFile?: File }) => {
    try {
      const updated = await toastPromise(userService.updateUser(id, updates), {
        loading: "Updating user account...",
        success: "User account updated successfully.",
        error: (err) => err.response?.data?.message || "Failed to update user account.",
      });
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
      if (currentUser && id === currentUser.id) {
        setCurrentUser(updated);
      }
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch {
      // Sileo reports the rejected action.
    }
  }, [currentUser, queryClient, toastPromise]);

  const deleteUser = useCallback(async (id: string) => {
    if (currentUser && id === currentUser.id) {
      addToast("error", "You cannot delete your own active administrator account.");
      return;
    }
    try {
      await toastPromise(userService.deleteUser(id), {
        loading: "Deleting user account...",
        success: "User account deleted successfully.",
        error: (err) => err.response?.data?.message || "Failed to delete user account.",
      });
      setUsers((prev) => prev.filter((u) => u.id !== id));
      queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch {
      // Sileo reports the rejected action.
    }
  }, [currentUser, queryClient, addToast, toastPromise]);

  // Proposal Actions Connected to Live API
  const createProposal = useCallback(async (proposalData: ProposalInput): Promise<Proposal> => {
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
      resources: (proposalData.resources || []).map((resource, index) => ({
        ...resource,
        id: `pending-resource-${index}`,
      })),
      deliverables: (proposalData.deliverables || []).map((deliverable, index) => ({
        ...deliverable,
        id: `pending-deliverable-${index}`,
        proposalId: "pending",
        dueDate: deliverable.dueDate || proposalData.targetCompletionDate || "2026-09-30",
        status: deliverable.status || "not_started",
        versions: [],
      })),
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
      const updated = await toastPromise(proposalService.updateProposal(id, updates), {
        loading: "Saving proposal changes...",
        success: "Proposal changes saved.",
        error: (err) => err.response?.data?.message || "Failed to save proposal updates.",
      });
      setProposals((prev) => prev.map((p) => (p.id === id ? updated : p)));
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      return true;
    } catch {
      // Sileo reports the rejected action.
      return false;
    }
  }, [queryClient, toastPromise]);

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
        const updated = await toastPromise(proposalService.reviewProposal(id, decision, feedback), {
          loading: `Recording ${decision.replace("_", " ")} decision...`,
          success: `Proposal ${id} decision: ${decision}`,
          error: (err) => err.response?.data?.message || "Failed to process proposal review.",
        });
        setProposals((prev) => prev.map((p) => (p.id === id ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const startResearch = useCallback(async (id: string) => {
    try {
      const updated = await toastPromise(proposalService.startResearch(id), {
        loading: "Starting research...",
        success: "Research session initiated.",
        error: (err) => err.response?.data?.message || "Failed to start research.",
      });
      setProposals((prev) => prev.map((p) => (p.id === id ? updated : p)));
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
    } catch {
      // Sileo reports the rejected action.
    }
  }, [queryClient, toastPromise]);

  // Deliverable Actions
  const addDeliverable = useCallback(
    async (proposalId: string, deliverableData: Partial<Deliverable>) => {
      try {
        const created = await toastPromise(proposalService.addDeliverable(proposalId, deliverableData), {
          loading: "Adding deliverable...",
          success: "Deliverable added to proposal.",
          error: (err) => err.response?.data?.message || "Failed to add deliverable.",
        });
        setProposals((prev) =>
          prev.map((p) => (p.id === proposalId ? { ...p, deliverables: [...(p.deliverables || []), created] } : p))
        );
        queryClient.invalidateQueries({ queryKey: ["deliverables"] });
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const submitDeliverableArtifact = useCallback(
    async (deliverableId: string, artifactUrl: string | File, notes: string) => {
      try {
        const updatedDeliverable = await toastPromise(
          proposalService.submitDeliverableArtifact(deliverableId, artifactUrl, notes),
          {
            loading: "Submitting artifact version...",
            success: "Deliverable artifact version submitted successfully.",
            error: (err) => err.response?.data?.message || "Failed to submit artifact.",
          }
        );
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
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const requestExtension = useCallback(
    async (proposalId: string, requestedDate: string, reason: string) => {
      try {
        const updated = await toastPromise(proposalService.requestExtension(proposalId, requestedDate, reason), {
          loading: "Requesting deadline extension...",
          success: "Deadline extension requested.",
          error: (err) => err.response?.data?.message || "Failed to request extension.",
        });
        setProposals((prev) => prev.map((p) => (p.id === proposalId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const adminResetExtension = useCallback(
    async (proposalId: string, newDeadline: string, note: string) => {
      try {
        const updated = await toastPromise(proposalService.adminResetExtension(proposalId, newDeadline, note), {
          loading: "Resetting extension allowance...",
          success: "Admin extension reset applied.",
          error: (err) => err.response?.data?.message || "Failed to reset extension.",
        });
        setProposals((prev) => prev.map((p) => (p.id === proposalId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const requestDeleteProposal = useCallback(
    async (proposalId: string, reason: string) => {
      try {
        const updated = await toastPromise(proposalService.requestDeletion(proposalId, reason), {
          loading: "Submitting deletion request...",
          success: "Deletion request submitted for administrative review.",
          error: (err) => err.response?.data?.message || "Failed to submit deletion request.",
        });
        setProposals((prev) => prev.map((p) => (p.id === proposalId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const approveDeleteProposal = useCallback(
    async (proposalId: string, reviewNotes?: string) => {
      try {
        await toastPromise(proposalService.approveDeletion(proposalId, reviewNotes), {
          loading: `Deleting proposal ${proposalId}...`,
          success: `Proposal ${proposalId} permanently deleted.`,
          error: (err) => err.response?.data?.message || "Failed to delete proposal.",
        });
        setProposals((prev) => prev.filter((p) => p.id !== proposalId));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const rejectDeleteProposal = useCallback(
    async (proposalId: string, reviewNotes?: string) => {
      try {
        const updated = await toastPromise(proposalService.rejectDeletion(proposalId, reviewNotes), {
          loading: "Rejecting deletion request...",
          success: "Deletion request rejected.",
          error: (err) => err.response?.data?.message || "Failed to reject deletion request.",
        });
        setProposals((prev) => prev.map((p) => (p.id === proposalId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const updateDeliverable = useCallback(
    async (proposalId: string, deliverableId: string, data: Partial<Deliverable>) => {
      try {
        const updated = await toastPromise(proposalService.updateDeliverable(proposalId, deliverableId, data), {
          loading: "Updating deliverable...",
          success: "Deliverable updated successfully.",
          error: (err) => err.response?.data?.message || "Failed to update deliverable.",
        });
        setProposals((prev) =>
          prev.map((p) => {
            if (p.id !== proposalId) return p;
            const updatedDels = (p.deliverables || []).map((d) => (d.id === deliverableId ? updated : d));
            return { ...p, deliverables: updatedDels };
          })
        );
        queryClient.invalidateQueries({ queryKey: ["deliverables"] });
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const deleteDeliverable = useCallback(
    async (proposalId: string, deliverableId: string) => {
      try {
        await toastPromise(proposalService.deleteDeliverable(proposalId, deliverableId), {
          loading: "Deleting deliverable...",
          success: "Deliverable deleted.",
          error: (err) => err.response?.data?.message || "Failed to delete deliverable.",
        });
        setProposals((prev) =>
          prev.map((p) => {
            if (p.id !== proposalId) return p;
            const updatedDels = (p.deliverables || []).filter((d) => d.id !== deliverableId);
            return { ...p, deliverables: updatedDels };
          })
        );
        queryClient.invalidateQueries({ queryKey: ["deliverables"] });
        queryClient.invalidateQueries({ queryKey: ["proposals"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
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
    async (feedbackId: string, data: Partial<PeerFeedback>) => {
      try {
        const updated = await toastPromise(feedbackService.updatePeerFeedback(feedbackId, data), {
          loading: "Updating peer feedback...",
          success: "Peer feedback updated successfully.",
          error: (err) => err.response?.data?.message || "Failed to update peer feedback.",
        });
        setPeerFeedbacks((prev) => prev.map((item) => (item.id === feedbackId ? updated : item)));
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [toastPromise]
  );

  const deletePeerFeedback = useCallback(
    async (feedbackId: string) => {
      try {
        await toastPromise(feedbackService.deletePeerFeedback(feedbackId), {
          loading: "Deleting peer feedback...",
          success: "Peer feedback deleted.",
          error: (err) => err.response?.data?.message || "Failed to delete peer feedback.",
        });
        setPeerFeedbacks((prev) => prev.filter((item) => item.id !== feedbackId));
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [toastPromise]
  );

  // Presentation Actions
  const schedulePresentation = useCallback(
    async (presentationData: Partial<Presentation>): Promise<Presentation> => {
      const created = await toastPromise(presentationService.schedulePresentation(presentationData), {
        loading: "Scheduling presentation...",
        success: (presentation) => `Presentation ${presentation.id} scheduled successfully.`,
        error: (err) => err.response?.data?.message || "Failed to schedule presentation.",
      });
      setPresentations((prev) => [created, ...prev]);
      queryClient.invalidateQueries({ queryKey: ["presentations"] });
      return created;
    },
    [queryClient, toastPromise]
  );

  const updateAgenda = useCallback(
    async (presentationId: string, agendaItems: Presentation["agenda"]) => {
      try {
        const updated = await toastPromise(presentationService.updateAgenda(presentationId, agendaItems || []), {
          loading: "Updating presentation agenda...",
          success: "Presentation agenda updated.",
          error: (err) => err.response?.data?.message || "Failed to update agenda.",
        });
        setPresentations((prev) => prev.map((p) => (p.id === presentationId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["presentations"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const setPresentationLive = useCallback(
    async (presentationId: string) => {
      try {
        const updated = await toastPromise(presentationService.setPresentationLive(presentationId), {
          loading: "Starting live presentation...",
          success: "Presentation is now live.",
          error: (err) => err.response?.data?.message || "Failed to start live session.",
        });
        setPresentations((prev) => prev.map((p) => (p.id === presentationId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["presentations"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  const endPresentation = useCallback(
    async (presentationId: string, recordingUrl?: string) => {
      try {
        const updated = await toastPromise(presentationService.endPresentation(presentationId, recordingUrl), {
          loading: "Completing presentation...",
          success: "Presentation marked as completed.",
          error: (err) => err.response?.data?.message || "Failed to complete presentation.",
        });
        setPresentations((prev) => prev.map((p) => (p.id === presentationId ? updated : p)));
        queryClient.invalidateQueries({ queryKey: ["presentations"] });
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [queryClient, toastPromise]
  );

  // Quiz Actions
  const createQuiz = useCallback(
    async (quizData: Partial<Quiz>): Promise<Quiz> => {
      const created = await toastPromise(quizService.createQuiz(quizData), {
        loading: "Creating quiz...",
        success: (quiz) => `Quiz ${quiz.id} created successfully.`,
        error: (err) => err.response?.data?.message || "Failed to create quiz.",
      });
      setQuizzes((prev) => [created, ...prev]);
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      return created;
    },
    [queryClient, toastPromise]
  );

  const publishQuiz = useCallback(
    async (quizId: string) => {
      try {
        const updated = await toastPromise(quizService.publishQuiz(quizId), {
          loading: `Publishing quiz ${quizId}...`,
          success: `Quiz ${quizId} published.`,
          error: (err) => err.response?.data?.message || "Failed to publish quiz.",
        });
        setQuizzes((prev) => prev.map((q) => (q.id === quizId ? updated : q)));
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [toastPromise]
  );

  const deleteQuiz = useCallback(
    async (quizId: string) => {
      try {
        await toastPromise(quizService.deleteQuiz(quizId), {
          loading: `Deleting quiz ${quizId}...`,
          success: `Quiz ${quizId} deleted.`,
          error: (err) => err.response?.data?.message || "Failed to delete quiz.",
        });
        setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [toastPromise]
  );

  const updateQuiz = useCallback(
    async (quizId: string, quizData: Partial<Quiz>) => {
      try {
        const updated = await toastPromise(quizService.updateQuiz(quizId, quizData), {
          loading: "Updating quiz...",
          success: "Quiz updated successfully.",
          error: (err) => err.response?.data?.message || "Failed to update quiz.",
        });
        setQuizzes((prev) => prev.map((q) => (q.id === quizId ? updated : q)));
      } catch {
        // Sileo reports the rejected action.
      }
    },
    [toastPromise]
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
    async (quizId: string, answers: Record<string, string>): Promise<QuizSubmission> => {
      const submission = await toastPromise(quizService.submitQuiz(quizId, answers), {
        loading: "Submitting quiz answers...",
        success: (result) =>
          result.passed
            ? `Quiz passed with ${result.scorePercent}%. Competency boost +${result.competencyBoostEarned} awarded.`
            : `Quiz completed with ${result.scorePercent}%.`,
        error: (err) => err.response?.data?.message || "Quiz submission failed.",
      });
      setQuizSubmissions((prev) => [submission, ...prev]);
      queryClient.invalidateQueries({ queryKey: ["competency"] });
      return submission;
    },
    [queryClient, toastPromise]
  );

  // Peer Feedback Actions
  const submitPeerFeedback = useCallback(
    async (feedbackData: Partial<PeerFeedback> & Pick<PeerFeedback, "presentationId">) => {
      try {
        const created = await toastPromise(feedbackService.submitPeerFeedback(feedbackData), {
          loading: "Submitting peer feedback...",
          success: "Peer feedback submitted successfully.",
          error: (err) => err.response?.data?.message || "Failed to submit peer feedback.",
        });
        setPeerFeedbacks((prev) => [created, ...prev]);
      } catch (error) {
        // Sileo reports the rejected action.
        throw error;
      }
    },
    [toastPromise]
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
        users,
        bookmarkedIds,
        addToast,
        toastPromise,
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
