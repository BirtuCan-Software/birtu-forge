import { FC, useEffect, useState } from "react";
import { Save, Send, Plus, Trash2, AlertCircle, CheckSquare, ArrowLeft, Sparkles, HelpCircle, Wand2, RotateCcw, Loader2, Clipboard } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { TechnicalCategory, Difficulty, DeliverableType, ResourceItem, Deliverable } from "../../types";
import { TECHNICAL_CATEGORIES } from "../../constants";

const DIFFICULTIES: Difficulty[] = ["introductory", "intermediate", "advanced", "expert"];
const DELIVERABLE_TYPES: DeliverableType[] = [
  "presentation_slides",
  "written_document",
  "audio_recording",
  "code_repository",
  "working_prototype",
  "cheat_sheet",
  "performance_benchmark",
  "other",
];

const normalizeResourceUrl = (value: unknown): string => {
  const raw = String(value ?? "").trim();
  const urlMatch = raw.match(/https?:\/\/[^\s\])>]+/i);

  return (urlMatch?.[0] ?? raw).trim();
};

const PROPOSAL_JSON_PROMPT = `Format this technical research proposal idea as ONLY valid JSON using this exact shape:
{
  "title": "160 characters or less",
  "category": "Engineering",
  "difficulty": "intermediate",
  "tags": ["Performance", "Caching"],
  "problemStatement": "Clear problem or research goal",
  "expectedOutcomes": ["Outcome one", "Outcome two"],
  "scope": "What is included",
  "outOfScope": "What is excluded",
  "timeEstimate": "20 hours",
  "targetCompletionDate": "2026-09-30",
  "presentationDurationMinutes": 30,
  "resources": [
    { "title": "Core Specification", "url": "https://example.com/spec", "type": "document", "notes": "Optional notes" }
  ],
  "deliverables": [
    { "title": "Presentation Slides", "type": "presentation_slides", "requirement": "mandatory", "description": "Findings deck", "dueDate": "2026-09-30", "status": "not_started" },
    { "title": "Written Report", "type": "written_document", "requirement": "mandatory", "description": "Final report", "dueDate": "2026-09-30", "status": "not_started" }
  ]
}

Allowed category values: ${TECHNICAL_CATEGORIES.join(", ")}.
Allowed difficulty values: introductory, intermediate, advanced, expert.
Allowed deliverable type values: presentation_slides, written_document, audio_recording, code_repository, working_prototype, cheat_sheet, performance_benchmark, other.
Allowed requirement values: mandatory, optional.
Return JSON only.`;

