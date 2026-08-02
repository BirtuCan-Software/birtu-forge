export type UserRole = "researcher" | "admin";

export type TechnicalCategory =
  | "Engineering"
  | "Programming"
  | "Frameworks"
  | "AI & Machine Learning"
  | "DevOps"
  | "Systems Architecture"
  | "Research Papers"
  | "Testing & Security"
  | "Cloud Infrastructure"
  | "Data Engineering & Analytics"
  | "Cybersecurity & Governance"
  | "Mobile & Edge Computing"
  | "Quantum & Novel Computing"
  | "Frontend & UI/UX"
  | "Database & Storage Systems"
  | "Distributed Systems & Networking";

export type Difficulty = "introductory" | "intermediate" | "advanced" | "expert";

export type ProposalStatus =
  | "draft"
  | "pending_review"
  | "changes_requested"
  | "approved"
  | "in_progress"
  | "presentation_scheduled"
  | "completed"
  | "rejected"
  | "overdue"
  | "archived";

export type DeliverableType =
  | "presentation_slides"
  | "written_document"
  | "audio_recording"
  | "code_repository"
  | "working_prototype"
  | "cheat_sheet"
  | "performance_benchmark"
  | "other";

export type DeliverableRequirement = "mandatory" | "optional";

export type DeliverableStatus =
  | "not_started"
  | "in_progress"
  | "submitted"
  | "accepted"
  | "changes_requested"
  | "overdue";

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  roles: UserRole[];
  title: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  url: string;
  type: "document" | "repo" | "paper" | "video" | "article";
  notes?: string;
  updatedAt?: string;
}

export interface ArtifactVersion {
  version: string;
  fileUrl: string;
  submittedAt: string;
  notes?: string;
}

export interface Deliverable {
  id: string;
  proposalId: string;
  title: string;
  type: DeliverableType;
  requirement: DeliverableRequirement;
  description?: string;
  dueDate: string;
  status: DeliverableStatus;
  currentVersion?: ArtifactVersion;
  versions: ArtifactVersion[];
  reviewerNotes?: string;
  updatedAt?: string;
}

export interface ExtensionState {
  used: number; // 0 or 1
  maxAllowed: number; // 1
  status: "none" | "pending" | "approved" | "rejected" | "exhausted";
  originalDeadline: string;
  currentDeadline: string;
  reason?: string;
  requestedDate?: string;
  adminResetNote?: string;
}

export interface DeletionRequest {
  id: string;
  requestedBy: UserSummary;
  requestedAt: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: UserSummary;
  reviewedAt?: string;
  reviewNotes?: string;
}

export interface Proposal {
  id: string;
  title: string;
  owner: UserSummary;
  reviewer?: UserSummary;
  category: TechnicalCategory;
  difficulty: Difficulty;
  tags: string[];
  status: ProposalStatus;
  problemStatement: string;
  expectedOutcomes: string[];
  scope: string;
  outOfScope?: string;
  timeEstimate: string; // e.g. "40 hours"
  targetCompletionDate: string;
  presentationDurationMinutes: number;
  resources: ResourceItem[];
  deliverables: Deliverable[];
  extension: ExtensionState;
  deletionRequest?: DeletionRequest;
  progressPercent: number;
  createdAt: string;
  submittedAt?: string;
  updatedAt: string;
  reviewFeedback?: string;
  reviewHistory?: Array<{
    id: string;
    version: number;
    reviewer: UserSummary;
    decision: "approved" | "changes_requested" | "rejected";
    feedback: string;
    reviewedAt: string;
  }>;
  activityHistory?: Array<{
    id: string;
    timestamp: string;
    actor: UserSummary;
    action: string;
    note?: string;
    updatedAt?: string;
  }>;
  auditHistory?: AuditLog[];
}

export type ProposalInput = Omit<Partial<Proposal>, "resources" | "deliverables"> & {
  resources?: Array<Omit<ResourceItem, "id">>;
  deliverables?: Array<
    Pick<Deliverable, "title" | "type" | "requirement"> &
      Partial<Pick<Deliverable, "description" | "dueDate" | "status">>
  >;
};

export interface AgendaItem {
  id: string;
  title: string;
  durationMinutes: number;
  description: string;
  completed: boolean;
  updatedAt?: string;
}

