import { FC, useState } from "react";
import {
  BarChart3,
  Award,
  BookOpen,
  FileText,
  GraduationCap,
  MessageSquare,
  ThumbsUp,
  Trophy,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Layers,
  CheckCircle2,
  TrendingUp,
  FileJson,
  BrainCircuit,
  Sparkles,
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { useUsersQuery } from "../../lib/hooks";
import { MetricCard } from "../../components/MetricCard";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { formatPercent, formatScore, formatDate } from "../../utils/format";
import { ExportJsonModal } from "./ExportJsonModal";

interface MyStatsProps {
  userId?: string;
}

export const MyStats: FC<MyStatsProps> = ({ userId }) => {
  const {
    currentUser,
    proposals,
    presentations,
    quizzes,
    quizSubmissions,
    peerFeedbacks,
    competencyRecords,
    isRouteDataLoading,
    navigate,
    activeRole,
    addToast,
  } = useAppStore();
  const { data: usersData } = useUsersQuery({
    page: 1,
    limit: 1000,
    roleFilter: "all",
    searchTerm: "",
  });

  const [activeTab, setActiveTab] = useState<"overview" | "proposals" | "quizzes" | "feedback">("overview");
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Target User details & data
  const user = (userId ? usersData?.data.find((u) => u.id === userId) : null) || currentUser;
  const isSelf = !!user && !!currentUser && user.id === currentUser.id;

  if (!user) {
    return (
      <div className="p-8 text-center text-xs text-[var(--text-secondary)]">
        User details not found.
      </div>
    );
  }

  const userProposals = proposals.filter((p) => p.owner?.id === user?.id);
  const competency = (user?.id ? competencyRecords[user.id] : null) || {
    userId: user.id,
    overallScore: 0,
    categories: [],
    updatedAt: new Date(0).toISOString(),
  };

  const userSubmissions = quizSubmissions.filter((s) => s.userId === user?.id);
  const userFeedbacks = peerFeedbacks.filter((f) => f.userId === user?.id);

  // Compute calculated activity metrics
  const totalProposals = userProposals.length;
  const approvedProposals = userProposals.filter((p) => p.status === "approved" || p.status === "completed").length;
  const pendingProposals = userProposals.filter((p) => p.status === "pending_review").length;
  const inProgressProposals = userProposals.filter((p) => p.status === "in_progress").length;
  const approvedRate = totalProposals > 0 ? (approvedProposals / totalProposals) * 100 : 0;

  const totalQuizzesTaken = userSubmissions.length;
  const passedQuizzes = userSubmissions.filter((s) => s.passed).length;
  const quizPassRate = totalQuizzesTaken > 0 ? (passedQuizzes / totalQuizzesTaken) * 100 : 0;
  const averageQuizScore =
    totalQuizzesTaken > 0
      ? userSubmissions.reduce((acc, curr) => acc + curr.scorePercent, 0) / totalQuizzesTaken
      : 0;
  const totalBoostEarned = userSubmissions.reduce((acc, curr) => acc + (curr.competencyBoostEarned || 0), 0);

  // Feedback analysis
  const totalFeedbackCount = userFeedbacks.length;
  const feedbackRatingsCount = {
    expert: userFeedbacks.filter((f) => f.masteryRating === "expert").length,
    proficient: userFeedbacks.filter((f) => f.masteryRating === "proficient").length,
    developing: userFeedbacks.filter((f) => f.masteryRating === "developing").length,
    needs_work: userFeedbacks.filter((f) => f.masteryRating === "needs_work").length,
  };

  if (isRouteDataLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="space-y-3 w-full max-w-xl animate-pulse">
            <div className="h-6 bg-[var(--surface-2)] rounded w-72" />
            <div className="h-3 bg-[var(--surface-2)] rounded w-full" />
          </div>
        </div>
        <LoadingSkeleton count={1} />
        <LoadingSkeleton type="metric" count={4} />
        <LoadingSkeleton type="grid" count={3} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Title Header & Export CTA Outside Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="space-y-1">
          {(!isSelf || userId) && (
            <button
              onClick={() => navigate(activeRole === "admin" && !isSelf ? "/admin/users" : "/")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-1 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to {activeRole === "admin" && !isSelf ? "User Management" : "Dashboard"}
            </button>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {isSelf ? "My Engineering Stats & Analytics" : `${user.name}'s Stats & Analytics`}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Comprehensive overview of research proposals, presentation milestones, and technical competencies.
          </p>
        </div>

        {/* CTA Export Button outside the main banner */}
        <button
          onClick={() => setIsExportModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-[var(--text-on-tangelo)] font-bold text-xs transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 shrink-0"
          title="Export Proposals & Presentations into AI-ready JSON"
        >
          <FileJson className="h-4 w-4" />
          <span>Export JSON</span>
        </button>
      </div>

      {/* Header Profile Card Banner */}
      <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] flex flex-wrap items-center justify-between gap-6 shadow-xs">
        <div className="flex items-center gap-5">
          <div className="shrink-0">
            <img
              src={
                user.avatar ||
                "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250"
              }
              alt={user.name}
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl border-2 border-[var(--tangelo-500)] object-cover shadow-md bg-[var(--surface-2)]"
            />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">{user.name}</h2>
              <ShieldCheck className="h-5 w-5 text-[var(--tangelo-500)]" />
            </div>
            <p className="text-xs text-[var(--text-secondary)] font-mono-data">{user.title}</p>
            <div className="flex items-center gap-2 pt-1 text-[11px] text-[var(--text-tertiary)] font-mono-data">
              <span>Member since Jan 2024</span>
              <span>•</span>
              <span className="text-[var(--tangelo-500)] font-bold">{totalProposals} Validated Researches</span>
            </div>
          </div>
        </div>

        {/* Verified Overall Index Callout Badge */}
        <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--tangelo-500)]/40 text-center font-mono-data min-w-[140px] shrink-0">
          <div className="text-[10px] uppercase text-[var(--text-tertiary)] font-bold">16-Domain Index</div>
          <div className="text-2xl font-black text-[var(--tangelo-500)]">{formatScore(competency.overallScore)}</div>
          <button
            onClick={() => navigate("/competency/me")}
            className="text-[10px] font-bold text-[var(--tangelo-500)] hover:underline mt-0.5 inline-flex items-center gap-0.5 cursor-pointer"
          >
            Matrix View <ArrowRight className="h-2.5 w-2.5" />
          </button>
        </div>
      </div>

      {/* KPI Activity Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl">
        <MetricCard
          label="Overall Index Score"
          value={formatScore(competency.overallScore)}
          unit="/ 100"
          trend={{ value: 4.2, label: "this quarter" }}
          icon={<Award className="h-4 w-4 text-[var(--status-success)]" />}
          onClick={() => navigate("/competency/me")}
          highlight
        />
        <MetricCard
          label="Research Yield"
          value={totalProposals}
          unit="proposals"
          trend={{ value: approvedRate, label: "% approval rate" }}
          icon={<FileText className="h-4 w-4 text-[var(--tangelo-500)]" />}
          onClick={() => setActiveTab("proposals")}
        />
        <MetricCard
          label="Assessment Mastery"
          value={totalQuizzesTaken > 0 ? Math.round(averageQuizScore) : 0}
          unit="avg score"
          trend={{ value: quizPassRate, label: "% pass rate" }}
          icon={<GraduationCap className="h-4 w-4 text-indigo-400" />}
          onClick={() => setActiveTab("quizzes")}
        />
        <MetricCard
          label="Peer Recognition"
          value={totalFeedbackCount}
          unit="feedback logs"
          trend={{
            value: feedbackRatingsCount.expert + feedbackRatingsCount.proficient,
            label: "expert/proficient",
          }}
          icon={<MessageSquare className="h-4 w-4 text-emerald-400" />}
          onClick={() => setActiveTab("feedback")}
        />
      </div>

      {/* Navigation Tabs (Distinct & Non-Redundant) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 bg-[var(--surface-2)] rounded-2xl border border-[var(--border-subtle)]">
        {[
          { id: "overview", label: "Activity Overview", icon: BarChart3 },
          { id: "proposals", label: "Research Yield", icon: FileText },
          { id: "quizzes", label: "Quiz Assessments", icon: Trophy },
          { id: "feedback", label: "Colleague Feedback", icon: ThumbsUp },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold rounded-xl transition-all border cursor-pointer ${
                isActive
                  ? "bg-[var(--surface-1)] text-[var(--tangelo-500)] border-[var(--border-subtle)] shadow-sm font-bold"
                  : "bg-transparent text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)]/50"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="space-y-6">
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Banner redirecting to 16-Domain Competency Matrix */}
            <div className="p-6 rounded-2xl border border-[var(--tangelo-500)]/30 bg-[var(--surface-1)] flex flex-wrap items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] shrink-0">
                  <Layers className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    16-Domain Technical Competency Matrix
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Inspect individual scores, evidence logs, and research provenance across all 16 standardized technical categories.
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate("/competency/me")}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-[var(--text-on-tangelo)] text-xs font-bold transition-all shadow cursor-pointer"
              >
                Open Competency Matrix <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Overview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Index Ring & Boost Points */}
              <div className="lg:col-span-1 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-6 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)] font-mono-data uppercase tracking-wider text-[11px] text-[var(--text-tertiary)]">
                    Composite Verification Index
                  </h3>
                  <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    Evaluated from peer-reviewed proposal submissions, showcase presentation feedback, and quiz results.
                  </p>
                </div>

                {/* Ring Gauge */}
                <div className="flex flex-col items-center justify-center py-2 relative">
                  <svg className="w-36 h-36 transform -rotate-90">
                    <circle
                      cx="72"
                      cy="72"
                      r="60"
                      stroke="var(--surface-3)"
                      strokeWidth="10"
                      fill="transparent"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r="60"
                      stroke="var(--tangelo-500)"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray={377}
                      strokeDashoffset={377 - (377 * competency.overallScore) / 100}
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-3xl font-bold font-mono-data text-[var(--text-primary)]">
                      {formatScore(competency.overallScore)}
                    </span>
                    <p className="text-[10px] text-[var(--text-tertiary)] uppercase font-bold tracking-wider">INDEX</p>
                  </div>
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Assessment Boosts</span>
                    <span className="font-mono-data font-bold text-[var(--status-success)]">
                      +{totalBoostEarned.toFixed(1)} pts
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-secondary)]">Approval Rate</span>
                    <span className="font-mono-data font-bold text-[var(--text-primary)]">
                      {Math.round(approvedRate)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Right 2 Columns: Active Research Portfolio Summary */}
              <div className="lg:col-span-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">Research Yield Highlights</h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">Recent research proposals and papers</p>
                  </div>
                  <button
                    onClick={() => setActiveTab("proposals")}
                    className="text-xs font-semibold text-[var(--tangelo-500)] hover:underline flex items-center gap-1"
                  >
                    View details <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {userProposals.length === 0 ? (
                  <div className="p-8 text-center bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                    No research proposals registered yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userProposals.slice(0, 4).map((p) => (
                      <div
                        key={p.id}
                        onClick={() => navigate(`/proposals/${p.id}`)}
                        className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] hover:border-[var(--tangelo-500)]/50 transition-all cursor-pointer space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono-data text-[var(--tangelo-500)] font-bold">
                            {p.id} • {p.category}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono-data uppercase font-bold bg-[var(--surface-3)] text-[var(--text-secondary)]">
                            {p.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[var(--text-primary)]">{p.title}</h4>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: RESEARCH YIELD */}
        {activeTab === "proposals" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Status Breakdown */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-6 lg:col-span-1">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Research Yield & Status</h3>
                <p className="text-[11px] text-[var(--text-secondary)]">Proposal lifecycle breakdown</p>
              </div>

              <div className="space-y-4">
                <div className="h-5 w-full rounded-full overflow-hidden flex bg-[var(--surface-3)]">
                  {approvedProposals > 0 && (
                    <div
                      className="bg-emerald-500 h-full"
                      style={{ width: `${(approvedProposals / totalProposals) * 100}%` }}
                      title={`Approved: ${approvedProposals}`}
                    />
                  )}
                  {pendingProposals > 0 && (
                    <div
                      className="bg-amber-500 h-full"
                      style={{ width: `${(pendingProposals / totalProposals) * 100}%` }}
                      title={`Pending Review: ${pendingProposals}`}
                    />
                  )}
                  {inProgressProposals > 0 && (
                    <div
                      className="bg-sky-500 h-full"
                      style={{ width: `${(inProgressProposals / totalProposals) * 100}%` }}
                      title={`In Progress: ${inProgressProposals}`}
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)]">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <div>
                      <span className="font-mono-data font-bold block text-[var(--text-primary)]">{approvedProposals}</span>
                      <span className="text-[10px] text-[var(--text-tertiary)]">Approved/Done</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)]">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <div>
                      <span className="font-mono-data font-bold block text-[var(--text-primary)]">{pendingProposals}</span>
                      <span className="text-[10px] text-[var(--text-tertiary)]">Pending Review</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)]">
                    <span className="h-2 w-2 rounded-full bg-sky-500" />
                    <div>
                      <span className="font-mono-data font-bold block text-[var(--text-primary)]">{inProgressProposals}</span>
                      <span className="text-[10px] text-[var(--text-tertiary)]">In Progress</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--surface-3)]" />
                    <div>
                      <span className="font-mono-data font-bold block text-[var(--text-primary)]">{totalProposals}</span>
                      <span className="text-[10px] text-[var(--text-tertiary)]">Total Created</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* List of research portfolio papers */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4 lg:col-span-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Research Portfolio</h3>

              {userProposals.length === 0 ? (
                <div className="p-8 text-center bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)]">
                  <p className="text-xs text-[var(--text-secondary)]">No research papers or proposals created yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {userProposals.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => navigate(`/proposals/${p.id}`)}
                      className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] hover:border-[var(--tangelo-500)] transition-colors cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono-data text-[var(--tangelo-500)] font-bold">
                          {p.id} • {p.category}
                        </span>
                        <span className="font-mono-data text-[var(--text-tertiary)]">{formatDate(p.submittedAt || p.createdAt)}</span>
                      </div>
                      <h4 className="text-sm font-bold text-[var(--text-primary)]">{p.title}</h4>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{p.problemStatement}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: QUIZ ASSESSMENTS */}
        {activeTab === "quizzes" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Summary Metrics */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-6 lg:col-span-1">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Quiz Assessment Record</h3>
                <p className="text-[11px] text-[var(--text-secondary)]">Performance on technical verification quizzes</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-center font-mono-data">
                  <div className="text-[10px] uppercase text-[var(--text-tertiary)] font-bold">Average Passing Rate</div>
                  <div className="text-3xl font-bold text-[var(--tangelo-500)]">{Math.round(quizPassRate)}%</div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                    {passedQuizzes} of {totalQuizzesTaken} passed
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-center font-mono-data">
                  <div className="text-[10px] uppercase text-[var(--text-tertiary)] font-bold">Total Boost Points Earned</div>
                  <div className="text-3xl font-bold text-[var(--status-success)]">+{totalBoostEarned.toFixed(1)}</div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-1">applied directly to competency metrics</div>
                </div>
              </div>
            </div>

            {/* Right: Assessment Records Log */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4 lg:col-span-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Assessment Submission History</h3>

              {userSubmissions.length === 0 ? (
                <div className="p-8 text-center bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] space-y-2">
                  <AlertCircle className="h-8 w-8 mx-auto text-amber-500/80" />
                  <p>
                    No quiz submissions registered yet. Complete a quiz linked from a presentation or a peer session to verify competencies.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {userSubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-data text-xs text-[var(--tangelo-500)] font-bold">{sub.quizId}</span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              sub.passed
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25"
                                : "bg-red-500/10 text-red-400 border border-red-500/25"
                            }`}
                          >
                            {sub.passed ? "Passed" : "Did Not Pass"}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-tertiary)] font-mono-data">Submitted on {formatDate(sub.submittedAt)}</p>
                      </div>

                      <div className="text-right font-mono-data">
                        <div className="text-lg font-black text-[var(--text-primary)]">{sub.scorePercent}%</div>
                        <div className="text-[10px] text-[var(--status-success)]">+{sub.competencyBoostEarned} pts boost</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: COLLEAGUE FEEDBACK */}
        {activeTab === "feedback" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sentiment / Rating breakdown */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-6 lg:col-span-1">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">Peer Mastery Rating Share</h3>
                <p className="text-[11px] text-[var(--text-secondary)]">Colleagues' qualitative capability evaluation</p>
              </div>

              <div className="space-y-3 font-mono-data text-xs">
                {[
                  { key: "expert", label: "Expert", color: "bg-emerald-500", val: feedbackRatingsCount.expert },
                  { key: "proficient", label: "Proficient", color: "bg-sky-500", val: feedbackRatingsCount.proficient },
                  { key: "developing", label: "Developing", color: "bg-amber-500", val: feedbackRatingsCount.developing },
                  { key: "needs_work", label: "Needs Work", color: "bg-red-500", val: feedbackRatingsCount.needs_work },
                ].map((item) => {
                  const share = totalFeedbackCount > 0 ? (item.val / totalFeedbackCount) * 100 : 0;
                  return (
                    <div key={item.key} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <div className="flex items-center gap-1.5 font-sans">
                          <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                          <span className="text-[var(--text-secondary)]">{item.label}</span>
                        </div>
                        <span className="font-bold text-[var(--text-primary)]">
                          {item.val} ({Math.round(share)}%)
                        </span>
                      </div>
                      <div className="w-full bg-[var(--surface-3)] h-1.5 rounded-full overflow-hidden">
                        <div className={`${item.color} h-full rounded-full`} style={{ width: `${share}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Qualitative Feedback Cards */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4 lg:col-span-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Verified Colleague Logs & Critiques</h3>

              {userFeedbacks.length === 0 ? (
                <div className="p-8 text-center bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] space-y-2">
                  <MessageSquare className="h-8 w-8 mx-auto text-amber-500/80" />
                  <p>No colleague peer feedback sessions recorded yet for your presentations.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userFeedbacks.map((fb) => (
                    <div key={fb.id} className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-[var(--text-primary)]">
                          {fb.isAnonymous ? "Anonymous Colleague" : fb.userName}
                        </span>
                        <span className="font-mono-data text-[10px] text-[var(--text-tertiary)]">{formatDate(fb.createdAt)}</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs border-t border-[var(--border-subtle)]/50 pt-2">
                        <div>
                          <span className="font-bold text-[var(--text-primary)] block mb-1">What went well:</span>
                          <p className="text-[var(--text-secondary)] leading-relaxed italic">"{fb.clearAspects}"</p>
                        </div>
                        <div>
                          <span className="font-bold text-[var(--text-primary)] block mb-1">Suggestions for improvement:</span>
                          <p className="text-[var(--text-secondary)] leading-relaxed italic">"{fb.improvementAspects}"</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Comprehensive Export JSON Modal for External AI Visualization */}
      <ExportJsonModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        user={user}
        proposals={proposals}
        presentations={presentations}
        quizzes={quizzes}
        quizSubmissions={quizSubmissions}
        peerFeedbacks={peerFeedbacks}
        competency={competency}
        onToast={addToast}
      />
    </div>
  );
};
