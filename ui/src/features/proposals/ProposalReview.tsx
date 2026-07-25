import { FC, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, CheckCircle2, AlertTriangle, XCircle, ArrowLeft } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { formatDate } from "../../utils/format";
import { proposalService } from "../../services/api/proposalService";

interface ProposalReviewProps {
  proposalId: string;
}

export const ProposalReview: FC<ProposalReviewProps> = ({ proposalId }) => {
  const { proposals, reviewProposal, navigate, addToast } = useAppStore();

  const cachedProposal = proposals.find((p) => p.id === proposalId);
  const { data: proposal, isLoading } = useQuery({
    queryKey: ["proposal", proposalId],
    queryFn: () => proposalService.getProposalById(proposalId),
    initialData: cachedProposal,
    staleTime: 30_000,
  });

  const [checklist, setChecklist] = useState({
    categoryValid: true,
    outcomesClear: true,
    deliverablesSufficient: true,
    timelineRealistic: true,
    resourcesAppropriate: true,
  });

  const [feedback, setFeedback] = useState("");
  const [activeDecision, setActiveDecision] = useState<"approved" | "changes_requested" | "rejected" | null>(null);

  if (!proposal) {
    if (isLoading) {
      return (
        <div className="space-y-6 max-w-6xl mx-auto">
          <LoadingSkeleton count={1} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <LoadingSkeleton count={3} />
            </div>
            <LoadingSkeleton count={1} />
          </div>
        </div>
      );
    }

    return (
      <div className="p-8 text-center text-xs text-[var(--text-secondary)]">
        Proposal not found.
      </div>
    );
  }

  const toggleCheck = (key: keyof typeof checklist) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleExecuteDecision = () => {
    if (!activeDecision) return;

    if ((activeDecision === "changes_requested" || activeDecision === "rejected") && feedback.trim().length < 20) {
      addToast("error", "Actionable review feedback must be at least 20 characters long.");
      return;
    }

    reviewProposal(proposal.id, activeDecision, feedback);
    navigate(`/proposals/${proposal.id}`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(`/proposals/${proposal.id}`)}
            className="p-1.5 rounded-lg bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-data text-xs text-[var(--tangelo-500)] font-bold">{proposal.id}</span>
              <span className="text-xs uppercase tracking-wider font-mono-data text-[var(--text-tertiary)]">
                Peer Review Console
              </span>
            </div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">{proposal.title}</h1>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Read-Only Proposal Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
            <h3 className="text-xs font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
              Problem Statement & Technical Context
            </h3>
            <p className="text-xs text-[var(--text-primary)] leading-relaxed">{proposal.problemStatement}</p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
            <h3 className="text-xs font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
              Expected Outcomes
            </h3>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-[var(--text-primary)]">
              {(proposal.expectedOutcomes || []).map((o, idx) => (
                <li key={idx}>{o}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
            <h3 className="text-xs font-mono-data uppercase tracking-wider text-[var(--tangelo-500)] font-bold">
              Deliverables & Timelines
            </h3>
            <div className="space-y-2 text-xs">
              {(proposal.deliverables || []).map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] flex items-center justify-between">
                  <div>
                    <div className="font-bold text-[var(--text-primary)]">{d.title}</div>
                    <div className="text-[10px] text-[var(--text-tertiary)]">{d.type} • {d.requirement}</div>
                  </div>
                  <div className="font-mono-data text-[var(--text-secondary)]">Due: {formatDate(d.dueDate)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sticky Review Panel (1 Col) */}
        <div className="space-y-6 sticky top-20">
          <div className="rounded-2xl border border-[var(--tangelo-500)]/40 bg-[var(--surface-1)] p-6 space-y-6 shadow-2xl">
            <div className="flex items-center gap-2 text-[var(--tangelo-500)]">
              <ShieldCheck className="h-5 w-5" />
              <h2 className="text-base font-bold text-[var(--text-primary)]">Reviewer Evaluation Checklist</h2>
            </div>

            <div className="space-y-3 text-xs">
              {[
                { key: "categoryValid", label: "Technical category & taxonomy is valid" },
                { key: "outcomesClear", label: "Expected outcomes are clear & measurable" },
                { key: "deliverablesSufficient", label: "Deliverables meet mandatory requirement" },
                { key: "timelineRealistic", label: "Timeline estimate is realistic for scope" },
                { key: "resourcesAppropriate", label: "Resource references are appropriate" },
              ].map((item) => (
                <label key={item.key} className="flex items-center gap-3 cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={(checklist as any)[item.key]}
                    onChange={() => toggleCheck(item.key as any)}
                    className="h-4 w-4 rounded bg-[var(--surface-2)] border-[var(--border-strong)] text-[var(--tangelo-500)] focus:ring-0"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <label className="text-xs font-semibold text-[var(--text-primary)]">
                Reviewer Feedback & Instructions
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={4}
                placeholder="Provide actionable feedback for the researcher (required for Changes Requested / Reject)..."
                className="w-full rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] focus:border-[var(--tangelo-500)] p-3 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            {/* Decision Buttons */}
            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <button
                onClick={() => setActiveDecision("approved")}
                className="w-full py-2.5 rounded-xl bg-[var(--status-success)] hover:bg-[#32be7b] text-[#14100C] font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="h-4 w-4" /> Approve Proposal
              </button>

              <button
                onClick={() => setActiveDecision("changes_requested")}
                className="w-full py-2.5 rounded-xl bg-[var(--status-warning)] hover:bg-[#e0a83e] text-[#14100C] font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <AlertTriangle className="h-4 w-4" /> Request Changes
              </button>

              <button
                onClick={() => setActiveDecision("rejected")}
                className="w-full py-2.5 rounded-xl bg-[var(--status-danger)]/20 border border-[var(--status-danger)]/40 hover:bg-[var(--status-danger)]/30 text-[var(--status-danger)] font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <XCircle className="h-4 w-4" /> Reject Proposal
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {activeDecision && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-[var(--text-primary)] capitalize">
              Confirm {activeDecision.replace("_", " ")} Decision
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              This decision will update the proposal status and record an immutable entry in the system audit log.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setActiveDecision(null)}
                className="px-4 py-2 rounded-lg bg-[var(--surface-2)] text-xs font-semibold text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteDecision}
                className="px-4 py-2 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold"
              >
                Confirm Decision
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
