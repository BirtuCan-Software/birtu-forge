import { FC, useState } from "react";
import {
  FileJson,
  Download,
  Copy,
  Check,
  X,
  Sparkles,
  BrainCircuit,
  FileText,
  Video,
  Award,
  Layers,
  HelpCircle,
  Code
} from "lucide-react";
import {
  UserSummary,
  Proposal,
  Presentation,
  Quiz,
  QuizSubmission,
  PeerFeedback,
  CompetencyRecord,
} from "../../types";

interface ExportJsonModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserSummary;
  proposals: Proposal[];
  presentations: Presentation[];
  quizzes: Quiz[];
  quizSubmissions: QuizSubmission[];
  peerFeedbacks: PeerFeedback[];
  competency: CompetencyRecord | null;
  onToast?: (type: "success" | "error" | "info" | "warning", msg: string) => void;
}

export const ExportJsonModal: FC<ExportJsonModalProps> = ({
  isOpen,
  onClose,
  user,
  proposals,
  presentations,
  quizzes,
  quizSubmissions,
  peerFeedbacks,
  competency,
  onToast,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"preview" | "prompts">("preview");

  if (!isOpen) return null;

  // Filter user specific data
  const userProposals = proposals.filter((p) => p.owner?.id === user.id);
  const userProposalIds = new Set(userProposals.map((p) => p.id));

  const userPresentations = presentations.filter(
    (pres) => pres.presenter?.id === user.id || userProposalIds.has(pres.proposalId)
  );
  const userPresentationIds = new Set(userPresentations.map((pr) => pr.id));

  const userQuizzes = quizzes.filter((q) => userPresentationIds.has(q.presentationId));
  const userQuizSubmissions = quizSubmissions.filter((s) => s.userId === user.id);
  const userPeerFeedbacks = peerFeedbacks.filter(
    (f) => f.userId === user.id || userPresentationIds.has(f.presentationId)
  );

  // Construct comprehensive AI-ready JSON payload
  const exportPayload = {
    $schema: "https://schema.birtucan.ai/v1/research-presentation-export.json",
    metadata: {
      exportedAt: new Date().toISOString(),
      exportVersion: "1.0.0",
      platform: "Birtucan Technical Research & Competency Engine",
      exportPurpose:
        "Comprehensive Research & Presentation Dataset for AI Analytics, Knowledge Graph, and Chart Visualization",
      instructionsForAI:
        `This JSON dataset contains structured research proposals, deliverables, scheduled presentations, peer reviews, quiz performance metrics, and 16-domain technical competency ratings for ${user.name}. Use this payload to generate milestone timelines, competency radar/bar charts, deliverable status matrices, peer feedback sentiment analysis, and research topic knowledge graphs.`,
    },
    userProfile: {
      id: user.id,
      name: user.name,
      email: user.email,
      title: user.title,
      roles: user.roles || [user.role],
    },
    competencyMatrix: competency
      ? {
          overallScore: competency.overallScore,
          updatedAt: competency.updatedAt,
          categoriesCount: competency.categories.length,
          categories: competency.categories.map((cat) => ({
            categoryName: cat.category,
            score: cat.score,
            level: cat.level,
            trendDelta: cat.trend,
            researchContribution: cat.researchContribution,
            quizContribution: cat.quizContribution,
            evidenceCount: cat.evidenceCount,
          })),
        }
      : null,
    summaryMetrics: {
      totalProposalsSubmitted: userProposals.length,
      proposalsByStatus: {
        draft: userProposals.filter((p) => p.status === "draft").length,
        pending_review: userProposals.filter((p) => p.status === "pending_review").length,
        approved: userProposals.filter((p) => p.status === "approved").length,
        in_progress: userProposals.filter((p) => p.status === "in_progress").length,
        presentation_scheduled: userProposals.filter((p) => p.status === "presentation_scheduled").length,
        completed: userProposals.filter((p) => p.status === "completed").length,
        rejected: userProposals.filter((p) => p.status === "rejected").length,
      },
      totalPresentations: userPresentations.length,
      presentationsByStatus: {
        scheduled: userPresentations.filter((pr) => pr.status === "scheduled").length,
        live: userPresentations.filter((pr) => pr.status === "live").length,
        completed: userPresentations.filter((pr) => pr.status === "completed").length,
      },
      totalDeliverablesTracked: userProposals.reduce((acc, p) => acc + (p.deliverables?.length || 0), 0),
      totalQuizAssessmentsTaken: userQuizSubmissions.length,
      averageQuizScorePercent:
        userQuizSubmissions.length > 0
          ? Math.round(
              userQuizSubmissions.reduce((acc, s) => acc + s.scorePercent, 0) / userQuizSubmissions.length
            )
          : 0,
      totalPeerFeedbackReceived: userPeerFeedbacks.length,
    },
    proposals: userProposals.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      difficulty: p.difficulty,
      tags: p.tags,
      status: p.status,
      progressPercent: p.progressPercent,
      timeEstimate: p.timeEstimate,
      targetCompletionDate: p.targetCompletionDate,
      presentationDurationMinutes: p.presentationDurationMinutes,
      problemStatement: p.problemStatement,
      expectedOutcomes: p.expectedOutcomes,
      scope: p.scope,
      outOfScope: p.outOfScope || null,
      createdAt: p.createdAt,
      submittedAt: p.submittedAt || null,
      updatedAt: p.updatedAt,
      reviewer: p.reviewer ? { id: p.reviewer.id, name: p.reviewer.name, title: p.reviewer.title } : null,
      reviewFeedback: p.reviewFeedback || null,
      extension: p.extension || null,
      deliverables: (p.deliverables || []).map((d) => ({
        id: d.id,
        title: d.title,
        type: d.type,
        requirement: d.requirement,
        dueDate: d.dueDate,
        status: d.status,
        description: d.description || null,
        versionsCount: d.versions?.length || 0,
        latestVersionNotes: d.currentVersion?.notes || null,
        latestVersionSubmittedAt: d.currentVersion?.submittedAt || null,
        reviewerNotes: d.reviewerNotes || null,
      })),
      resources: (p.resources || []).map((r) => ({
        id: r.id,
        title: r.title,
        url: r.url,
        type: r.type,
        notes: r.notes || null,
      })),
      activityHistorySummary: (p.activityHistory || []).map((a) => ({
        timestamp: a.timestamp,
        actorName: a.actor?.name,
        action: a.action,
        note: a.note || null,
      })),
    })),
    presentations: userPresentations.map((pr) => {
      const linkedProposal = userProposals.find((p) => p.id === pr.proposalId);
      return {
        id: pr.id,
        proposalId: pr.proposalId,
        linkedProposalTitle: linkedProposal?.title || pr.title,
        title: pr.title,
        category: pr.category,
        status: pr.status,
        startsAt: pr.startsAt,
        durationMinutes: pr.durationMinutes,
        timezone: pr.timezone,
        locationType: pr.locationType,
        location: pr.location || null,
        meetingUrl: pr.meetingUrl || null,
        capacity: pr.capacity || null,
        attendeeCount: pr.attendeeCount,
        recordingUrl: pr.recordingUrl || null,
        agenda: (pr.agenda || []).map((a) => ({
          title: a.title,
          durationMinutes: a.durationMinutes,
          completed: a.completed,
          description: a.description,
        })),
        resources: (pr.resources || []).map((r) => ({
          title: r.title,
          url: r.url,
          type: r.type,
        })),
      };
    }),
    quizzesAndAssessments: {
      quizzesForUserPresentations: userQuizzes.map((q) => ({
        id: q.id,
        presentationId: q.presentationId,
        title: q.title,
        category: q.category,
        status: q.status,
        questionCount: q.questions?.length || 0,
        passingScorePercent: q.passingScorePercent,
        timeLimitMinutes: q.timeLimitMinutes || null,
      })),
      userQuizSubmissions: userQuizSubmissions.map((s) => ({
        id: s.id,
        quizId: s.quizId,
        scorePercent: s.scorePercent,
        passed: s.passed,
        submittedAt: s.submittedAt,
        competencyBoostEarned: s.competencyBoostEarned,
      })),
    },
    peerFeedbackSummary: userPeerFeedbacks.map((f) => ({
      id: f.id,
      presentationId: f.presentationId,
      masteryRating: f.masteryRating,
      clearAspects: f.clearAspects,
      improvementAspects: f.improvementAspects,
      nextTopics: f.nextTopics,
      isAnonymous: f.isAnonymous,
      createdAt: f.createdAt,
    })),
  };

  const jsonString = JSON.stringify(exportPayload, null, 2);

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const sanitizedName = user.name.toLowerCase().replace(/[^a-z0-0]/g, "_");
    const dateStr = new Date().toISOString().split("T")[0];
    link.href = url;
    link.download = `birtucan_research_presentation_data_${sanitizedName}_${dateStr}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (onToast) {
      onToast("success", "AI-ready Proposal & Presentation JSON downloaded!");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    if (onToast) {
      onToast("info", "JSON copied to clipboard!");
    }
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl w-full max-w-3xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[var(--tangelo-500)]/15 border border-[var(--tangelo-500)]/30 flex items-center justify-center text-[var(--tangelo-500)] shrink-0">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                Export AI-Ready Research & Presentation JSON
                <span className="text-[10px] font-mono-data px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/30">
                  Comprehensive Schema
                </span>
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Structured dataset ready for external AI visualizers, LLM prompts, and knowledge graphs.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Included Data Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-[var(--surface-2)]/30 border-b border-[var(--border-subtle)] px-6">
          <div className="flex items-center gap-2 text-xs text-[var(--text-primary)] font-medium">
            <FileText className="h-4 w-4 text-[var(--tangelo-500)] shrink-0" />
            <span>
              <strong>{userProposals.length}</strong> Proposals
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--text-primary)] font-medium">
            <Video className="h-4 w-4 text-indigo-400 shrink-0" />
            <span>
              <strong>{userPresentations.length}</strong> Presentations
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--text-primary)] font-medium">
            <Award className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>
              <strong>{competency?.categories.length || 0}</strong> Competencies
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--text-primary)] font-medium">
            <Layers className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              <strong>{userPeerFeedbacks.length}</strong> Peer Reviews
            </span>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-[var(--border-subtle)] px-6 bg-[var(--surface-1)]">
          <button
            onClick={() => setActiveTab("preview")}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === "preview"
                ? "border-[var(--tangelo-500)] text-[var(--tangelo-500)]"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <FileJson className="h-4 w-4" />
            JSON Preview
          </button>
          <button
            onClick={() => setActiveTab("prompts")}
            className={`px-4 py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === "prompts"
                ? "border-[var(--tangelo-500)] text-[var(--tangelo-500)]"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            External AI Prompt Guide
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 max-h-[50vh]">
          {activeTab === "preview" ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] font-mono-data">
                <span>Format: Valid JSON (Schema v1.0.0)</span>
                <span>Size: ~{(jsonString.length / 1024).toFixed(1)} KB</span>
              </div>
              <div className="relative rounded-xl border border-[var(--border-strong)] bg-slate-950 p-4 font-mono text-[11px] text-emerald-400 overflow-x-auto max-h-[380px] shadow-inner leading-relaxed select-all">
                <pre>{jsonString}</pre>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs text-[var(--text-secondary)]">
              <div className="p-4 rounded-xl bg-[var(--tangelo-500)]/10 border border-[var(--tangelo-500)]/30 space-y-2">
                <h4 className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <BrainCircuit className="h-4 w-4 text-[var(--tangelo-500)]" />
                  How to use this export with Gemini, Claude, or ChatGPT:
                </h4>
                <ol className="list-decimal list-inside space-y-1.5 text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  <li>Download or copy the JSON payload using the buttons below.</li>
                  <li>Upload or paste the JSON into your external AI assistant (e.g. Gemini Advanced, Claude 3.5 Sonnet, ChatGPT Code Interpreter).</li>
                  <li>Use one of the sample prompt templates below to build custom graphs, skill trees, or executive summaries.</li>
                </ol>
              </div>

              <div className="space-y-3">
                <h5 className="font-bold text-[var(--text-primary)] text-xs">Suggested Prompts for Visualization:</h5>

                <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--text-primary)] text-[11px]">1. Skill Matrix & Competency Radar Chart</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `Please parse the attached JSON dataset for ${user.name}. Generate a Markdown table summarizing the top 5 technical competencies, and output a Mermaid.js or Chart.js config for a Competency Radar Chart comparing research vs quiz contributions.`
                        );
                        if (onToast) onToast("info", "Prompt copied to clipboard!");
                      }}
                      className="text-[10px] font-semibold text-[var(--tangelo-500)] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="h-3 w-3" /> Copy Prompt
                    </button>
                  </div>
                  <p className="text-[11px] font-mono-data text-[var(--text-secondary)] bg-[var(--surface-1)] p-2 rounded-lg border border-[var(--border-subtle)]">
                    "Please parse the attached JSON dataset for {user.name}. Generate a Markdown table summarizing the top 5 technical competencies, and output a Mermaid.js or Chart.js config for a Competency Radar Chart."
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[var(--text-primary)] text-[11px]">2. Research Timeline & Deliverables Gantt Chart</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `Analyze the proposals and presentations array in this JSON. Create a Mermaid Gantt chart showing proposal target completion dates, presentation schedules, and deliverable review milestones.`
                        );
                        if (onToast) onToast("info", "Prompt copied to clipboard!");
                      }}
                      className="text-[10px] font-semibold text-[var(--tangelo-500)] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="h-3 w-3" /> Copy Prompt
                    </button>
                  </div>
                  <p className="text-[11px] font-mono-data text-[var(--text-secondary)] bg-[var(--surface-1)] p-2 rounded-lg border border-[var(--border-subtle)]">
                    "Analyze the proposals and presentations array in this JSON. Create a Mermaid Gantt chart showing proposal target completion dates, presentation schedules, and deliverable review milestones."
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--surface-2)]/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer flex items-center gap-2"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied JSON!" : "Copy JSON"}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--text-secondary)] transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={handleDownload}
              className="px-5 py-2 rounded-xl bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-xs font-bold text-[var(--text-on-tangelo)] shadow-md transition-colors cursor-pointer flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download JSON File
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
