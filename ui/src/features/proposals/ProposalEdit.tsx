import { FC, useState, useEffect, FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Save, ArrowLeft, Plus, Trash2, AlertCircle, CheckSquare, Loader2, Sparkles } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { TechnicalCategory, Difficulty, DeliverableType, ResourceItem, Deliverable } from "../../types";
import { TECHNICAL_CATEGORIES } from "../../constants";
import { EditedBadge } from "./components/EditedBadge";
import { proposalService } from "../../services/api/proposalService";

interface ProposalEditProps {
  proposalId: string;
}

export const ProposalEdit: FC<ProposalEditProps> = ({ proposalId }) => {
  const { proposals, updateProposal, navigate, addToast, users, isRouteDataLoading, activeRole, currentUser } = useAppStore();

  const cachedProposal = proposals.find((p) => p.id === proposalId);
  const { data: proposal, isLoading } = useQuery({
    queryKey: ["proposal", proposalId],
    queryFn: () => proposalService.getProposalById(proposalId),
    initialData: cachedProposal,
    staleTime: 30_000,
  });

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TechnicalCategory>("Engineering");
  const [difficulty, setDifficulty] = useState<Difficulty>("intermediate");
  const [tagInput, setTagInput] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [outcomes, setOutcomes] = useState("");
  const [scope, setScope] = useState("");
  const [outOfScope, setOutOfScope] = useState("");
  const [timeEstimate, setTimeEstimate] = useState("20 hours");
  const [targetCompletionDate, setTargetCompletionDate] = useState("2026-09-30");
  const [presentationDurationMinutes, setPresentationDurationMinutes] = useState<number>(30);
  const [selectedReviewerId, setSelectedReviewerId] = useState("");

  const reviewers = users.filter((u) => u.role === "admin");

  const [resources, setResources] = useState<Array<{ id?: string; title: string; url: string; type: any }>>([]);
  const [deliverables, setDeliverables] = useState<
    Array<{ id?: string; title: string; type: DeliverableType; requirement: "mandatory" | "optional" }>
  >([]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (proposal) {
      setTitle(proposal.title || "");
      setCategory(proposal.category || "Engineering");
      setDifficulty(proposal.difficulty || "intermediate");
      setTagInput((proposal.tags || []).join(", "));
      setProblemStatement(proposal.problemStatement || "");
      setOutcomes((proposal.expectedOutcomes || proposal.targetOutcomes || []).join("\n"));
      setScope(proposal.scope || "");
      setOutOfScope(proposal.outOfScope || "");
      setTimeEstimate(proposal.timeEstimate || "20 hours");
      setTargetCompletionDate(
        proposal.targetCompletionDate || (proposal as any).estimatedCompletionDate || "2026-09-30"
      );
      setPresentationDurationMinutes(proposal.presentationDurationMinutes || 30);
      setSelectedReviewerId(proposal.reviewer?.id || reviewers[0]?.id || "");

      if (proposal.resources && proposal.resources.length > 0) {
        setResources(
          proposal.resources.map((r) => ({
            id: r.id,
            title: r.title,
            url: r.url,
            type: r.type,
          }))
        );
      } else {
        setResources([{ title: "", url: "", type: "paper" }]);
      }

      if (proposal.deliverables && proposal.deliverables.length > 0) {
        setDeliverables(
          proposal.deliverables.map((d) => ({
            id: d.id,
            title: d.title,
            type: d.type,
            requirement: d.requirement,
          }))
        );
      } else {
        setDeliverables([
          { title: "Presentation Slides", type: "presentation_slides", requirement: "mandatory" },
          { title: "Written Report", type: "written_document", requirement: "mandatory" },
        ]);
      }
    }
  }, [proposal]);

  if (!proposal) {
    if (isLoading) {
      return (
        <div className="w-full max-w-5xl mx-auto space-y-6">
          <LoadingSkeleton count={1} />
          <LoadingSkeleton type="grid" count={3} />
          <LoadingSkeleton count={2} />
        </div>
      );
    }

    return (
      <div className="p-8 text-center space-y-4 max-w-md mx-auto">
        <p className="text-xs text-[var(--text-tertiary)] font-mono-data">Proposal not found.</p>
        <button
          onClick={() => navigate("/proposals")}
          className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-primary)]"
        >
          Return to Proposals Index
        </button>
      </div>
    );
  }

  const handleAddResource = () => {
    setResources([...resources, { title: "", url: "", type: "paper" }]);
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

  const validate = (): string | null => {
    if (!title.trim()) return "Title is required.";
    if (title.length > 160) return "Title must be 160 characters or less.";
    if (!problemStatement.trim()) return "Problem statement is required.";
    if (!scope.trim()) return "Scope is required.";

    const hasMandatory = deliverables.some(
      (d) => d.requirement === "mandatory" && d.title.trim().length > 0
    );
    if (!hasMandatory) {
      return "Include at least one named mandatory deliverable.";
    }

    return null;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const error = validate();
    if (error) {
      addToast("error", error);
      return;
    }

    setIsSubmitting(true);
    try {
      const parsedTags = tagInput
        .split(",")
        .map((t) => t.trim().replace(/^#/, ""))
        .filter((t) => t.length > 0);

      const parsedOutcomes = outcomes
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

      const reviewerObj = users.find((u) => u.id === selectedReviewerId) || proposal.reviewer;

      const formattedResources: ResourceItem[] = resources
        .filter((r) => r.title.trim() && r.url.trim())
        .map((r, i) => ({
          id: r.id || `res_${Date.now()}_${i}`,
          title: r.title.trim(),
          url: r.url.trim(),
          type: r.type,
          updatedAt: new Date().toISOString(),
        }));

      const formattedDeliverables: Deliverable[] = deliverables
        .filter((d) => d.title.trim())
        .map((d, i) => {
          const existing = (proposal.deliverables || []).find((ex) => ex.id === d.id);
          return {
            id: d.id || existing?.id || `del_${Date.now()}_${i}`,
            proposalId: proposal.id,
            title: d.title.trim(),
            type: d.type,
            requirement: d.requirement,
            dueDate: targetCompletionDate,
            status: existing?.status || "not_started",
            versions: existing?.versions || [],
            reviewerNotes: existing?.reviewerNotes,
            updatedAt: new Date().toISOString(),
          };
        });

      updateProposal(proposal.id, {
        title: title.trim(),
        category,
        difficulty,
        tags: parsedTags.length > 0 ? parsedTags : proposal.tags,
        problemStatement: problemStatement.trim(),
        expectedOutcomes: parsedOutcomes,
        scope: scope.trim(),
        outOfScope: outOfScope.trim(),
        timeEstimate: timeEstimate.trim(),
        targetCompletionDate,
        presentationDurationMinutes,
        reviewer: reviewerObj,
        resources: formattedResources,
        deliverables: formattedDeliverables,
      });

      addToast("success", "Proposal edits saved successfully.");
      navigate(`/proposals/${proposal.id}`);
    } catch (err) {
      addToast("error", "Failed to update proposal.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Navigation & Header */}
      <div className="space-y-2">
        <button
          onClick={() => navigate(`/proposals/${proposal.id}`)}
          className="inline-flex items-center gap-1.5 text-xs font-mono-data text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Proposal Details
        </button>

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono-data text-xs font-bold text-[var(--tangelo-500)]">{proposal.id}</span>
              <EditedBadge updatedAt={proposal.updatedAt} />
            </div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">Edit Research Proposal</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`/proposals/${proposal.id}`)}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] hover:bg-[var(--tangelo-600)] transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Proposal Changes
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Meta Info */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
          <h2 className="text-sm font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
            Proposal Core Specifications
          </h2>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">
                Proposal Title <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={160}
                placeholder="e.g. Distributed Consensus Benchmarks in High-Throughput Networks"
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-3 text-xs text-[var(--text-primary)] outline-none"
              />
              <span className="text-[10px] text-[var(--text-tertiary)] font-mono-data">
                {title.length}/160 characters
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--text-primary)]">Domain Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TechnicalCategory)}
                  className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
                >
                  {TECHNICAL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--text-primary)]">Difficulty Rating</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
                >
                  <option value="introductory">Introductory</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--text-primary)]">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="Performance, Optimization, Systems"
                  className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Problem Statement & Scope */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
          <h2 className="text-sm font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
            Research Problem & Scope Boundaries
          </h2>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">
                Problem Statement <span className="text-red-400">*</span>
              </label>
              <textarea
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                rows={4}
                placeholder="Clearly describe the research gap, motivation, or technical bottleneck..."
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-3 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Target Deliverable Outcomes (one per line)</label>
              <textarea
                value={outcomes}
                onChange={(e) => setOutcomes(e.target.value)}
                rows={3}
                placeholder="Page speed benchmark report&#10;Reusable caching configuration guide"
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-3 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--text-primary)]">
                  In Scope <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  rows={3}
                  placeholder="Systems covered, algorithms analyzed, experiment bounds..."
                  className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-3 text-xs text-[var(--text-primary)] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--text-primary)]">Out of Scope</label>
                <textarea
                  value={outOfScope}
                  onChange={(e) => setOutOfScope(e.target.value)}
                  rows={3}
                  placeholder="Excluded items, future work, non-goals..."
                  className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-3 text-xs text-[var(--text-primary)] outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Timeline & Reviewer */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
          <h2 className="text-sm font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-2">
            Timeline & Peer Reviewer
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Estimated Effort</label>
              <input
                type="text"
                value={timeEstimate}
                onChange={(e) => setTimeEstimate(e.target.value)}
                placeholder="e.g. 30 hours"
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Target Completion Date</label>
              <input
                type="date"
                value={targetCompletionDate}
                onChange={(e) => setTargetCompletionDate(e.target.value)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Presentation Duration (mins)</label>
              <input
                type="number"
                value={presentationDurationMinutes}
                onChange={(e) => setPresentationDurationMinutes(Number(e.target.value))}
                min={15}
                max={120}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Assigned Peer Reviewer</label>
              {isRouteDataLoading ? (
                <LoadingSkeleton type="row" count={1} />
              ) : (
                <select
                  value={selectedReviewerId}
                  onChange={(e) => setSelectedReviewerId(e.target.value)}
                  className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
                >
                  {reviewers.map((rev) => (
                    <option key={rev.id} value={rev.id}>
                      {rev.name} ({rev.title})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        {/* Deliverables List */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Deliverables Configuration</h2>
              <p className="text-[11px] text-[var(--text-secondary)]">Specify artifacts required for final approval.</p>
            </div>
            <button
              type="button"
              onClick={handleAddDeliverable}
              className="inline-flex items-center gap-1.5 py-1 px-3 rounded-lg bg-[var(--surface-2)] text-[var(--text-primary)] text-xs font-bold hover:bg-[var(--surface-3)] transition-all cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Deliverable
            </button>
          </div>

          <div className="space-y-3">
            {deliverables.map((del, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
              >
                <div className="sm:col-span-6">
                  <input
                    type="text"
                    value={del.title}
                    onChange={(e) => {
                      const updated = [...deliverables];
                      updated[idx].title = e.target.value;
                      setDeliverables(updated);
                    }}
                    placeholder="Deliverable title..."
                    className="w-full bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-lg p-2 text-xs text-[var(--text-primary)] outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={del.type}
                    onChange={(e) => {
                      const updated = [...deliverables];
                      updated[idx].type = e.target.value as DeliverableType;
                      setDeliverables(updated);
                    }}
                    className="w-full bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-lg p-2 text-xs text-[var(--text-primary)] outline-none"
                  >
                    <option value="presentation_slides">Presentation Slides</option>
                    <option value="written_document">Written Document</option>
                    <option value="code_repository">Code Repository</option>
                    <option value="recorded_demo">Recorded Demo</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <select
                    value={del.requirement}
                    onChange={(e) => {
                      const updated = [...deliverables];
                      updated[idx].requirement = e.target.value as "mandatory" | "optional";
                      setDeliverables(updated);
                    }}
                    className="w-full bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-lg p-2 text-xs text-[var(--text-primary)] outline-none"
                  >
                    <option value="mandatory">Mandatory</option>
                    <option value="optional">Optional</option>
                  </select>
                </div>

                <div className="sm:col-span-1 flex justify-end">
                  {deliverables.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveDeliverable(idx)}
                      className="p-1.5 rounded text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* External References List */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">References & External Papers</h2>
              <p className="text-[11px] text-[var(--text-secondary)]">Technical specifications or repository links.</p>
            </div>
            <button
              type="button"
              onClick={handleAddResource}
              className="inline-flex items-center gap-1.5 py-1 px-3 rounded-lg bg-[var(--surface-2)] text-[var(--text-primary)] text-xs font-bold hover:bg-[var(--surface-3)] transition-all cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Resource Link
            </button>
          </div>

          <div className="space-y-3">
            {resources.map((res, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
              >
                <div className="sm:col-span-5">
                  <input
                    type="text"
                    value={res.title}
                    onChange={(e) => {
                      const updated = [...resources];
                      updated[idx].title = e.target.value;
                      setResources(updated);
                    }}
                    placeholder="Resource title..."
                    className="w-full bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-lg p-2 text-xs text-[var(--text-primary)] outline-none"
                  />
                </div>

                <div className="sm:col-span-4">
                  <input
                    type="url"
                    value={res.url}
                    onChange={(e) => {
                      const updated = [...resources];
                      updated[idx].url = e.target.value;
                      setResources(updated);
                    }}
                    placeholder="https://..."
                    className="w-full bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-lg p-2 text-xs text-[var(--text-primary)] outline-none font-mono-data"
                  />
                </div>

                <div className="sm:col-span-2">
                  <select
                    value={res.type}
                    onChange={(e) => {
                      const updated = [...resources];
                      updated[idx].type = e.target.value;
                      setResources(updated);
                    }}
                    className="w-full bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-lg p-2 text-xs text-[var(--text-primary)] outline-none"
                  >
                    <option value="paper">Technical Paper</option>
                    <option value="doc">Document</option>
                    <option value="repo">Code Repo</option>
                    <option value="video">Video</option>
                    <option value="article">Article</option>
                  </select>
                </div>

                <div className="sm:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveResource(idx)}
                    className="p-1.5 rounded text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Save CTA */}
        <div className="flex justify-end gap-3 pt-4 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => navigate(`/proposals/${proposal.id}`)}
            className="px-5 py-2.5 text-xs font-bold rounded-xl border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 text-xs font-bold rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] hover:bg-[var(--tangelo-600)] transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Proposal Changes
          </button>
        </div>
      </form>
    </div>
  );
};
