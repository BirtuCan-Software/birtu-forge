import { FC, useState } from "react";
import {
  Presentation,
  Calendar,
  Clock,
  Play,
  Square,
  Plus,
  Edit3,
  Trash2,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { Proposal, Presentation as PresentationType, AgendaItem } from "../../../types";
import { useAppStore } from "../../../stores/useAppStore";
import { Modal } from "../../../components/Modal";
import { formatDate, formatTime } from "../../../utils/format";
import { EditedBadge } from "./EditedBadge";

interface ProposalPresentationTabProps {
  proposal: Proposal;
  presentation?: PresentationType;
  isResearcher: boolean;
}

export const ProposalPresentationTab: FC<ProposalPresentationTabProps> = ({
  proposal,
  presentation,
  isResearcher,
}) => {
  const {
    updateAgenda,
    setPresentationLive,
    endPresentation,
    addToast,
  } = useAppStore();

  // Add Agenda Item Modal
  const [addAgendaModalOpen, setAddAgendaModalOpen] = useState(false);
  const [agTitle, setAgTitle] = useState("");
  const [agDuration, setAgDuration] = useState("15");
  const [agDesc, setAgDesc] = useState("");

  // Edit Agenda Item Modal
  const [editingAgenda, setEditingAgenda] = useState<AgendaItem | null>(null);
  const [editAgTitle, setEditAgTitle] = useState("");
  const [editAgDuration, setEditAgDuration] = useState("15");
  const [editAgDesc, setEditAgDesc] = useState("");
  const [editAgCompleted, setEditAgCompleted] = useState(false);

  const handleAddAgendaSubmit = () => {
    if (!presentation || !agTitle.trim()) {
      addToast("error", "Agenda title is required.");
      return;
    }

    const newAgenda: AgendaItem = {
      id: `ag_${Date.now()}`,
      title: agTitle.trim(),
      durationMinutes: parseInt(agDuration) || 15,
      description: agDesc.trim(),
      completed: false,
    };

    updateAgenda(presentation.id, [...(presentation.agenda || []), newAgenda]);
    addToast("success", "Agenda item added.");
    setAddAgendaModalOpen(false);
    setAgTitle("");
    setAgDesc("");
  };

  const handleEditAgendaSubmit = () => {
    if (!presentation || !editingAgenda || !editAgTitle.trim()) return;

    const updatedAgenda = (presentation.agenda || []).map((item) => {
      if (item.id === editingAgenda.id) {
        return {
          ...item,
          title: editAgTitle.trim(),
          durationMinutes: parseInt(editAgDuration) || 15,
          description: editAgDesc.trim(),
          completed: editAgCompleted,
          updatedAt: new Date().toISOString(),
        };
      }
      return item;
    });

    updateAgenda(presentation.id, updatedAgenda);
    addToast("success", "Agenda item updated.");
    setEditingAgenda(null);
  };

  const handleDeleteAgenda = (agId: string) => {
    if (!presentation) return;
    if (confirm("Remove this agenda item?")) {
      const updatedAgenda = (presentation.agenda || []).filter((item) => item.id !== agId);
      updateAgenda(presentation.id, updatedAgenda);
      addToast("success", "Agenda item removed.");
    }
  };

  const handleToggleAgendaCompleted = (ag: AgendaItem) => {
    if (!presentation) return;
    const updatedAgenda = (presentation.agenda || []).map((item) => {
      if (item.id === ag.id) {
        return { ...item, completed: !item.completed, updatedAt: new Date().toISOString() };
      }
      return item;
    });
    updateAgenda(presentation.id, updatedAgenda);
  };

  if (!presentation) {
    return (
      <div className="p-8 text-center text-xs text-[var(--text-tertiary)] bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl space-y-2">
        <Presentation className="h-8 w-8 mx-auto text-[var(--text-tertiary)]" />
        <p>No presentation session scheduled for this proposal yet.</p>
      </div>
    );
  }

  const isLive = presentation.status === "in_progress" || presentation.status === "live";

  return (
    <div className="space-y-6">
      {/* Header Banner & Live Status Controls */}
      <div className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-[var(--tangelo-500)]/15 border border-[var(--tangelo-500)]/30 text-[var(--tangelo-500)] text-xs font-mono-data font-bold uppercase">
                {presentation.status}
              </span>
              <span className="text-xs text-[var(--text-tertiary)] font-mono-data">{presentation.location || "Online Room"}</span>
            </div>
            <h3 className="text-lg font-bold text-[var(--text-primary)]">{presentation.title || `${proposal.title} Presentation`}</h3>
          </div>

          {/* Live Presentation Button Actions */}
          {isResearcher && (
            <div className="flex items-center gap-2">
              {!isLive ? (
                <button
                  onClick={() => {
                    setPresentationLive(presentation.id);
                    addToast("success", "Presentation session is now LIVE!");
                  }}
                  className="inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold hover:bg-[var(--tangelo-600)] transition-all shadow cursor-pointer"
                >
                  <Play className="h-4 w-4" /> Go Live
                </button>
              ) : (
                <button
                  onClick={() => {
                    endPresentation(presentation.id);
                    addToast("info", "Presentation session ended.");
                  }}
                  className="inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-red-500 text-white text-xs font-bold hover:bg-red-600 transition-all shadow cursor-pointer"
                >
                  <Square className="h-4 w-4" /> End Session
                </button>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[var(--border-subtle)]/50 text-xs font-mono-data text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[var(--tangelo-500)]" />
            <span>Date: <strong className="text-[var(--text-primary)]">{formatDate(presentation.scheduledAt)}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--tangelo-500)]" />
            <span>Time: <strong className="text-[var(--text-primary)]">{formatTime(presentation.scheduledAt)}</strong></span>
          </div>
          {presentation.meetingUrl && (
            <div className="flex items-center gap-2 min-w-0 w-full">
              <ExternalLink className="h-4 w-4 text-[var(--tangelo-500)]" />
              <a
                href={presentation.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--tangelo-500)] font-bold hover:underline truncate"
              >
                Join Virtual Meeting
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Agenda Items List */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Presentation Agenda & Time Blocks</h3>
            <p className="text-[11px] text-[var(--text-secondary)]">Structured topic breakdown and discussion duration.</p>
          </div>

          {isResearcher && (
            <button
              onClick={() => setAddAgendaModalOpen(true)}
              className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow hover:bg-[var(--tangelo-600)] transition-all cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add Topic
            </button>
          )}
        </div>

        {!presentation.agenda || presentation.agenda.length === 0 ? (
          <p className="text-xs text-[var(--text-tertiary)] italic p-4 text-center">No agenda items defined yet.</p>
        ) : (
          <div className="space-y-3">
            {presentation.agenda.map((item, idx) => (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                  item.completed
                    ? "bg-[var(--surface-2)]/50 border-[var(--border-subtle)] opacity-70"
                    : "bg-[var(--surface-2)] border-[var(--border-subtle)]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleAgendaCompleted(item)}
                    className={`p-1 rounded-lg border transition-all cursor-pointer mt-0.5 ${
                      item.completed
                        ? "bg-emerald-500 text-white border-emerald-500"
                        : "bg-[var(--surface-1)] border-[var(--border-subtle)] text-transparent hover:border-[var(--tangelo-500)]"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-data text-xs text-[var(--tangelo-500)] font-bold">#{idx + 1}</span>
                      <span className={`text-xs font-bold ${item.completed ? "line-through text-[var(--text-tertiary)]" : "text-[var(--text-primary)]"}`}>
                        {item.title}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[var(--surface-3)] font-mono-data text-[10px] text-[var(--text-secondary)]">
                        {item.durationMinutes} mins
                      </span>
                      <EditedBadge updatedAt={item.updatedAt} />
                    </div>
                    {item.description && <p className="text-xs text-[var(--text-secondary)]">{item.description}</p>}
                  </div>
                </div>

                {isResearcher && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setEditingAgenda(item);
                        setEditAgTitle(item.title);
                        setEditAgDuration(item.durationMinutes.toString());
                        setEditAgDesc(item.description || "");
                        setEditAgCompleted(item.completed);
                      }}
                      className="p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--tangelo-500)] transition-colors cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteAgenda(item.id)}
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

      {/* Add Agenda Modal */}
      <Modal
        isOpen={addAgendaModalOpen}
        onClose={() => setAddAgendaModalOpen(false)}
        title="Add Agenda Topic"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Topic Title</label>
              <input
                type="text"
                value={agTitle}
                onChange={(e) => setAgTitle(e.target.value)}
                placeholder="e.g. System Architecture & Benchmark Results"
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Duration (Mins)</label>
              <input
                type="number"
                value={agDuration}
                onChange={(e) => setAgDuration(e.target.value)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Description</label>
            <textarea
              rows={3}
              value={agDesc}
              onChange={(e) => setAgDesc(e.target.value)}
              placeholder="Key discussion points..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setAddAgendaModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleAddAgendaSubmit}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Add Topic
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Agenda Modal */}
      <Modal
        isOpen={!!editingAgenda}
        onClose={() => setEditingAgenda(null)}
        title="Edit Agenda Topic"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Topic Title</label>
              <input
                type="text"
                value={editAgTitle}
                onChange={(e) => setEditAgTitle(e.target.value)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Duration (Mins)</label>
              <input
                type="number"
                value={editAgDuration}
                onChange={(e) => setEditAgDuration(e.target.value)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Description</label>
            <textarea
              rows={3}
              value={editAgDesc}
              onChange={(e) => setEditAgDesc(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="agCompletedCheck"
              checked={editAgCompleted}
              onChange={(e) => setEditAgCompleted(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="agCompletedCheck" className="text-xs font-bold text-[var(--text-primary)] cursor-pointer">
              Mark as Completed Topic
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setEditingAgenda(null)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleEditAgendaSubmit}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Update Topic
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
