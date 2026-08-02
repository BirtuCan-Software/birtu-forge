import React, { FC, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FileText,
  CheckSquare,
  Presentation,
  GraduationCap,
  MessageSquare,
  Activity,
  ArrowLeft,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Edit3,
  Copy,
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { EntityHeader } from "../../components/EntityHeader";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { StatusBadge } from "../../components/Badge";
import { EditedBadge } from "./components/EditedBadge";
import { Modal } from "../../components/Modal";
import { ProposalOverviewTab } from "./components/ProposalOverviewTab";
import { ProposalDeliverablesTab } from "./components/ProposalDeliverablesTab";
import { ProposalPresentationTab } from "./components/ProposalPresentationTab";
import { ProposalQuizTab } from "./components/ProposalQuizTab";
import { ProposalFeedbackTab } from "./components/ProposalFeedbackTab";
import { ProposalActivityTab } from "./components/ProposalActivityTab";
import { proposalService } from "../../services/api/proposalService";
import { proposalToJson } from "./proposalJson";

interface ProposalDetailProps {
  proposalId: string;
}

export const ProposalDetail: FC<ProposalDetailProps> = ({ proposalId }) => {
  const {
    currentUser,
    activeRole,
    proposals,
    presentations,
    quizzes,
    peerFeedbacks,
    navigate,
    requestExtension,
    adminResetExtension,
    requestDeleteProposal,
    approveDeleteProposal,
    rejectDeleteProposal,
    addToast,
  } = useAppStore();

  const cachedProposal = proposals.find((p) => p.id === proposalId);
  const { data: fetchedProposal, isLoading } = useQuery({
    queryKey: ["proposal", proposalId],
    queryFn: () => proposalService.getProposalById(proposalId),
    initialData: cachedProposal,
    staleTime: 30_000,
  });
  const proposal = fetchedProposal;

  const isResearcher =
    proposal?.owner?.id === currentUser?.id ||
    proposal?.owner?.email === currentUser?.email ||
    activeRole === "admin";

  const [activeTab, setActiveTab] = useState<
    "overview" | "deliverables" | "presentation" | "quiz" | "feedback" | "activity"
  >("overview");

  // Deletion Request Modal State
  const [deleteReqModalOpen, setDeleteReqModalOpen] = useState(false);
  const [deleteReqReason, setDeleteReqReason] = useState("");

  // Extension Request Modal State
  const [extensionModalOpen, setExtensionModalOpen] = useState(false);
  const [extensionDate, setExtensionDate] = useState("2026-08-30");
  const [extensionReason, setExtensionReason] = useState("");

  // Admin Reset Extension Modal State
  const [adminResetModalOpen, setAdminResetModalOpen] = useState(false);
  const [adminResetDate, setAdminResetDate] = useState("2026-09-15");
  const [adminResetNote, setAdminResetNote] = useState("");

  if (!proposal) {
    if (isLoading) {
      return (
        <div className="w-full max-w-7xl mx-auto overflow-x-hidden space-y-6 sm:space-y-8">
          <LoadingSkeleton count={1} />
          <LoadingSkeleton type="row" count={1} />
          <LoadingSkeleton type="grid" count={3} />
        </div>
      );
    }

    return (
      <div className="p-8 text-center text-xs text-[var(--text-tertiary)] font-mono-data">
        Proposal record not found.
      </div>
    );
  }

  const pres = presentations.find((p) => p.proposalId === proposal.id);
  const proposalQuizzes = quizzes.filter(
    (q) => q.presentationId === pres?.id || q.presentationId === proposal.id
  );
  const feedbacks = peerFeedbacks.filter(
    (f) => f.presentationId === pres?.id || f.presentationId === proposal.id
  );

  const handleApplyExtension = () => {
    if (!extensionReason.trim()) {
      addToast("error", "Reason for extension request is required.");
      return;
    }
    requestExtension(proposal.id, extensionDate, extensionReason);
    setExtensionModalOpen(false);
    setExtensionReason("");
  };

  const handleAdminReset = () => {
    if (!adminResetNote.trim()) {
      addToast("error", "Audit note for administrative reset is mandatory.");
      return;
    }
    adminResetExtension(proposal.id, adminResetDate, adminResetNote);
    setAdminResetModalOpen(false);
    setAdminResetNote("");
  };

  const handleSendDeletionRequest = () => {
    if (!deleteReqReason.trim()) {
      addToast("error", "A reason for requesting deletion is required.");
      return;
    }
    requestDeleteProposal(proposal.id, deleteReqReason.trim());
    setDeleteReqModalOpen(false);
    setDeleteReqReason("");
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(proposalToJson(proposal));
      addToast("success", "Proposal JSON copied to clipboard.");
    } catch {
      addToast("error", "Could not copy proposal JSON.");
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto overflow-x-hidden space-y-6 sm:space-y-8">
      {/* Header & Back Navigation */}
      <div className="space-y-4">
        <button
          onClick={() => navigate("/proposals")}
          className="inline-flex items-center gap-1.5 text-xs font-mono-data text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Research Index
        </button>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 min-w-0 max-w-full">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="font-mono-data text-xs text-[var(--tangelo-500)] font-bold">{proposal.id}</span>
              <StatusBadge status={proposal.status} />
              <span className="px-2 py-0.5 rounded bg-[var(--surface-3)] text-[10px] font-mono-data text-[var(--text-secondary)] font-bold">
                {proposal.difficulty || "Advanced"}
              </span>
              <EditedBadge updatedAt={proposal.updatedAt} />
            </div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-[var(--text-primary)] break-words leading-tight">
              {proposal.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCopyJson}
              className="inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
            >
              <Copy className="h-4 w-4" /> Copy JSON
            </button>
          {isResearcher && (
            <button
              onClick={() => navigate(`/proposals/${proposal.id}/edit`)}
              className="inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold hover:bg-[var(--tangelo-600)] transition-all shadow cursor-pointer"
            >
              <Edit3 className="h-4 w-4" /> Edit Proposal
            </button>
          )}
          </div>
        </div>
      </div>

      {/* Admin Deletion Request Notification Banner */}
      {proposal.deletionRequest && proposal.deletionRequest.status === "pending" && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-red-500 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4" /> Pending Proposal Deletion Request
            </span>
            {activeRole === "admin" && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    approveDeleteProposal(proposal.id);
                    navigate("/proposals");
                  }}
                  className="py-1 px-3 rounded-lg bg-red-500 text-white font-bold hover:bg-red-600 transition-all cursor-pointer"
                >
                  Approve Deletion
                </button>
                <button
                  onClick={() => {
                    rejectDeleteProposal(proposal.id);
                  }}
                  className="py-1 px-3 rounded-lg bg-[var(--surface-2)] text-[var(--text-primary)] font-bold hover:bg-[var(--surface-3)] transition-all cursor-pointer"
                >
                  Reject Request
                </button>
              </div>
            )}
          </div>
          <p className="text-[var(--text-secondary)] break-words">Reason: "{proposal.deletionRequest.reason}"</p>
        </div>
      )}

      {/* Main Tabs Header */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 p-1.5 bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl max-w-full">
        <button
          onClick={() => setActiveTab("overview")}
          className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === "overview"
              ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] shadow"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
          }`}
        >
          <FileText className="h-3.5 sm:h-4 w-3.5 sm:w-4" /> Overview
        </button>

        <button
          onClick={() => setActiveTab("deliverables")}
          className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === "deliverables"
              ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] shadow"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
          }`}
        >
          <CheckSquare className="h-3.5 sm:h-4 w-3.5 sm:w-4" /> Deliverables ({proposal.deliverables?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab("presentation")}
          className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === "presentation"
              ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] shadow"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
          }`}
        >
          <Presentation className="h-3.5 sm:h-4 w-3.5 sm:w-4" /> Presentation
        </button>

        <button
          onClick={() => setActiveTab("quiz")}
          className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === "quiz"
              ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] shadow"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
          }`}
        >
          <GraduationCap className="h-3.5 sm:h-4 w-3.5 sm:w-4" /> Quiz ({proposalQuizzes.length})
        </button>

        <button
          onClick={() => setActiveTab("feedback")}
          className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === "feedback"
              ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] shadow"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
          }`}
        >
          <MessageSquare className="h-3.5 sm:h-4 w-3.5 sm:w-4" /> Feedback ({feedbacks.length})
        </button>

        <button
          onClick={() => setActiveTab("activity")}
          className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 text-[11px] sm:text-xs font-bold rounded-xl transition-all cursor-pointer ${
            activeTab === "activity"
              ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] shadow"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
          }`}
        >
          <Activity className="h-3.5 sm:h-4 w-3.5 sm:w-4" /> Activity
        </button>
      </div>

      {/* Active Tab View Rendering */}
      <div>
        {activeTab === "overview" && (
          <ProposalOverviewTab
            proposal={proposal}
            isResearcher={isResearcher}
            onOpenExtensionModal={() => setExtensionModalOpen(true)}
            onOpenAdminResetModal={() => setAdminResetModalOpen(true)}
            onOpenDeleteReqModal={() => setDeleteReqModalOpen(true)}
          />
        )}

        {activeTab === "deliverables" && (
          <ProposalDeliverablesTab proposal={proposal} isResearcher={isResearcher} />
        )}

        {activeTab === "presentation" && (
          <ProposalPresentationTab
            proposal={proposal}
            presentation={pres}
            isResearcher={isResearcher}
          />
        )}

        {activeTab === "quiz" && (
          <ProposalQuizTab proposal={proposal} quizzes={proposalQuizzes} isResearcher={isResearcher} />
        )}

        {activeTab === "feedback" && (
          <ProposalFeedbackTab
            proposal={proposal}
            presentation={pres}
            feedbacks={feedbacks}
            isResearcher={isResearcher}
          />
        )}

        {activeTab === "activity" && (
          <ProposalActivityTab proposal={proposal} isResearcher={isResearcher} />
        )}
      </div>

      {/* Global Modals for Parent Container */}

      {/* Deletion Request Modal */}
      <Modal
        isOpen={deleteReqModalOpen}
        onClose={() => setDeleteReqModalOpen(false)}
        title="Request Proposal Deletion"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Submitting a deletion request flags this research proposal for administrative review. Please provide justification.
          </p>
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Reason for Deletion</label>
            <textarea
              rows={3}
              value={deleteReqReason}
              onChange={(e) => setDeleteReqReason(e.target.value)}
              placeholder="e.g. Topic scope superseded by Project X..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setDeleteReqModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleSendDeletionRequest}
              className="px-4 py-2 rounded-xl bg-red-500 text-white text-xs font-bold shadow hover:bg-red-600"
            >
              Submit Deletion Request
            </button>
          </div>
        </div>
      </Modal>

      {/* Extension Request Modal */}
      <Modal
        isOpen={extensionModalOpen}
        onClose={() => setExtensionModalOpen(false)}
        title="Request Deadline Extension"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)] font-mono-data">Proposed New Deadline</label>
            <input
              type="date"
              value={extensionDate}
              onChange={(e) => setExtensionDate(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Reason & Scope Adjustment</label>
            <textarea
              rows={3}
              value={extensionReason}
              onChange={(e) => setExtensionReason(e.target.value)}
              placeholder="Explain technical complexity or hardware availability bottlenecks..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setExtensionModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleApplyExtension}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Submit Extension Request
            </button>
          </div>
        </div>
      </Modal>

      {/* Admin Reset Extension Modal */}
      <Modal
        isOpen={adminResetModalOpen}
        onClose={() => setAdminResetModalOpen(false)}
        title="Admin Reset Extension Limit"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Override Completion Date</label>
            <input
              type="date"
              value={adminResetDate}
              onChange={(e) => setAdminResetDate(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Mandatory Audit Note</label>
            <textarea
              rows={3}
              value={adminResetNote}
              onChange={(e) => setAdminResetNote(e.target.value)}
              placeholder="Administrative override rationale..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setAdminResetModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleAdminReset}
              className="px-4 py-2 rounded-xl bg-amber-500 text-black text-xs font-bold shadow hover:bg-amber-600"
            >
              Apply Admin Override
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