export const ProposalCreate: FC = () => {
  const { currentUser, createProposal, submitProposal, navigate, addToast, users, isRouteDataLoading, startProposalTour } = useAppStore();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TechnicalCategory>("Engineering");
  const [difficulty, setDifficulty] = useState<Difficulty>("intermediate");
  const [tagInput, setTagInput] = useState("Performance, Optimization");
  const [problemStatement, setProblemStatement] = useState("");
  const [outcomes, setOutcomes] = useState<string>("Page speed benchmark report\nReusable caching configuration guide");
  const [scope, setScope] = useState("");
  const [outOfScope, setOutOfScope] = useState("");
  const [timeEstimate, setTimeEstimate] = useState("20 hours");
  const [targetCompletionDate, setTargetCompletionDate] = useState("2026-09-30");
  const [presentationDurationMinutes, setPresentationDurationMinutes] = useState<number>(30);

  const reviewers = users.filter((u) => u.role === "admin");
  const [selectedReviewerId, setSelectedReviewerId] = useState(reviewers[0]?.id || "");

  useEffect(() => {
    if (!selectedReviewerId && reviewers[0]) {
      setSelectedReviewerId(reviewers[0].id);
    }
  }, [reviewers, selectedReviewerId]);

  const [resources, setResources] = useState<Array<Omit<ResourceItem, "id">>>([]);

  const [deliverables, setDeliverables] = useState<Array<Pick<Deliverable, "title" | "type" | "requirement"> & Partial<Pick<Deliverable, "description" | "dueDate" | "status">>>>([
    { title: "Performance Research Report", type: "written_document", requirement: "mandatory" },
    { title: "Team Presentation Slides", type: "presentation_slides", requirement: "mandatory" },
  ]);

  const [policyConfirmed, setPolicyConfirmed] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [isAutoFilled, setIsAutoFilled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [jsonInput, setJsonInput] = useState("");

  const handleAddResource = () => {
    setResources([...resources, { title: "", url: "", type: "document" }]);
  };

  const handleRemoveResource = (index: number) => {
    setResources(resources.filter((_, i) => i !== index));
  };

  const handleAddDeliverable = () => {
    setDeliverables([...deliverables, { title: "", type: "code_repository", requirement: "optional" }]);
  };

  const handleRemoveDeliverable = (index: number) => {
    setDeliverables(deliverables.filter((_, i) => i !== index));
  };

  const handleAutoFillSample = () => {
    setTitle("Web Application Performance & Caching Optimization");
    setCategory("Engineering");
    setDifficulty("intermediate");
    setTagInput("Performance, Caching, Optimization, Web");
    setProblemStatement(
      "Page load times on mobile devices currently exceed 3 seconds, resulting in reduced user engagement and slower dashboard rendering."
    );
    setOutcomes(
      "Comprehensive page speed analysis report\nReusable image compression & lazy loading utility\nUpdated team guidelines for browser caching"
    );
    setScope(
      "Covers front-end asset bundling, image compression, browser caching headers, and lazy loading components."
    );
    setOutOfScope(
      "Database server migrations, back-end re-architecture, or hosting vendor changes."
    );
    setTimeEstimate("20 hours");
    setTargetCompletionDate("2026-09-30");
    setPresentationDurationMinutes(30);
    setDeliverables([
      { title: "Performance Optimization Presentation Slides", type: "presentation_slides", requirement: "mandatory" },
      { title: "Web Caching Guidelines Report", type: "written_document", requirement: "mandatory" },
      { title: "Asset Bundling Sample Code", type: "code_repository", requirement: "optional" },
    ]);
    setPolicyConfirmed(true);
    setIsAutoFilled(true);
    addToast("info", "Sample proposal auto-filled! Review fields and click Submit for Review.");
  };

  const handleCopyJsonPrompt = async () => {
    await navigator.clipboard.writeText(PROPOSAL_JSON_PROMPT);
    addToast("success", "JSON prompt copied.");
  };

  const handleParseJson = () => {
    let data: any;
    try {
      data = JSON.parse(jsonInput);
    } catch {
      addToast("error", "Paste valid JSON before parsing.");
      return;
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      addToast("error", "Proposal JSON must be an object.");
      return;
    }
    if (data.category && !TECHNICAL_CATEGORIES.includes(data.category)) {
      addToast("error", "JSON category must match one of the allowed categories.");
      return;
    }
    if (data.difficulty && !DIFFICULTIES.includes(data.difficulty)) {
      addToast("error", "JSON difficulty must be introductory, intermediate, advanced, or expert.");
      return;
    }

    const parsedDeliverables = Array.isArray(data.deliverables)
      ? data.deliverables
          .filter((d: any) => d?.title)
          .map((d: any) => ({
            title: String(d.title),
            type: DELIVERABLE_TYPES.includes(d.type) ? d.type : "written_document",
            requirement: d.requirement === "optional" ? "optional" : "mandatory",
            description: d.description === undefined ? undefined : String(d.description),
            dueDate: d.dueDate === undefined ? undefined : String(d.dueDate),
            status: d.status,
          }))
      : [];
    const parsedResources = Array.isArray(data.resources)
      ? data.resources
          .filter((r: any) => r?.title && r?.url)
          .map((r: any) => ({
            title: String(r.title),
            url: normalizeResourceUrl(r.url),
            type: ["document", "repo", "paper", "video", "article"].includes(r.type) ? r.type : "document",
            notes: r.notes === undefined ? undefined : String(r.notes),
          }))
      : [];

    if (data.title !== undefined) setTitle(String(data.title).slice(0, 160));
    if (data.category) setCategory(data.category);
    if (data.difficulty) setDifficulty(data.difficulty);
    if (data.tags !== undefined) setTagInput(Array.isArray(data.tags) ? data.tags.map(String).join(", ") : String(data.tags));
    if (data.problemStatement !== undefined) setProblemStatement(String(data.problemStatement));
    if (data.expectedOutcomes !== undefined) setOutcomes(Array.isArray(data.expectedOutcomes) ? data.expectedOutcomes.map(String).join("\n") : String(data.expectedOutcomes));
    if (data.scope !== undefined) setScope(String(data.scope));
    if (data.outOfScope !== undefined) setOutOfScope(String(data.outOfScope));
    if (data.timeEstimate !== undefined) setTimeEstimate(String(data.timeEstimate));
    if (data.targetCompletionDate !== undefined) setTargetCompletionDate(String(data.targetCompletionDate));
    if (data.presentationDurationMinutes !== undefined) setPresentationDurationMinutes(Number(data.presentationDurationMinutes) || 30);
    if (data.reviewerId && reviewers.some((reviewer) => reviewer.id === data.reviewerId)) setSelectedReviewerId(data.reviewerId);
    if (data.resources !== undefined) setResources(parsedResources);
    if (parsedDeliverables.length) setDeliverables(parsedDeliverables);
    setIsAutoFilled(true);
    addToast("success", "Proposal JSON parsed into the form.");
  };

  const handleResetForm = () => {
    setTitle("");
    setCategory("Engineering");
    setDifficulty("intermediate");
    setTagInput("");
    setProblemStatement("");
    setOutcomes("");
    setScope("");
    setOutOfScope("");
    setTimeEstimate("20 hours");
    setTargetCompletionDate("2026-09-30");
    setPresentationDurationMinutes(30);
    setDeliverables([
      { title: "", type: "presentation_slides", requirement: "mandatory" },
    ]);
    setResources([]);
    setPolicyConfirmed(false);
    setIsAutoFilled(false);
    addToast("info", "Proposal form reset to blank defaults.");
  };

  const validate = (): string | null => {
    if (!title.trim()) return "Title is required.";
    if (title.length > 160) return "Title must be 160 characters or less.";
    if (!problemStatement.trim()) return "Problem statement is required.";
    if (!scope.trim()) return "Scope is required.";

    const hasMandatory = deliverables.some(
      (d) => d.requirement === "mandatory" && (d.type === "presentation_slides" || d.type === "written_document")
    );
    if (!hasMandatory) {
      return "Add at least one mandatory deliverable: Presentation Slides or Written Document.";
    }

    if (!selectedReviewerId) return "Reviewer selection is required.";
    if (!policyConfirmed) return "You must confirm technical compliance policy checkbox.";

    return null;
  };

  const handleSaveDraft = async () => {
    if (isSubmitting) return;
    const err = validate();
    if (err && !title.trim()) {
      addToast("error", err);
      return;
    }

    setIsSubmitting(true);
    try {
      const reviewer = users.find((u) => u.id === selectedReviewerId);
      const tags = tagInput.split(",").map((t) => t.trim()).filter(Boolean);
      const normalizedResources = resources.map((resource) => ({
        ...resource,
        url: normalizeResourceUrl(resource.url),
      }));

      const prop = await createProposal({
        title,
        category,
        difficulty,
        tags,
        problemStatement,
        expectedOutcomes: outcomes.split("\n").filter(Boolean),
        scope,
        outOfScope,
        timeEstimate,
        targetCompletionDate,
        presentationDurationMinutes,
        reviewer,
        resources: normalizedResources,
        deliverables,
        status: "draft",
      });

      navigate(`/proposals/${prop.id}`);
    } catch {
      // Error toast is handled by the store action.
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    const err = validate();
    if (err) {
      addToast("error", err);
      return;
    }

    setIsSubmitting(true);
    try {
      const reviewer = users.find((u) => u.id === selectedReviewerId);
      const tags = tagInput.split(",").map((t) => t.trim()).filter(Boolean);
      const normalizedResources = resources.map((resource) => ({
        ...resource,
        url: normalizeResourceUrl(resource.url),
      }));

      const prop = await createProposal({
        title,
        category,
        difficulty,
        tags,
        problemStatement,
        expectedOutcomes: outcomes.split("\n").filter(Boolean),
        scope,
        outOfScope,
        timeEstimate,
        targetCompletionDate,
        presentationDurationMinutes,
        reviewer,
        resources: normalizedResources,
        deliverables,
        status: "pending_review",
      });

      const submitted = await submitProposal(prop.id);
      navigate(`/proposals/${submitted.id}`);
    } catch {
      // Error toast is handled by the store action.
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-4 sm:space-y-6 pb-6 px-0.5 sm:px-0">
      {/* Top Navigation Row */}
      <div className="flex items-center justify-between gap-3 bg-[var(--surface-1)] p-3 sm:p-4 rounded-xl border border-[var(--border-subtle)] shadow-xs">
        <button
          onClick={() => navigate("/proposals")}
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Proposals
        </button>

        <button
          onClick={handleSaveDraft}
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] hover:bg-[var(--surface-3)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
        >
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Draft
        </button>
      </div>

      {/* Page Heading Section (Separate Line) */}
      <div className="border-b border-[var(--border-subtle)] pb-4 sm:pb-6">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Create Technical Research Proposal
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Submit peer-reviewed proposals for continuous engineering competence validation.
        </p>
      </div>

      {/* Tour & Auto-fill Helper Banner for Newcomers */}
      <div className="bg-gradient-to-r from-[var(--tangelo-500)]/15 via-[var(--surface-1)] to-[var(--surface-1)] border border-[var(--tangelo-500)]/30 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-[var(--tangelo-500)]/20 text-[var(--tangelo-500)] flex items-center justify-center shrink-0 border border-[var(--tangelo-500)]/40">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-2">
              New to Submitting Proposals?
            </h3>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Take the guided 5-step tour or auto-fill a sample proposal to get started quickly.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            onClick={() => startProposalTour()}
            className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[var(--tangelo-500)]" />
            Guided Tour
          </button>
          {isAutoFilled ? (
            <button
              onClick={handleResetForm}
              className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border-strong)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
              Reset Form
            </button>
          ) : (
            <button
              onClick={handleAutoFillSample}
              className="flex-1 sm:flex-initial px-3 py-1.5 rounded-lg bg-[var(--tangelo-500)]/20 hover:bg-[var(--tangelo-500)]/30 border border-[var(--tangelo-500)]/40 text-xs font-bold text-[var(--tangelo-500)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Auto-fill Sample
            </button>
          )}
        </div>
      </div>

      <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-xl p-3.5 sm:p-4 space-y-3 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold text-[var(--text-primary)]">Fill from JSON</h2>
            <p className="text-[11px] text-[var(--text-secondary)]">Copy the prompt, generate JSON, paste it here, then parse.</p>
          </div>
          <button
            type="button"
            onClick={handleCopyJsonPrompt}
            className="px-3 py-1.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Clipboard className="h-3.5 w-3.5 text-[var(--tangelo-500)]" />
            Copy JSON Prompt
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            rows={4}
            placeholder='{"title":"...","category":"Engineering","difficulty":"intermediate"}'
            className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] focus:border-[var(--tangelo-500)] p-3 text-xs text-[var(--text-primary)] outline-none font-mono-data"
          />
          <button
            type="button"
            onClick={handleParseJson}
            className="sm:w-28 px-4 py-2 rounded-lg bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-xs font-bold text-[var(--text-on-tangelo)] transition-colors cursor-pointer"
          >
            Parse
          </button>
        </div>
      </div>

      {/* Form Card Container */}
      <div className="space-y-6 sm:space-y-8 bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl p-3.5 sm:p-8 shadow-xs">
        {/* A. Core Information */}
        <div className="space-y-4">
          <h2 className="text-sm font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
            A. Core Metadata
          </h2>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--text-primary)]">
              Proposal Title <span className="text-[var(--status-danger)]">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Web Application Performance & Caching Optimization"
              className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] focus:border-[var(--tangelo-500)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
              maxLength={160}
            />
            <div className="flex justify-between text-[10px] text-[var(--text-tertiary)] font-mono-data">
              <span>Maximum 160 characters</span>
              <span>{title.length}/160</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--text-primary)]">
                Technical Category <span className="text-[var(--status-danger)]">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TechnicalCategory)}
                className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
              >
                {TECHNICAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--text-primary)]">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
              >
                <option value="introductory">Introductory</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--text-primary)]">
              Tags (comma separated, 1-8 tags)
            </label>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="Performance, Caching, Web, Optimization"
              className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>
        </div>

        {/* B. Research Definition */}
        <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
          <h2 className="text-sm font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
            B. Research Definition
          </h2>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--text-primary)]">
              Problem Statement <span className="text-[var(--status-danger)]">*</span>
            </label>
            <textarea
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              rows={3}
              placeholder="Describe the problem, goal, or technical idea you want to research..."
              className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] focus:border-[var(--tangelo-500)] p-3 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--text-primary)]">
              Expected Outcomes (one per line)
            </label>
            <textarea
              value={outcomes}
              onChange={(e) => setOutcomes(e.target.value)}
              rows={3}
              placeholder="Page speed benchmark report&#10;Reusable caching configuration guide"
              className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-3 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--text-primary)]">
                In Scope <span className="text-[var(--status-danger)]">*</span>
              </label>
              <textarea
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                rows={2}
                placeholder="Covers web performance, image compression, and caching headers..."
                className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-3 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--text-primary)]">Out of Scope</label>
              <textarea
                value={outOfScope}
                onChange={(e) => setOutOfScope(e.target.value)}
                rows={2}
                placeholder="Database server migrations or cloud vendor changes..."
                className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-3 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
          </div>
        </div>

        {/* C. Deliverable Plan */}
        <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
              C. Deliverable Plan
            </h2>
            <button
              onClick={handleAddDeliverable}
              className="text-xs font-bold text-[var(--tangelo-500)] hover:underline flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> Add Deliverable
            </button>
          </div>

          <div className="space-y-3">
            {deliverables.map((del, idx) => (
              <div key={idx} className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] flex flex-col sm:flex-row sm:items-center gap-3">
                <input
                  type="text"
                  value={del.title}
                  onChange={(e) => {
                    const next = [...deliverables];
                    next[idx].title = e.target.value;
                    setDeliverables(next);
                  }}
                  placeholder="Deliverable Title"
                  className="w-full sm:flex-1 bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none min-w-0"
                />

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <select
                    value={del.type}
                    onChange={(e) => {
                      const next = [...deliverables];
                      next[idx].type = e.target.value as DeliverableType;
                      setDeliverables(next);
                    }}
                    className="flex-1 sm:flex-initial bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none min-w-0"
                  >
                    <option value="presentation_slides">Presentation Slides</option>
                    <option value="written_document">Written Document</option>
                    <option value="audio_recording">Audio Recording</option>
                    <option value="code_repository">Code Repository</option>
                    <option value="working_prototype">Working Prototype</option>
                    <option value="cheat_sheet">Cheat Sheet</option>
                    <option value="performance_benchmark">Performance Benchmark</option>
                    <option value="other">Other</option>
                  </select>

                  <select
                    value={del.requirement}
                    onChange={(e) => {
                      const next = [...deliverables];
                      next[idx].requirement = e.target.value as any;
                      setDeliverables(next);
                    }}
                    className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-primary)] outline-none"
                  >
                    <option value="mandatory">Mandatory</option>
                    <option value="optional">Optional</option>
                  </select>

                  <button
                    onClick={() => handleRemoveDeliverable(idx)}
                    className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--status-danger)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* D. Reviewer & Presentation Parameters */}
        <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
          <h2 className="text-sm font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
            D. Reviewer & Presentation
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--text-primary)]">
                Assigned Reviewer <span className="text-[var(--status-danger)]">*</span>
              </label>
              {isRouteDataLoading ? (
                <LoadingSkeleton type="row" count={1} />
              ) : (
                <select
                  value={selectedReviewerId}
                  onChange={(e) => setSelectedReviewerId(e.target.value)}
                  className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
                >
                  {reviewers.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.title})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--text-primary)]">Target Date</label>
              <input
                type="date"
                value={targetCompletionDate}
                onChange={(e) => setTargetCompletionDate(e.target.value)}
                className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--text-primary)]">Presentation Duration</label>
              <select
                value={presentationDurationMinutes}
                onChange={(e) => setPresentationDurationMinutes(Number(e.target.value))}
                className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
              >
                <option value={15}>15 Minutes</option>
                <option value={30}>30 Minutes</option>
                <option value={45}>45 Minutes</option>
                <option value={60}>60 Minutes</option>
              </select>
            </div>
          </div>
        </div>

        {/* E. Confirmation Checkbox */}
        <div className="pt-4 border-t border-[var(--border-subtle)] flex items-start gap-3">
          <input
            type="checkbox"
            id="policy-confirm"
            checked={policyConfirmed}
            onChange={(e) => setPolicyConfirmed(e.target.checked)}
            className="mt-1 h-4 w-4 rounded bg-[var(--surface-2)] border-[var(--border-strong)] text-[var(--tangelo-500)] focus:ring-0 cursor-pointer"
          />
          <label htmlFor="policy-confirm" className="text-xs text-[var(--text-secondary)] leading-relaxed cursor-pointer">
            I confirm this research proposal is strictly technical, aligned with Birtucan Software engineering competencies, and satisfies category review standards.
          </label>
        </div>

        {/* Bottom Form Action Buttons */}
        <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSubmitting}
            className="px-4 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Draft
          </button>

          <button
            type="button"
            onClick={() => setShowSubmitConfirm(true)}
            disabled={isSubmitting}
            className="px-6 py-3 rounded-xl bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-xs font-bold text-[var(--text-on-tangelo)] shadow-lg shadow-[var(--tangelo-500)]/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Submit for Review
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">Confirm Proposal Submission</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Once submitted, proposal status changes to <span className="font-bold text-[var(--tangelo-500)]">Pending Review</span> and becomes read-only until returned by reviewer.
            </p>

            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs space-y-1">
              <div><span className="text-[var(--text-tertiary)]">Reviewer:</span> {users.find((u) => u.id === selectedReviewerId)?.name}</div>
              <div><span className="text-[var(--text-tertiary)]">Target Deadline:</span> {targetCompletionDate}</div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowSubmitConfirm(false)}
                className="px-4 py-2 rounded-lg bg-[var(--surface-2)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setShowSubmitConfirm(false);
                  handleSubmit();
                }}
                className="px-4 py-2 rounded-lg bg-[var(--tangelo-500)] text-xs font-semibold text-[var(--text-on-tangelo)] font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Confirm Submission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
