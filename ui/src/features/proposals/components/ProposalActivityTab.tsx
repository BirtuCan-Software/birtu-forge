import { FC, useState } from "react";
import { Plus, Edit3, Trash2 } from "lucide-react";
import { Proposal, AuditLog } from "../../../types";
import { useAppStore } from "../../../stores/useAppStore";
import { Modal } from "../../../components/Modal";
import { formatDate, formatDateTime } from "../../../utils/format";
import { EditedBadge } from "./EditedBadge";

interface ProposalActivityTabProps {
  proposal: Proposal;
  isResearcher: boolean;
}

export const ProposalActivityTab: FC<ProposalActivityTabProps> = ({ proposal, isResearcher }) => {
  const { currentUser, auditLogs, addToast, updateProposal } = useAppStore();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [actAction, setActAction] = useState("Progress Note");
  const [actNote, setActNote] = useState("");

  const [editingLog, setEditingLog] = useState<AuditLog | null>(null);
  const [editActAction, setEditActAction] = useState("");
  const [editActNote, setEditActNote] = useState("");

  const proposalAuditLogs = auditLogs.filter(
    (a) => a.entityId === proposal.id || a.entityId === proposal.title
  );

  const handleAddLog = () => {
    if (!actNote.trim()) {
      addToast("error", "Activity description cannot be empty.");
      return;
    }

    const newLog: AuditLog = {
      id: `act_${Date.now()}`,
      entityType: "proposal",
      entityId: proposal.id,
      entityName: proposal.title,
      action: actAction,
      actor: currentUser,
      summary: actAction,
      details: actNote,
      timestamp: new Date().toISOString(),
    };

    updateProposal(proposal.id, {
      auditHistory: [newLog, ...(proposal.auditHistory || [])],
    });

    addToast("success", "Activity log added successfully.");
    setAddModalOpen(false);
    setActNote("");
  };

  const handleSaveEdit = () => {
    if (!editingLog || !editActNote.trim()) {
      addToast("error", "Log note cannot be empty.");
      return;
    }

    const updatedHistory = (proposal.auditHistory || []).map((item) => {
      if (item.id === editingLog.id) {
        return {
          ...item,
          action: editActAction,
          details: editActNote,
          updatedAt: new Date().toISOString(),
        };
      }
      return item;
    });

    updateProposal(proposal.id, { auditHistory: updatedHistory });
    addToast("success", "Activity log updated.");
    setEditingLog(null);
  };

  const handleDeleteLog = (id: string) => {
    if (confirm("Are you sure you want to remove this log entry?")) {
      const updatedHistory = (proposal.auditHistory || []).filter((item) => item.id !== id);
      updateProposal(proposal.id, { auditHistory: updatedHistory });
      addToast("success", "Activity log deleted.");
    }
  };

  const historyLogs = proposal.auditHistory || proposalAuditLogs;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Proposal Audit History & Activity Timeline</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Immutable log of research status changes, review notes, and submission milestones.</p>
        </div>
        {isResearcher && (
          <button
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow hover:bg-[var(--tangelo-600)] transition-all cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Log Activity
          </button>
        )}
      </div>

      {historyLogs.length === 0 ? (
        <div className="p-8 text-center text-xs text-[var(--text-tertiary)] bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl">
          No recorded activity logs for this proposal yet.
        </div>
      ) : (
        <div className="relative border-l-2 border-[var(--border-subtle)] ml-4 space-y-6 pl-6 py-2">
          {historyLogs.map((log) => (
            <div key={log.id} className="relative group">
              {/* Node dot */}
              <div className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full bg-[var(--tangelo-500)] border-2 border-[var(--surface-0)] shadow" />

              <div className="p-4 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[var(--text-primary)]">{log.action}</span>
                    <EditedBadge updatedAt={log.updatedAt} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-data text-[10px] text-[var(--text-tertiary)]">{formatDateTime(log.timestamp)}</span>
                    {isResearcher && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingLog(log);
                            setEditActAction(log.action);
                            setEditActNote(log.details);
                          }}
                          className="p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--tangelo-500)] transition-colors cursor-pointer"
                          title="Edit Log"
                        >
                          <Edit3 className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteLog(log.id)}
                          className="p-1 rounded text-[var(--text-tertiary)] hover:text-red-400 transition-colors cursor-pointer"
                          title="Delete Log"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{log.details}</p>

                {log.actor && (
                  <div className="text-[10px] text-[var(--text-tertiary)] font-mono-data pt-1 border-t border-[var(--border-subtle)]/40 flex items-center gap-1">
                    Logged by <span className="text-[var(--text-secondary)] font-semibold">{log.actor.name}</span> ({log.actor.role})
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Log Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Log Progress Activity"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Action / Event Header</label>
            <input
              type="text"
              value={actAction}
              onChange={(e) => setActAction(e.target.value)}
              placeholder="e.g. Completed Phase 1 Experimentation"
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Details & Notes</label>
            <textarea
              rows={4}
              value={actNote}
              onChange={(e) => setActNote(e.target.value)}
              placeholder="Describe progress, findings, or technical blockers..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleAddLog}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold hover:bg-[var(--tangelo-600)] shadow"
            >
              Save Activity Entry
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Log Modal */}
      <Modal
        isOpen={!!editingLog}
        onClose={() => setEditingLog(null)}
        title="Edit Activity Log"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Action / Event Header</label>
            <input
              type="text"
              value={editActAction}
              onChange={(e) => setEditActAction(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Details & Notes</label>
            <textarea
              rows={4}
              value={editActNote}
              onChange={(e) => setEditActNote(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setEditingLog(null)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold hover:bg-[var(--tangelo-600)] shadow"
            >
              Update Log Entry
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
