import React, { FC, useState } from "react";
import {
  CheckSquare,
  Upload,
  Plus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Code2,
  Presentation,
  Volume2,
  ExternalLink,
  X,
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { DeliverableStatus, DeliverableType } from "../../types";
import { useDeliverablesQuery } from "../../lib/hooks";
import { PaginationControls } from "../../components/PaginationControls";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { StatusBadge } from "../../components/Badge";
import { Modal } from "../../components/Modal";
import { formatDate } from "../../utils/format";
import { ViewModeToggle, getDefaultViewMode, ViewMode } from "../../components/ViewModeToggle";

export const DeliverablesView: FC = () => {
  const { submitDeliverableArtifact, navigate, addToast } = useAppStore();

  const [activeTab, setActiveTab] = useState<string>("all");
  const [selectedDeliverableId, setSelectedDeliverableId] = useState<string | null>(null);
  const [artifactUrl, setArtifactUrl] = useState("");
  const [artifactNotes, setArtifactNotes] = useState("");
  const [submissionType, setSubmissionType] = useState<"url" | "file">("url");
  const [uploadedFile, setUploadedFile] = useState<{ name: string; base64: string; size: number } | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(() => getDefaultViewMode("grid"));
  const [page, setPage] = useState(1);
  const limit = 5;

  const { data: deliverablesData, isLoading } = useDeliverablesQuery({
    page,
    limit,
    activeTab,
  });

  const paginatedDeliverables = deliverablesData?.data || [];

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setPage(1);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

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

  const handleArtifactSubmit = () => {
    if (!selectedDeliverableId) return;

    let finalUrl = "";
    let finalNotes = artifactNotes;

    if (submissionType === "url") {
      if (!artifactUrl.trim()) {
        addToast("error", "Artifact URL or file link is required.");
        return;
      }
      finalUrl = artifactUrl.trim();
    } else {
      if (!uploadedFile) {
        addToast("error", "Please upload a file.");
        return;
      }
      finalUrl = uploadedFile.base64;
      finalNotes = `[File: ${uploadedFile.name}]${artifactNotes ? " " + artifactNotes : ""}`;
    }

    submitDeliverableArtifact(selectedDeliverableId, finalUrl, finalNotes);
    setSelectedDeliverableId(null);
    setArtifactUrl("");
    setArtifactNotes("");
    setUploadedFile(null);
    setSubmissionType("url");
  };

  const getDeliverableIcon = (type: DeliverableType) => {
    switch (type) {
      case "presentation_slides":
        return <Presentation className="h-4 w-4 text-[var(--tangelo-500)]" />;
      case "code_repository":
        return <Code2 className="h-4 w-4 text-[var(--status-progress)]" />;
      case "audio_recording":
        return <Volume2 className="h-4 w-4 text-[var(--status-warning)]" />;
      default:
        return <FileText className="h-4 w-4 text-[var(--text-secondary)]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Technical Research Deliverables
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Track mandatory research slides, architecture specifications, benchmark suites, and code repositories.
          </p>
        </div>
      </div>

      {/* Tabs Grid & View Mode Toggle */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-1.5 p-1.5 bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-xl flex-1 text-xs font-medium shadow-xs">
          {[
            { id: "all", label: "All Deliverables" },
            { id: "due_soon", label: "Due Soon" },
            { id: "overdue", label: "Overdue" },
            { id: "submitted", label: "Submitted for Review" },
            { id: "accepted", label: "Accepted" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`px-3 py-2 rounded-lg transition-all text-center truncate ${
                activeTab === tab.id
                  ? "bg-[var(--surface-2)] text-[var(--tangelo-500)] font-bold shadow-xs border border-[var(--border-subtle)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]/50 border border-transparent"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
      </div>

      {/* Deliverables Table / Cards */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoading ? (
            <div className="col-span-full">
              <LoadingSkeleton count={3} />
            </div>
          ) : paginatedDeliverables.length === 0 ? (
            <div className="col-span-full p-12 text-center text-xs text-[var(--text-tertiary)] rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
              No deliverables found for this filter tab.
            </div>
          ) : (
            paginatedDeliverables.map((d) => (
              <div
                key={d.id}
                className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--tangelo-700)] transition-all flex flex-col justify-between space-y-4 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {getDeliverableIcon(d.type)}
                        <span className="font-mono-data text-xs font-bold text-[var(--tangelo-500)]">{d.id}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono-data uppercase font-bold ${
                            d.requirement === "mandatory"
                              ? "bg-[var(--tangelo-500)]/20 text-[var(--tangelo-500)] border border-[var(--tangelo-500)]/40"
                              : "bg-[var(--surface-3)] text-[var(--text-secondary)]"
                          }`}
                        >
                          {d.requirement}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)] leading-snug">{d.title}</h3>
                      <p className="text-xs text-[var(--text-secondary)]">Proposal: {d.proposalTitle} • Owner: {d.owner.name}</p>
                    </div>

                    <StatusBadge status={d.status} type="deliverable" size="sm" />
                  </div>

                  {d.description && <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3">{d.description}</p>}

                  {/* Version History Artifacts */}
                  {d.versions && d.versions.length > 0 && (
                    <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] space-y-2 text-xs">
                      <span className="text-[10px] font-mono-data uppercase tracking-wider text-[var(--text-tertiary)] font-bold">
                        Submitted Version Artifacts ({d.versions.length})
                      </span>
                      {d.versions.map((ver, idx) => {
                        const isBase64 = ver.fileUrl.startsWith("data:");
                        let displayName = ver.fileUrl;
                        let downloadName = `artifact-v${ver.version}`;

                        if (isBase64) {
                          const fileMatch = ver.notes.match(/^\[File:\s*(.*?)\]/);
                          if (fileMatch) {
                            displayName = `📄 ${fileMatch[1]}`;
                            downloadName = fileMatch[1];
                          } else {
                            displayName = "📄 Uploaded File";
                          }
                        }

                        // Strip out [File: ...] tag from notes when rendering them
                        const cleanedNotes = isBase64
                          ? ver.notes.replace(/^\[File:\s*(.*?)\]\s*/, "")
                          : ver.notes;

                        return (
                          <div key={idx} className="flex flex-col gap-1 border-b border-[var(--border-subtle)] last:border-0 pb-1.5 last:pb-0 font-mono-data text-[11px]">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-[var(--tangelo-500)] font-bold">v{ver.version}</span>
                                <a
                                  href={ver.fileUrl}
                                  download={isBase64 ? downloadName : undefined}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-[var(--text-primary)] hover:underline truncate max-w-xs font-semibold"
                                >
                                  {displayName}
                                </a>
                              </div>
                              <span className="text-[var(--text-tertiary)] text-[10px] shrink-0">{formatDate(ver.submittedAt)}</span>
                            </div>
                            {cleanedNotes && (
                              <p className="text-[10px] text-[var(--text-secondary)] font-normal font-sans italic pl-6">
                                Notes: {cleanedNotes}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
                  <span className="font-mono-data text-[var(--text-secondary)]">Due Date: {formatDate(d.dueDate)}</span>

                  <button
                    onClick={() => setSelectedDeliverableId(d.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold text-xs hover:opacity-90 transition-opacity"
                  >
                    <Upload className="h-4 w-4" /> Upload Version Artifact
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Deliverables Table View */
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)] font-mono-data uppercase">
                  <th className="py-3 px-4">Deliverable / Proposal</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Requirement</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-6 px-4">
                      <LoadingSkeleton type="row" count={4} />
                    </td>
                  </tr>
                ) : paginatedDeliverables.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[var(--text-tertiary)]">
                      No deliverables found for this filter tab.
                    </td>
                  </tr>
                ) : (
                  paginatedDeliverables.map((d) => (
                    <tr key={d.id} className="hover:bg-[var(--surface-2)] transition-colors">
                      <td className="py-3.5 px-4 space-y-1">
                        <div className="font-bold text-[var(--text-primary)]">{d.title}</div>
                        <div className="text-[10px] text-[var(--text-tertiary)]">
                          <span className="font-mono-data text-[var(--tangelo-500)]">{d.id}</span> • Proposal: {d.proposalTitle} • {d.owner.name}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono-data text-[var(--text-secondary)] capitalize">
                        <div className="flex items-center gap-1.5">
                          {getDeliverableIcon(d.type)}
                          <span>{d.type}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono-data uppercase font-bold ${
                            d.requirement === "mandatory"
                              ? "bg-[var(--tangelo-500)]/20 text-[var(--tangelo-500)] border border-[var(--tangelo-500)]/40"
                              : "bg-[var(--surface-3)] text-[var(--text-secondary)]"
                          }`}
                        >
                          {d.requirement}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono-data text-[var(--text-secondary)]">
                        {formatDate(d.dueDate)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={d.status} type="deliverable" size="sm" />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedDeliverableId(d.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold text-[10px] hover:opacity-90"
                        >
                          <Upload className="h-3 w-3" /> Upload
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PaginationControls
        currentPage={deliverablesData?.page || 1}
        totalPages={deliverablesData?.totalPages || 1}
        onPageChange={setPage}
        totalItems={deliverablesData?.total || 0}
        itemsPerPage={limit}
      />

      {/* Artifact Modal */}
      <Modal
        isOpen={Boolean(selectedDeliverableId)}
        onClose={() => {
          setSelectedDeliverableId(null);
          setUploadedFile(null);
          setSubmissionType("url");
          setArtifactUrl("");
          setArtifactNotes("");
        }}
        title="Submit Deliverable Artifact"
      >
        <div className="space-y-4">
          {/* Segmented Control to switch between Link and File */}
          <div className="flex p-0.5 bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg">
            <button
              type="button"
              onClick={() => setSubmissionType("url")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                submissionType === "url"
                  ? "bg-[var(--surface-1)] text-[var(--tangelo-500)] shadow-xs border border-[var(--border-subtle)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              External URL
            </button>
            <button
              type="button"
              onClick={() => setSubmissionType("file")}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                submissionType === "file"
                  ? "bg-[var(--surface-1)] text-[var(--tangelo-500)] shadow-xs border border-[var(--border-subtle)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Local File Upload
            </button>
          </div>

          {submissionType === "url" ? (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--text-primary)]">Artifact URL or File Link</label>
              <input
                type="text"
                value={artifactUrl}
                onChange={(e) => setArtifactUrl(e.target.value)}
                placeholder="https://github.com/birtucan/repo or https://slides.birtucan.com/deck.pdf"
                className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none font-mono-data"
              />
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[var(--text-primary)]">File Upload</label>
              
              {!uploadedFile ? (
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                    dragActive
                      ? "border-[var(--tangelo-500)] bg-[var(--tangelo-500)]/5"
                      : "border-[var(--border-strong)] bg-[var(--surface-2)] hover:border-[var(--tangelo-500)]/50"
                  }`}
                  onClick={() => document.getElementById("file-upload-input")?.click()}
                >
                  <input
                    id="file-upload-input"
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileChange(e.target.files[0]);
                      }
                    }}
                  />
                  <Upload className="h-6 w-6 text-[var(--text-tertiary)]" />
                  <div>
                    <p className="text-xs font-bold text-[var(--text-primary)]">
                      Drag and drop your file here, or <span className="text-[var(--tangelo-500)] underline">browse</span>
                    </p>
                    <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">
                      Supports PDF, ZIP, DOCX, images, etc. (Max 3MB)
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface-3)] border border-[var(--border-subtle)]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-lg text-[var(--tangelo-500)] shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="leading-tight min-w-0">
                      <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                        {uploadedFile.name}
                      </p>
                      <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">
                        {formatFileSize(uploadedFile.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadedFile(null)}
                    className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors"
                    title="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[var(--text-primary)]">Version Notes</label>
            <textarea
              value={artifactNotes}
              onChange={(e) => setArtifactNotes(e.target.value)}
              rows={2}
              placeholder="Submission notes for reviewer..."
              className="w-full rounded-lg bg-[var(--surface-2)] border border-[var(--border-strong)] p-2 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => {
                setSelectedDeliverableId(null);
                setUploadedFile(null);
                setSubmissionType("url");
                setArtifactUrl("");
                setArtifactNotes("");
              }}
              className="px-4 py-2 rounded-lg bg-[var(--surface-2)] text-xs font-semibold text-[var(--text-primary)]"
            >
              Cancel
            </button>
            <button
              onClick={handleArtifactSubmit}
              className="px-4 py-2 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] text-xs font-bold"
            >
              Submit Version Artifact
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