export interface Presentation {
  id: string;
  proposalId: string;
  title: string;
  presenter: UserSummary;
  category: TechnicalCategory;
  status: "draft" | "scheduled" | "live" | "completed" | "cancelled";
  startsAt: string;
  scheduledAt?: string;
  durationMinutes: number;
  timezone: string;
  locationType: "physical" | "video" | "hybrid";
  location?: string;
  meetingUrl?: string;
  capacity?: number;
  attendeeCount: number;
  agenda: AgendaItem[];
  quizId?: string;
  recordingUrl?: string;
  resources?: ResourceItem[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  type: "multiple_choice" | "short_answer";
  options?: string[]; // for multiple_choice
  correctAnswer: string; // index string for MC or exact text for SA
  correctOptionIndex?: number;
  explanation: string;
  points: number;
  subSkill?: string;
  updatedAt?: string;
  difficulty?: "easy" | "medium" | "hard";
  durationSeconds?: number;
}

export interface Quiz {
  id: string;
  presentationId: string;
  title: string;
  instructions?: string;
  category: TechnicalCategory;
  course?: string;
  isAnonymous?: boolean;
  status: "draft" | "published" | "open" | "closed" | "archived";
  published?: boolean;
  questions: QuizQuestion[];
  passingScorePercent: number;
  highScoreThresholdPercent: number;
  opensAt: string;
  closesAt: string;
  timeLimitMinutes?: number;
  maxAttempts: number;
  competencyBoostEnabled: boolean;
  globalDurationSeconds?: number | null;
}

export interface QuizSubmission {
  id: string;
  quizId: string;
  userId: string;
  userName: string;
  scorePercent: number;
  passed: boolean;
  submittedAt: string;
  answers: Record<string, string>;
  competencyBoostEarned: number;
}

export type MasteryLevel = "expert" | "proficient" | "developing" | "needs_work";

export interface PeerFeedback {
  id: string;
  presentationId: string;
  proposalId?: string;
  userId: string;
  userName: string;
  evaluator?: UserSummary;
  masteryRating: MasteryLevel;
  overallRating?: MasteryLevel;
  clearAspects: string;
  clarityFeedback?: string;
  improvementAspects: string;
  growthAreas?: string;
  nextTopics: string;
  keyTakeaways?: string[];
  isAnonymous: boolean;
  createdAt: string;
  submittedAt?: string;
  updatedAt?: string;
}

export type CompetencyLevel = "Emerging" | "Developing" | "Proficient" | "Advanced" | "Expert";

export interface CategoryScore {
  category: TechnicalCategory;
  score: number;
  level: CompetencyLevel;
  trend: number; // e.g. +4.2
  researchContribution: number;
  quizContribution: number;
  evidenceCount: number;
}

export interface CompetencyRecord {
  userId: string;
  overallScore: number;
  categories: CategoryScore[];
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: UserSummary;
  action: string;
  entityType: string;
  entityId: string;
  entityName: string;
  summary: string;
  details?: string;
  updatedAt?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "all" | "review" | "deadline" | "presentation" | "assessment";
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface MessageItem {
  id: string;
  sender: UserSummary;
  text: string;
  timestamp: string;
  attachments?: string[];
}

export interface MessageThread {
  id: string;
  title: string;
  proposalId?: string;
  participants: UserSummary[];
  messages: MessageItem[];
  updatedAt: string;
}

export interface PersonalizationSettings {
  theme: "dark" | "light";
  themeColor: "tangelo" | "emerald" | "blue" | "purple" | "crimson";
  fontStyle: "sans" | "serif" | "mono";
  timeFormat: "12h" | "24h";
}

export interface CategoryHeatmapItem {
  category: TechnicalCategory;
  score: number;
  trend: number;
}

export interface OrgMetrics {
  activeResearchTopicsCount: number;
  upcomingShowcaseSlotsCount: number;
  overdueResearchCount: number;
  skillCoverageIndex: number;
  skillCoverageTargetTrend: number;
  lastUpdated: string;
  heatmap: CategoryHeatmapItem[];
}

export interface SearchResultItem {
  id: string;
  type: "proposal" | "library" | "quiz" | "user" | "presentation";
  title: string;
  subtitle: string;
  route: string;
  category?: string;
  tags?: string[];
  ownerName?: string;
}
