import React, { FC, useState } from "react";
import {
  Plus,
  Edit3,
  Trash2,
  Upload,
  Link as LinkIcon,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ExternalLink,
  FileText,
} from "lucide-react";
import { Proposal, Deliverable, DeliverableStatus } from "../../../types";
import { useAppStore } from "../../../stores/useAppStore";
import { Modal } from "../../../components/Modal";
import { formatDate, formatDateTime, formatFileSize } from "../../../utils/format";
import { EditedBadge } from "./EditedBadge";

interface ProposalDeliverablesTabProps {
  proposal: Proposal;
  isResearcher: boolean;
}

export const ProposalDeliverablesTab: FC<ProposalDeliverablesTabProps> = ({
  proposal,
  isResearcher,
}) => {
  const {
    addDeliverable,
    updateDeliverable,
    deleteDeliverable,
    submitDeliverableArtifact,
    addToast,
  } = useAppStore();

  // Artifact Upload Modal State
  const [selectedDeliverableId, setSelectedDeliverableId] = useState<string | null>(null);
  const [artifactUrl, setArtifactUrl] = useState("");
  const [artifactNotes, setArtifactNotes] = useState("");
  const [submissionType, setSubmissionType] = useState<"url" | "file">("url");
  const [uploadedFile, setUploadedFile] = useState<{ name: string; base64: string; size: number } | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Add Deliverable Modal State
  const [addDeliverableModalOpen, setAddDeliverableModalOpen] = useState(false);
  const [delTitle, setDelTitle] = useState("");
  const [delDesc, setDelDesc] = useState("");
  const [delRequirement, setDelRequirement] = useState<"mandatory" | "optional">("mandatory");
  const [delDueDate, setDelDueDate] = useState("2026-08-15");

  // Edit Deliverable Modal State
  const [editingDeliverable, setEditingDeliverable] = useState<Deliverable | null>(null);
  const [editDelTitle, setEditDelTitle] = useState("");
  const [editDelDesc, setEditDelDesc] = useState("");
  const [editDelReq, setEditDelReq] = useState<"mandatory" | "optional">("mandatory");
  const [editDelDueDate, setEditDelDueDate] = useState("");
  const [editDelStatus, setEditDelStatus] = useState<DeliverableStatus>("not_started");

  const handleFileChange = (file: File) => {
    const maxSize = 3 * 1024 * 1024; // 3MB limit
    if (file.size > maxSize) {
      addToast("error", "File is too large. Maximum size allowed is 3MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setUploadedFile({
          name: file.name,
          base64: reader.result,
          size: file.size,
        });
        addToast("success", `File "${file.name}" uploaded successfully.`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleAddDeliverableSubmit = () => {
    if (!delTitle.trim()) {
      addToast("error", "Deliverable title is required.");
      return;
    }

    addDeliverable(proposal.id, {
      title: delTitle.trim(),
      description: delDesc.trim(),
      requirement: delRequirement,
      type: "code",
      dueDate: delDueDate,
      status: "not_started",
    });

    addToast("success", "Deliverable milestone added.");
    setAddDeliverableModalOpen(false);
    setDelTitle("");
    setDelDesc("");
  };

  const handleEditDeliverableSubmit = () => {
    if (!editingDeliverable || !editDelTitle.trim()) return;

    updateDeliverable(proposal.id, editingDeliverable.id, {
      title: editDelTitle.trim(),
      description: editDelDesc.trim(),
      requirement: editDelReq,
      dueDate: editDelDueDate,
      status: editDelStatus,
    });

    addToast("success", "Deliverable updated.");
    setEditingDeliverable(null);
  };

  const handleDeleteDeliverableClick = (delId: string) => {
    if (confirm("Are you sure you want to remove this deliverable milestone?")) {
      deleteDeliverable(proposal.id, delId);
      addToast("success", "Deliverable removed.");
    }
  };

  const handleArtifactSubmit = () => {
    if (!selectedDeliverableId) return;

    let finalPayloadUrl = "";
    if (submissionType === "url") {
      if (!artifactUrl.trim()) {
        addToast("error", "Artifact URL cannot be empty.");
        return;
      }
      finalPayloadUrl = artifactUrl.trim();
    } else {
      if (!uploadedFile) {
        addToast("error", "Please upload a valid file artifact.");
        return;
      }
      finalPayloadUrl = uploadedFile.base64;
    }

    submitDeliverableArtifact(proposal.id, selectedDeliverableId, finalPayloadUrl, artifactNotes);
    addToast("success", "Artifact submitted successfully.");
    setSelectedDeliverableId(null);
    setArtifactUrl("");
    setArtifactNotes("");
    setUploadedFile(null);
  };

  const deliverables = proposal.deliverables || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Research Deliverables & Artifact Versioning</h3>
          <p className="text-[11px] text-[var(--text-secondary)]">Required code repositories, technical documentation, benchmarks, and data outputs.</p>
        </div>

        {isResearcher && (
          <button
            onClick={() => setAddDeliverableModalOpen(true)}
            className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow hover:bg-[var(--tangelo-600)] transition-all cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Milestone
          </button>
        )}
      </div>

      {deliverables.length === 0 ? (
        <div className="p-8 text-center text-xs text-[var(--text-tertiary)] bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl">
          No deliverable milestones defined for this proposal yet.
        </div>
      ) : (
        <div className="space-y-4">
          {deliverables.map((del) => {
            const hasSubmitted = del.status === "submitted" || del.status === "accepted";
            const currentVer = del.currentVersion || del.versions?.[0];

            return (
              <div
                key={del.id}
                className="p-5 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] space-y-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[var(--text-primary)]">{del.title}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono-data font-bold uppercase ${
                          del.requirement === "mandatory"
                            ? "bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] border border-[var(--tangelo-500)]/20"
                            : "bg-[var(--surface-3)] text-[var(--text-tertiary)]"
                        }`}
                      >
                        {del.requirement}
                      </span>
                      <EditedBadge updatedAt={del.updatedAt} />
                    </div>
                    {del.description && <p className="text-xs text-[var(--text-secondary)]">{del.description}</p>}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono-data font-bold uppercase text-[var(--tangelo-500)]">
                      {del.status.replace("_", " ")}
                    </span>

                    {isResearcher && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingDeliverable(del);
                            setEditDelTitle(del.title);
                            setEditDelDesc(del.description || "");
                            setEditDelReq(del.requirement);
                            setEditDelDueDate(del.dueDate);
                            setEditDelStatus(del.status);
                          }}
                          className="p-1 rounded text-[var(--text-tertiary)] hover:text-[var(--tangelo-500)] transition-colors cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteDeliverableClick(del.id)}
                          className="p-1 rounded text-[var(--text-tertiary)] hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Due Date & Artifact Status */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[var(--surface-2)] text-xs font-mono-data">
                  <div className="flex items-center gap-2 text-[var(--text-tertiary)]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Target Due Date: <strong className="text-[var(--text-primary)]">{formatDate(del.dueDate)}</strong></span>
                  </div>

                  {isResearcher && (
                    <button
                      onClick={() => setSelectedDeliverableId(del.id)}
                      className="inline-flex items-center gap-1.5 py-1 px-3 rounded-lg bg-[var(--tangelo-500)]/15 text-[var(--tangelo-500)] font-bold hover:bg-[var(--tangelo-500)]/25 transition-all cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" /> Submit Artifact
                    </button>
                  )}
                </div>

                {/* Submitted Version Details */}
                {currentVer && (
                  <div className="p-3 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--border-subtle)] space-y-1 text-xs">
                    <div className="flex items-center justify-between font-mono-data">
                      <span className="font-bold text-[var(--tangelo-500)] flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Version {currentVer.version}
                      </span>
                      <span className="text-[10px] text-[var(--text-tertiary)]">{formatDateTime(currentVer.submittedAt)}</span>
                    </div>
                    {currentVer.notes && <p className="text-[11px] text-[var(--text-secondary)] italic">"{currentVer.notes}"</p>}
                    <a
                      href={currentVer.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-mono-data font-bold text-[var(--tangelo-500)] hover:underline inline-flex items-center gap-1 pt-1"
                    >
                      View Submission Payload <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Artifact Modal */}
      <Modal
        isOpen={!!selectedDeliverableId}
        onClose={() => setSelectedDeliverableId(null)}
        title="Submit Deliverable Artifact"
      >
        <div className="space-y-4">
          <div className="flex gap-2 p-1 bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)]">
            <button
              onClick={() => setSubmissionType("url")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                submissionType === "url"
                  ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] shadow"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              External URL
            </button>
            <button
              onClick={() => setSubmissionType("file")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                submissionType === "file"
                  ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] shadow"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              File Upload
            </button>
          </div>

          {submissionType === "url" ? (
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Artifact URL (GitHub, Drive, ArXiv)</label>
              <input
                type="text"
                value={artifactUrl}
                onChange={(e) => setArtifactUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
          ) : (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-6 text-center space-y-2 transition-all ${
                dragActive
                  ? "border-[var(--tangelo-500)] bg-[var(--tangelo-500)]/10"
                  : "border-[var(--border-subtle)] bg-[var(--surface-2)]"
              }`}
            >
              <Upload className="h-8 w-8 mx-auto text-[var(--tangelo-500)]" />
              <p className="text-xs text-[var(--text-primary)] font-bold">
                Drag & drop artifact here, or <label className="text-[var(--tangelo-500)] underline cursor-pointer">browse<input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])} /></label>
              </p>
              {uploadedFile && (
                <div className="p-2 rounded bg-[var(--surface-3)] text-xs font-mono-data text-[var(--status-success)] font-bold">
                  {uploadedFile.name} ({formatFileSize(uploadedFile.size)})
                </div>
              )}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Submission Notes</label>
            <textarea
              rows={3}
              value={artifactNotes}
              onChange={(e) => setArtifactNotes(e.target.value)}
              placeholder="Summary of changes or build instructions..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setSelectedDeliverableId(null)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleArtifactSubmit}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Submit Artifact Payload
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Deliverable Modal */}
      <Modal
        isOpen={addDeliverableModalOpen}
        onClose={() => setAddDeliverableModalOpen(false)}
        title="Add Deliverable Milestone"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Title</label>
            <input
              type="text"
              value={delTitle}
              onChange={(e) => setDelTitle(e.target.value)}
              placeholder="e.g. Model Checkpoint & Evaluation Benchmark"
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Requirement Level</label>
              <select
                value={delRequirement}
                onChange={(e) => setDelRequirement(e.target.value as any)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              >
                <option value="mandatory">Mandatory</option>
                <option value="optional">Optional</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Due Date</label>
              <input
                type="date"
                value={delDueDate}
                onChange={(e) => setDelDueDate(e.target.value)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Description</label>
            <textarea
              rows={3}
              value={delDesc}
              onChange={(e) => setDelDesc(e.target.value)}
              placeholder="Criteria for completion..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setAddDeliverableModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleAddDeliverableSubmit}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Add Milestone
            </button>
          </div>
        </div>
      </Modal>

      {/* Edit Deliverable Modal */}
      <Modal
        isOpen={!!editingDeliverable}
        onClose={() => setEditingDeliverable(null)}
        title="Edit Deliverable Milestone"
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Title</label>
            <input
              type="text"
              value={editDelTitle}
              onChange={(e) => setEditDelTitle(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Requirement</label>
              <select
                value={editDelReq}
                onChange={(e) => setEditDelReq(e.target.value as any)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              >
                <option value="mandatory">Mandatory</option>
                <option value="optional">Optional</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Status</label>
              <select
                value={editDelStatus}
                onChange={(e) => setEditDelStatus(e.target.value as any)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              >
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="submitted">Submitted</option>
                <option value="accepted">Accepted</option>
                <option value="changes_requested">Changes Requested</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[var(--text-primary)]">Due Date</label>
              <input
                type="date"
                value={editDelDueDate}
                onChange={(e) => setEditDelDueDate(e.target.value)}
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[var(--text-primary)]">Description</label>
            <textarea
              rows={3}
              value={editDelDesc}
              onChange={(e) => setEditDelDesc(e.target.value)}
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-2.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setEditingDeliverable(null)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] text-xs font-bold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleEditDeliverableSubmit}
              className="px-4 py-2 rounded-xl bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold shadow"
            >
              Save Milestone Updates
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
