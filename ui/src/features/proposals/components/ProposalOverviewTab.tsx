import { FC, useState } from "react";
import {
  FileText,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  BookOpen,
  Calendar,
  AlertTriangle,
  Play,
  Clock,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Proposal, ResourceItem } from "../../../types";
import { useAppStore } from "../../../stores/useAppStore";
import { Modal } from "../../../components/Modal";
import { formatDate } from "../../../utils/format";
import { EditedBadge } from "./EditedBadge";

interface ProposalOverviewTabProps {
  proposal: Proposal;
  isResearcher: boolean;
  onOpenExtensionModal: () => void;
  onOpenAdminResetModal: () => void;
  onOpenDeleteReqModal: () => void;
}

export const ProposalOverviewTab: FC<ProposalOverviewTabProps> = ({
  proposal,
  isResearcher,
  onOpenExtensionModal,
  onOpenAdminResetModal,
  onOpenDeleteReqModal,
}) => {
  const { currentUser, activeRole, updateProposal, startResearch, addToast, navigate } = useAppStore();

  // Add/Edit Target Outcomes
  const [addOutcomeModalOpen, setAddOutcomeModalOpen] = useState(false);
  const [newOutcomeText, setNewOutcomeText] = useState("");
  const [editingOutcomeIndex, setEditingOutcomeIndex] = useState<number | null>(null);
  const [editOutcomeText, setEditOutcomeText] = useState("");

  // Add/Edit Resources
  const [addResourceModalOpen, setAddResourceModalOpen] = useState(false);
  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resType, setResType] = useState<"document" | "repo" | "paper" | "video" | "article">("paper");
  const [resNotes, setResNotes] = useState("");

  const [editingResource, setEditingResource] = useState<ResourceItem | null>(null);
  const [editResTitle, setEditResTitle] = useState("");
  const [editResUrl, setEditResUrl] = useState("");
  const [editResType, setEditResType] = useState<"document" | "repo" | "paper" | "video" | "article">("paper");
  const [editResNotes, setEditResNotes] = useState("");

  const handleAddOutcome = () => {
    if (!newOutcomeText.trim()) {
      addToast("error", "Outcome description cannot be empty.");
      return;
    }
    const currentOutcomes = proposal.expectedOutcomes || proposal.targetOutcomes || [];
    updateProposal(proposal.id, {
      expectedOutcomes: [...currentOutcomes, newOutcomeText.trim()],
    });
    addToast("success", "Target outcome added.");
    setNewOutcomeText("");
    setAddOutcomeModalOpen(false);
  };

  const handleSaveOutcomeEdit = () => {
    if (editingOutcomeIndex === null || !editOutcomeText.trim()) return;
    const currentOutcomes = proposal.expectedOutcomes || proposal.targetOutcomes || [];
    const updated = [...currentOutcomes];
    updated[editingOutcomeIndex] = editOutcomeText.trim();
    updateProposal(proposal.id, { expectedOutcomes: updated });
    addToast("success", "Target outcome updated.");
    setEditingOutcomeIndex(null);
  };

  const handleDeleteOutcome = (index: number) => {
    if (confirm("Remove this target outcome?")) {
      const currentOutcomes = proposal.expectedOutcomes || proposal.targetOutcomes || [];
      const updated = currentOutcomes.filter((_, i) => i !== index);
      updateProposal(proposal.id, { expectedOutcomes: updated });
      addToast("success", "Target outcome removed.");
    }
  };

  const handleAddResource = () => {
    if (!resTitle.trim() || !resUrl.trim()) {
      addToast("error", "Resource title and URL are required.");
      return;
    }
    const newRes: ResourceItem = {
      id: `res_${Date.now()}`,
      title: resTitle.trim(),
      url: resUrl.trim(),
      type: resType,
      notes: resNotes.trim(),
    };
    updateProposal(proposal.id, {
      resources: [...(proposal.resources || []), newRes],
    });
    addToast("success", "Resource added.");
    setResTitle("");
    setResUrl("");
    setResNotes("");
    setAddResourceModalOpen(false);
  };

  const handleSaveResourceEdit = () => {
    if (!editingResource || !editResTitle.trim() || !editResUrl.trim()) return;
    const updated = (proposal.resources || []).map((r) => {
      if (r.id === editingResource.id) {
        return {
          ...r,
          title: editResTitle.trim(),
          url: editResUrl.trim(),
          type: editResType,
          notes: editResNotes.trim(),
          updatedAt: new Date().toISOString(),
        };
      }
      return r;
    });
    updateProposal(proposal.id, { resources: updated });
    addToast("success", "Resource updated.");
    setEditingResource(null);
  };

  const handleDeleteResource = (id: string) => {
    if (confirm("Remove this resource link?")) {
      const updated = (proposal.resources || []).filter((r) => r.id !== id);
      updateProposal(proposal.id, { resources: updated });
      addToast("success", "Resource removed.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Main 2 Columns: Problem & Outcomes & Resources */}
      <div className="lg:col-span-2 space-y-8">
        {/* Problem Statement */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text-primary)] font-mono-data uppercase tracking-wider text-[11px] text-[var(--text-tertiary)] flex items-center justify-between">
            <span>Research Problem Statement</span>
            <EditedBadge updatedAt={proposal.updatedAt} />
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
            {proposal.problemStatement}
          </p>
        </div>

        {/* Target Outcomes */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Key Deliverable Outcomes</h3>
            {isResearcher && (
              <button
                onClick={() => setAddOutcomeModalOpen(true)}
                className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold hover:bg-[var(--surface-3)] transition-all cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Outcome
              </button>
            )}
          </div>

          {(!proposal.expectedOutcomes && !proposal.targetOutcomes) ||
          ((proposal.expectedOutcomes || proposal.targetOutcomes)?.length === 0) ? (
            <p className="text-xs text-[var(--text-tertiary)] italic">No target outcomes specified yet.</p>
          ) : (
            <div className="space-y-2">
              {(proposal.expectedOutcomes || proposal.targetOutcomes || []).map((outcome, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] flex items-start justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-2 text-[var(--text-primary)]">
                    <CheckCircle2 className="h-4 w-4 text-[var(--status-success)] shrink-0 mt-0.5" />
                    <span>{outcome}</span>
                  </div>

                  {isResearcher && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setEditingOutcomeIndex(idx);
                          setEditOutcomeText(outcome);
                        }}
                        className="p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--tangelo-500)] transition-colors cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteOutcome(idx)}
                        className="p-1 rounded text-[var(--text-tertiary)] hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* External Resources */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">References & Technical Papers</h3>
            {isResearcher && (
              <button
                onClick={() => setAddResourceModalOpen(true)}
                className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs font-semibold hover:bg-[var(--surface-3)] transition-all cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Resource
              </button>
            )}
          </div>

          {!proposal.resources || proposal.resources.length === 0 ? (
            <p className="text-xs text-[var(--text-tertiary)] italic">No references linked yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {proposal.resources.map((res) => (
                <div
                  key={res.id}
                  className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] flex flex-col justify-between space-y-2 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] font-mono-data text-[10px] font-bold uppercase">
                        {res.type}
                      </span>
                      <EditedBadge updatedAt={res.updatedAt} />
                    </div>
                    <h4 className="font-bold text-[var(--text-primary)] line-clamp-1">{res.title}</h4>
                    {res.notes && <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">{res.notes}</p>}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]/50 text-[10px] font-mono-data">
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--tangelo-500)] font-bold hover:underline inline-flex items-center gap-1"
                    >
                      Open Reference <ExternalLink className="h-3 w-3" />
                    </a>

                    {isResearcher && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingResource(res);
                            setEditResTitle(res.title);
                            setEditResUrl(res.url);
                            setEditResType(res.type);
                            setEditResNotes(res.notes || "");
                          }}
                          className="p-1 text-[var(--text-tertiary)] hover:text-[var(--tangelo-500)]"
                        >
                          <Edit3 className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteResource(res.id)}
                          className="p-1 text-[var(--text-tertiary)] hover:text-red-400"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Side Column: Research Control Panel & Status */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-6 sticky top-20 shadow-sm">
          <div className="space-y-2 border-b border-[var(--border-subtle)] pb-4">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Proposal Overview & Controls</h3>
            <p className="text-xs text-[var(--text-secondary)]">Owner: {proposal.owner?.name || "Researcher"}</p>
          </div>

          {/* Key Properties */}
          <div className="space-y-3 text-xs font-mono-data">
            <div className="flex justify-between items-center">
              <span className="text-[var(--text-tertiary)]">Domain Category:</span>
              <span className="font-bold text-[var(--text-primary)]">{proposal.category}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[var(--text-tertiary)]">Submitted Date:</span>
              <span className="font-bold text-[var(--text-primary)]">{formatDate(proposal.createdAt)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[var(--text-tertiary)]">Proposed Deadline:</span>
              <span className="font-bold text-[var(--text-primary)]">{formatDate((proposal as any).estimatedCompletionDate || proposal.targetCompletionDate)}</span>
            </div>
          </div>

          {/* Extension Status */}
          {(() => {
            const ext = proposal.extensionState || proposal.extension;
            if (!ext || ext.status === "none") return null;
            return (
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--tangelo-500)]/30 space-y-1 text-xs">
                <div className="flex items-center justify-between font-bold text-[var(--tangelo-500)]">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Extension Request</span>
                  <span className="uppercase text-[10px]">{ext.status}</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">Requested completion: {formatDate(ext.currentDeadline || ext.requestedDate || "")}</p>
                {ext.reason && <p className="text-[11px] text-[var(--text-tertiary)] italic">"{ext.reason}"</p>}
              </div>
            );
          })()}

          {/* Action CTAs */}
          <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
            {isResearcher && (
              <button
                onClick={() => navigate(`/proposals/${proposal.id}/edit`)}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-[var(--surface-2)] text-[var(--tangelo-500)] border border-[var(--tangelo-500)]/30 text-xs font-bold hover:bg-[var(--tangelo-500)]/10 transition-all cursor-pointer"
              >
                <Edit3 className="h-4 w-4" /> Edit Proposal Specifications
              </button>
            )}

            {proposal.status === "approved" && isResearcher && (
              <button
                onClick={() => {
                  startResearch(proposal.id);
                  addToast("success", "Research session initiated.");
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold hover:bg-[var(--tangelo-600)] transition-all shadow cursor-pointer"
              >
                <Play className="h-4 w-4" /> Start Active Research
              </button>
            )}

            {isResearcher && (
              <button
                onClick={onOpenExtensionModal}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-[var(--surface-2)] text-[var(--text-primary)] text-xs font-bold hover:bg-[var(--surface-3)] transition-all cursor-pointer"
              >
                <Clock className="h-4 w-4 text-[var(--tangelo-500)]" /> Request Deadline Extension
              </button>
            )}

            {activeRole === "admin" && (
              <button
                onClick={onOpenAdminResetModal}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-[var(--surface-2)] text-amber-500 text-xs font-bold hover:bg-[var(--surface-3)] transition-all cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" /> Admin Reset Extension
              </button>
            )}

            {isResearcher && (
              <button
                onClick={onOpenDeleteReqModal}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-red-500/10 text-red-500 text-xs font-bold hover:bg-red-500/20 transition-all cursor-pointer"
              >
                <AlertTriangle className="h-4 w-4" /> Request Deletion
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Add Outcome Modal */}
      <Modal
        isOpen={addOutcomeModalOpen}
        onClose={() => setAddOutcomeModalOpen(false)}
        title="Add Target Outcome"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Outcome Description</label>
            <input
              type="text"
              value={newOutcomeText}
              onChange={(e) => setNewOutcomeText(e.target.value)}
              placeholder="e.g. Publish open-source benchmark dataset"
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setAddOutcomeModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleAddOutcome}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Add Outcome
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Outcome Modal */}
      <Modal
        isOpen={editingOutcomeIndex !== null}
        onClose={() => setEditingOutcomeIndex(null)}
        title="Edit Target Outcome"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Outcome Description</label>
            <input
              type="text"
              value={editOutcomeText}
              onChange={(e) => setEditOutcomeText(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setEditingOutcomeIndex(null)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveOutcomeEdit}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Update Outcome
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Resource Modal */}
      <Modal
        isOpen={addResourceModalOpen}
        onClose={() => setAddResourceModalOpen(false)}
        title="Add Reference Resource"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Title</label>
            <input
              type="text"
              value={resTitle}
              onChange={(e) => setResTitle(e.target.value)}
              placeholder="e.g. Attention Is All You Need paper"
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">URL / Link</label>
              <input
                type="text"
                value={resUrl}
                onChange={(e) => setResUrl(e.target.value)}
                placeholder="https://arxiv.org/..."
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Resource Type</label>
              <select
                value={resType}
                onChange={(e) => setResType(e.target.value as any)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              >
                <option value="paper">Research Paper</option>
                <option value="repo">GitHub Repository</option>
                <option value="document">Documentation</option>
                <option value="video">Video Lecture</option>
                <option value="article">Article</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Notes / Key Takeaways</label>
            <textarea
              rows={3}
              value={resNotes}
              onChange={(e) => setResNotes(e.target.value)}
              placeholder="Summary of how this paper influences our design..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setAddResourceModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleAddResource}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Link Resource
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Resource Modal */}
      <Modal
        isOpen={!!editingResource}
        onClose={() => setEditingResource(null)}
        title="Edit Reference Resource"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Title</label>
            <input
              type="text"
              value={editResTitle}
              onChange={(e) => setEditResTitle(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">URL / Link</label>
              <input
                type="text"
                value={editResUrl}
                onChange={(e) => setEditResUrl(e.target.value)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Resource Type</label>
              <select
                value={editResType}
                onChange={(e) => setEditResType(e.target.value as any)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              >
                <option value="paper">Research Paper</option>
                <option value="repo">GitHub Repository</option>
                <option value="document">Documentation</option>
                <option value="video">Video Lecture</option>
                <option value="article">Article</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Notes / Key Takeaways</label>
            <textarea
              rows={3}
              value={editResNotes}
              onChange={(e) => setEditResNotes(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setEditingResource(null)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveResourceEdit}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Update Resource
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
