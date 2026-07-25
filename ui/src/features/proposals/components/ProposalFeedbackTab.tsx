import { FC, useState } from "react";
import {
  MessageSquare,
  Plus,
  Star,
  Edit3,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { Proposal, Presentation, PeerFeedback, MasteryLevel } from "../../../types";
import { useAppStore } from "../../../stores/useAppStore";
import { Modal } from "../../../components/Modal";
import { formatDateTime } from "../../../utils/format";
import { EditedBadge } from "./EditedBadge";

interface ProposalFeedbackTabProps {
  proposal: Proposal;
  presentation?: Presentation;
  feedbacks: PeerFeedback[];
  isResearcher: boolean;
}

export const ProposalFeedbackTab: FC<ProposalFeedbackTabProps> = ({
  proposal,
  presentation,
  feedbacks,
  isResearcher,
}) => {
  const {
    currentUser,
    submitPeerFeedback,
    updatePeerFeedback,
    deletePeerFeedback,
    addToast,
  } = useAppStore();

  // Add Feedback Modal State
  const [addFeedbackModalOpen, setAddFeedbackModalOpen] = useState(false);
  const [fbRating, setFbRating] = useState<MasteryLevel>("proficient");
  const [fbClear, setFbClear] = useState("");
  const [fbGrowth, setFbGrowth] = useState("");
  const [fbTopics, setFbTopics] = useState("");

  // Edit Feedback Modal State
  const [editingFeedback, setEditingFeedback] = useState<PeerFeedback | null>(null);
  const [editFbRating, setEditFbRating] = useState<MasteryLevel>("proficient");
  const [editFbClear, setEditFbClear] = useState("");
  const [editFbGrowth, setEditFbGrowth] = useState("");
  const [editFbTopics, setEditFbTopics] = useState("");

  const handleAddFeedbackSubmit = () => {
    if (!fbClear.trim()) {
      addToast("error", "Clarity feedback description is required.");
      return;
    }

    submitPeerFeedback({
      presentationId: presentation?.id || proposal.id,
      proposalId: proposal.id,
      evaluator: currentUser,
      overallRating: fbRating,
      clarityFeedback: fbClear.trim(),
      growthAreas: fbGrowth.trim(),
      keyTakeaways: fbTopics.trim() ? fbTopics.split(",").map((s) => s.trim()) : [],
    });

    addToast("success", "Peer evaluation submitted.");
    setAddFeedbackModalOpen(false);
    setFbClear("");
    setFbGrowth("");
    setFbTopics("");
  };

  const handleEditFeedbackSubmit = () => {
    if (!editingFeedback || !editFbClear.trim()) return;

    updatePeerFeedback(editingFeedback.id, {
      overallRating: editFbRating,
      clarityFeedback: editFbClear.trim(),
      growthAreas: editFbGrowth.trim(),
      keyTakeaways: editFbTopics.trim() ? editFbTopics.split(",").map((s) => s.trim()) : [],
    });

    addToast("success", "Evaluation updated.");
    setEditingFeedback(null);
  };

  const handleDeleteFeedbackClick = (fbId: string) => {
    if (confirm("Delete this evaluation entry?")) {
      deletePeerFeedback(fbId);
      addToast("success", "Evaluation deleted.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Peer Evaluation & Mastery Reviews</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Technical feedback and mastery assessments from peers and reviewers.</p>
        </div>

        <button
          onClick={() => setAddFeedbackModalOpen(true)}
          className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow hover:bg-[var(--tangelo-600)] transition-all cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Submit Evaluation
        </button>
      </div>

      {feedbacks.length === 0 ? (
        <div className="p-8 text-center text-xs text-[var(--text-tertiary)] bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl space-y-2">
          <MessageSquare className="h-8 w-8 mx-auto text-[var(--text-tertiary)]" />
          <p>No peer evaluations logged for this presentation yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedbacks.map((fb) => (
            <div
              key={fb.id}
              className="p-5 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] space-y-3 shadow-sm flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[var(--text-primary)]">{fb.evaluator?.name || "Peer Evaluator"}</span>
                    <span className="px-2 py-0.5 rounded bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] text-[10px] font-mono-data font-bold uppercase">
                      {fb.overallRating}
                    </span>
                    <EditedBadge updatedAt={fb.updatedAt} />
                  </div>

                  {(fb.evaluator?.id === currentUser?.id || isResearcher) && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingFeedback(fb);
                          setEditFbRating(fb.overallRating);
                          setEditFbClear(fb.clarityFeedback || "");
                          setEditFbGrowth(fb.growthAreas || "");
                          setEditFbTopics((fb.keyTakeaways || []).join(", "));
                        }}
                        className="p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--tangelo-500)] transition-colors cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteFeedbackClick(fb.id)}
                        className="p-1 rounded text-[var(--text-tertiary)] hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                  <div>
                    <span className="font-bold text-[var(--text-primary)] font-mono-data text-[10px] uppercase block">Clarity & Presentation:</span>
                    <p className="leading-relaxed">{fb.clarityFeedback}</p>
                  </div>

                  {fb.growthAreas && (
                    <div>
                      <span className="font-bold text-amber-500 font-mono-data text-[10px] uppercase block">Growth & Recommendations:</span>
                      <p className="leading-relaxed text-[11px]">{fb.growthAreas}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)]/50 text-[10px] font-mono-data text-[var(--text-tertiary)] flex justify-between items-center">
                <span>Submitted {formatDateTime(fb.submittedAt)}</span>
                {fb.keyTakeaways && fb.keyTakeaways.length > 0 && (
                  <span className="font-bold text-[var(--tangelo-500)]">{fb.keyTakeaways.length} Key Points</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Feedback Modal */}
      <Modal
        isOpen={addFeedbackModalOpen}
        onClose={() => setAddFeedbackModalOpen(false)}
        title="Submit Peer Evaluation"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Assessed Technical Mastery Level</label>
            <select
              value={fbRating}
              onChange={(e) => setFbRating(e.target.value as MasteryLevel)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="emerging">Emerging</option>
              <option value="developing">Developing</option>
              <option value="proficient">Proficient</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Clarity & Core Technical Feedback</label>
            <textarea
              rows={3}
              value={fbClear}
              onChange={(e) => setFbClear(e.target.value)}
              placeholder="Strengths, technical accuracy, architecture clarity..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Growth Areas & Follow-up Questions</label>
            <textarea
              rows={2}
              value={fbGrowth}
              onChange={(e) => setFbGrowth(e.target.value)}
              placeholder="Areas for future iteration..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Key Takeaway Topics (Comma separated)</label>
            <input
              type="text"
              value={fbTopics}
              onChange={(e) => setFbTopics(e.target.value)}
              placeholder="Vector DB, Quantization, GPU Memory"
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setAddFeedbackModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleAddFeedbackSubmit}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Submit Evaluation
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Feedback Modal */}
      <Modal
        isOpen={!!editingFeedback}
        onClose={() => setEditingFeedback(null)}
        title="Edit Peer Evaluation"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Assessed Technical Mastery Level</label>
            <select
              value={editFbRating}
              onChange={(e) => setEditFbRating(e.target.value as MasteryLevel)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="emerging">Emerging</option>
              <option value="developing">Developing</option>
              <option value="proficient">Proficient</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Clarity & Core Technical Feedback</label>
            <textarea
              rows={3}
              value={editFbClear}
              onChange={(e) => setEditFbClear(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Growth Areas & Follow-up Questions</label>
            <textarea
              rows={2}
              value={editFbGrowth}
              onChange={(e) => setEditFbGrowth(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Key Takeaway Topics (Comma separated)</label>
            <input
              type="text"
              value={editFbTopics}
              onChange={(e) => setEditFbTopics(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setEditingFeedback(null)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleEditFeedbackSubmit}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Save Evaluation Updates
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
