import { FC, useState } from "react";
import { Plus, Search, Filter, Bookmark, Edit3, Send, CheckCircle, ShieldAlert, Archive, Trash2, AlertTriangle, Calendar, User } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { ProposalStatus, TechnicalCategory, Difficulty, Proposal } from "../../types";
import { useProposalsQuery, useUsersQuery } from "../../lib/hooks";
import { PaginationControls } from "../../components/PaginationControls";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { TECHNICAL_CATEGORIES } from "../../constants";
import { StatusBadge } from "../../components/Badge";
import { EditedBadge } from "./components/EditedBadge";
import { Modal } from "../../components/Modal";
import { formatDate } from "../../utils/format";
import { ViewModeToggle, getDefaultViewMode, ViewMode } from "../../components/ViewModeToggle";

export const ProposalList: FC = () => {
  const {
    proposals,
    navigate,
    activeRole,
    submitProposal,
    requestDeleteProposal,
    approveDeleteProposal,
    rejectDeleteProposal,
    addToast,
    toggleBookmark,
    isBookmarked,
    shouldPulseNewProposalButton,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [selectedResearcher, setSelectedResearcher] = useState<string>("all");
  const [viewMode, setViewMode] = useState<ViewMode>(() => getDefaultViewMode("grid"));
  const [page, setPage] = useState(1);
  const limit = 6;

  const { data: usersData } = useUsersQuery({ limit: 100 });
  const allUsers = usersData?.data || [];

  // Deduplicate researchers list from user data and current proposals
  const researchersMap = new Map<string, { id: string; name: string }>();
  allUsers.forEach((u) => researchersMap.set(u.id, { id: u.id, name: u.name }));
  proposals.forEach((p) => {
    if (p.owner) {
      researchersMap.set(p.owner.id, { id: p.owner.id, name: p.owner.name });
    }
  });
  const sortedResearchers = Array.from(researchersMap.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  // Modals state
  const [submitModalProp, setSubmitModalProp] = useState<Proposal | null>(null);
  const [deleteReqModalProp, setDeleteReqModalProp] = useState<Proposal | null>(null);
  const [deleteReqReason, setDeleteReqReason] = useState("");
  const [adminReviewModalProp, setAdminReviewModalProp] = useState<Proposal | null>(null);
  const [adminReviewNotes, setAdminReviewNotes] = useState("");

  const tabs: Array<{ id: string; label: string }> = [
    { id: "all", label: "All" },
    { id: "draft", label: "Draft" },
    { id: "pending_review", label: "Pending Review" },
    { id: "changes_requested", label: "Changes Requested" },
    { id: "approved", label: "Approved" },
    { id: "in_progress", label: "In Progress" },
    { id: "presentation_scheduled", label: "Scheduled" },
    { id: "completed", label: "Completed" },
    { id: "rejected", label: "Rejected" },
    { id: "overdue", label: "Overdue" },
  ];

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setPage(1);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setPage(1);
  };

  const handleDifficultyChange = (diff: string) => {
    setSelectedDifficulty(diff);
    setPage(1);
  };

  const handleResearcherChange = (resId: string) => {
    setSelectedResearcher(resId);
    setPage(1);
  };

  const { data: proposalData, isLoading } = useProposalsQuery({
    page,
    limit,
    category: selectedCategory,
    status: activeTab,
    difficulty: selectedDifficulty,
    ownerId: selectedResearcher,
    searchQuery,
  });

  const paginatedProposals = proposalData?.data || [];


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Technical Research Proposals
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Create, review, and track peer-reviewed technical research proposals across categories.
          </p>
        </div>

        <button
          onClick={() => navigate("/proposals/new")}
          className={`flex items-center gap-2 rounded-lg bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] px-4 py-2 text-xs font-semibold text-[var(--text-on-tangelo)] shadow-lg shadow-[var(--tangelo-500)]/20 transition-all cursor-pointer ${
            shouldPulseNewProposalButton ? "pulse-glow-shadow scale-105" : ""
          }`}
        >
          <Plus className="h-4 w-4" /> New Proposal
        </button>
      </div>

      {/* Tabs Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-10 gap-1.5 p-1.5 bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-xl w-full text-xs font-medium shadow-xs">
        {tabs.map((tab) => {
          const count = proposals.filter((p) => tab.id === "all" || p.status === tab.id).length;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`px-2.5 py-2 rounded-lg transition-all flex items-center justify-between gap-1.5 min-w-0 ${
                isActive
                  ? "bg-[var(--surface-2)] text-[var(--tangelo-500)] font-bold shadow-xs border border-[var(--border-subtle)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]/50 border border-transparent"
              }`}
            >
              <span className="truncate text-left">{tab.label}</span>
              <span className={`rounded px-1.5 py-0.2 text-[10px] font-mono-data shrink-0 ${
                isActive
                  ? "bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] font-semibold"
                  : "bg-[var(--surface-3)] text-[var(--text-tertiary)]"
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--surface-1)] p-3 rounded-xl border border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[280px]">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-tertiary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by ID, title, owner, or tag..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[var(--text-primary)] outline-none"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none"
          >
            <option value="all">All Categories</option>
            {TECHNICAL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => handleDifficultyChange(e.target.value)}
            className="rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none"
          >
            <option value="all">All Difficulties</option>
            <option value="introductory">Introductory</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="expert">Expert</option>
          </select>

          <select
            value={selectedResearcher}
            onChange={(e) => handleResearcherChange(e.target.value)}
            className="rounded-lg bg-[var(--surface-2)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] outline-none"
          >
            <option value="all">All Researchers</option>
            {sortedResearchers.map((res) => (
              <option key={res.id} value={res.id}>
                {res.name}
              </option>
            ))}
          </select>
        </div>

        <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
      </div>

      {/* Proposal Display (Grid or Table) */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full">
              <LoadingSkeleton type="grid" count={6} />
            </div>
          ) : paginatedProposals.length === 0 ? (
            <div className="col-span-full py-12 text-center text-[var(--text-tertiary)] space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)]">
              <p className="text-sm font-medium">No proposals found matching the selected filters.</p>
              <p className="text-xs">Try clearing filters or search query.</p>
            </div>
          ) : (
            paginatedProposals.map((prop) => (
              <div
                key={prop.id}
                onClick={() => navigate(`/proposals/${prop.id}`)}
                className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--tangelo-500)] transition-all cursor-pointer flex flex-col justify-between space-y-4 shadow-xs group"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-data text-xs font-bold text-[var(--tangelo-500)]">{prop.id}</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <StatusBadge status={prop.status} type="proposal" size="sm" />
                      <EditedBadge updatedAt={prop.updatedAt} />
                      {prop.deletionRequest?.status === "pending" && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-500/15 text-red-400 border border-red-500/30 flex items-center gap-1" title={`Deletion requested by ${prop.deletionRequest.requestedBy.name}`}>
                          <AlertTriangle className="h-2.5 w-2.5" /> Del Pending
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Category */}
                  <div>
                    <h3 className="font-bold text-sm text-[var(--text-primary)] group-hover:text-[var(--tangelo-500)] transition-colors leading-snug">
                      {prop.title}
                    </h3>
                    <div className="text-xs font-medium text-[var(--text-secondary)] mt-1">
                      {prop.category}
                      {prop.difficulty && (
                        <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-mono-data bg-[var(--surface-3)] text-[var(--text-tertiary)] capitalize">
                          {prop.difficulty}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Tags */}
                  {(prop.tags || []).length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {(prop.tags || []).slice(0, 4).map((t) => (
                        <span key={t} className="rounded bg-[var(--surface-3)] px-1.5 py-0.5 text-[10px] font-mono-data text-[var(--text-secondary)]">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Researcher & Target Date */}
                  <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-[var(--text-primary)] font-medium">
                        <User className="h-3.5 w-3.5 text-[var(--text-tertiary)]" />
                        <span className="truncate">{prop.owner?.name || "Unknown"}</span>
                      </div>
                      <span className="text-[10px] text-[var(--text-tertiary)] truncate">{prop.owner?.title}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[var(--text-secondary)] font-mono-data text-[11px] pt-1 border-t border-[var(--border-subtle)]/50">
                      <Calendar className="h-3.5 w-3.5 text-[var(--tangelo-500)]" />
                      <span>Target: {formatDate(prop.targetCompletionDate)}</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <span className="text-[10px] font-mono-data text-[var(--text-tertiary)]">Click to open</span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/proposals/${prop.id}/edit`);
                      }}
                      className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--tangelo-500)] transition-colors cursor-pointer"
                      title="Edit Proposal"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(prop.id);
                      }}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isBookmarked(prop.id)
                          ? "text-[var(--tangelo-500)] bg-[var(--tangelo-500)]/10"
                          : "text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)]"
                      }`}
                      title={isBookmarked(prop.id) ? "Remove Bookmark" : "Bookmark Proposal"}
                    >
                      <Bookmark className={`h-4 w-4 ${isBookmarked(prop.id) ? "fill-current" : ""}`} />
                    </button>

                    {activeRole === "admin" && prop.status === "pending_review" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/proposals/${prop.id}/review`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold text-[10px]"
                      >
                        Review
                      </button>
                    )}

                    {prop.status === "draft" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSubmitModalProp(prop);
                        }}
                        className="p-1.5 rounded-lg text-[var(--status-progress)] hover:bg-[var(--surface-3)]"
                        title="Submit Proposal for Review"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    )}

                    {prop.deletionRequest?.status === "pending" ? (
                      activeRole === "admin" ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setAdminReviewNotes("");
                            setAdminReviewModalProp(prop);
                          }}
                          className="px-2 py-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 text-[10px] font-bold inline-flex items-center gap-1 border border-red-500/30"
                          title="Review Deletion Request"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            addToast("info", `Deletion request pending admin review.`);
                          }}
                          className="p-1.5 rounded-lg text-red-400 opacity-60 cursor-not-allowed"
                          title="Delete Request Pending Admin Review"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteReqReason("");
                          setDeleteReqModalProp(prop);
                        }}
                        className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-red-400 hover:bg-[var(--surface-3)] transition-colors"
                        title="Request Proposal Deletion"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Proposal Table View */
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)] font-mono-data uppercase">
                  <th className="py-3 px-4">Proposal ID / Title</th>
                  <th className="py-3 px-4">Researcher</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Target Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-6 px-4">
                      <LoadingSkeleton type="row" count={5} />
                    </td>
                  </tr>
                ) : paginatedProposals.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[var(--text-tertiary)] space-y-2">
                      <p className="text-sm font-medium">No proposals found matching the selected filters.</p>
                      <p className="text-xs">Try clearing filters or search query.</p>
                    </td>
                  </tr>
                ) : (
                  paginatedProposals.map((prop) => (
                    <tr
                      key={prop.id}
                      onClick={() => navigate(`/proposals/${prop.id}`)}
                      className="hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 space-y-1">
                        <div className="font-bold text-[var(--text-primary)]">{prop.title}</div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-data text-[10px] text-[var(--tangelo-500)]">{prop.id}</span>
                          {(prop.tags || []).slice(0, 3).map((t) => (
                            <span key={t} className="rounded bg-[var(--surface-3)] px-1.5 py-0.2 text-[10px] font-mono-data text-[var(--text-secondary)]">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[var(--text-primary)]">{prop.owner?.name || "Unknown"}</div>
                        <div className="text-[10px] text-[var(--text-tertiary)]">{prop.owner?.title}</div>
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)] font-medium">{prop.category}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <StatusBadge status={prop.status} type="proposal" size="sm" />
                          {prop.deletionRequest?.status === "pending" && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-500/15 text-red-400 border border-red-500/30 flex items-center gap-1" title={`Deletion requested by ${prop.deletionRequest.requestedBy.name}`}>
                              <AlertTriangle className="h-2.5 w-2.5" /> Del Pending
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono-data text-[var(--text-secondary)]">
                        {formatDate(prop.targetCompletionDate)}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBookmark(prop.id);
                          }}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            isBookmarked(prop.id)
                              ? "text-[var(--tangelo-500)] bg-[var(--tangelo-500)]/10"
                              : "text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)]"
                          }`}
                          title={isBookmarked(prop.id) ? "Remove Bookmark" : "Bookmark Proposal"}
                        >
                          <Bookmark className={`h-4 w-4 ${isBookmarked(prop.id) ? "fill-current" : ""}`} />
                        </button>

                        {/* Role Actions */}
                        {activeRole === "admin" && prop.status === "pending_review" && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/proposals/${prop.id}/review`);
                            }}
                            className="px-2 py-1 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold text-[10px]"
                          >
                            Review
                          </button>
                        )}

                        {/* Submit Button with Confirmation Dialog */}
                        {prop.status === "draft" && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSubmitModalProp(prop);
                            }}
                            className="p-1.5 rounded-lg text-[var(--status-progress)] hover:bg-[var(--surface-3)]"
                            title="Submit Proposal for Review"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                        )}

                        {/* Delete Proposal Request / Admin Approval Action */}
                        {prop.deletionRequest?.status === "pending" ? (
                          activeRole === "admin" ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setAdminReviewNotes("");
                                setAdminReviewModalProp(prop);
                              }}
                              className="px-2 py-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 text-[10px] font-bold inline-flex items-center gap-1 border border-red-500/30"
                              title="Review Deletion Request"
                            >
                              <Trash2 className="h-3 w-3" />
                              Review Delete
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                addToast("info", `Deletion request pending admin review (Submitted by ${prop.deletionRequest?.requestedBy.name}).`);
                              }}
                              className="p-1.5 rounded-lg text-red-400 opacity-60 cursor-not-allowed"
                              title="Delete Request Pending Admin Review"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteReqReason("");
                              setDeleteReqModalProp(prop);
                            }}
                            className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-red-400 hover:bg-[var(--surface-3)] transition-colors"
                            title="Request Proposal Deletion"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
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
        currentPage={proposalData?.page || 1}
        totalPages={proposalData?.totalPages || 1}
        onPageChange={setPage}
        totalItems={proposalData?.total || 0}
        itemsPerPage={limit}
      />

      {/* Confirmation Modal: Proposal Submission */}
      {submitModalProp && (
        <Modal
          isOpen={!!submitModalProp}
          onClose={() => setSubmitModalProp(null)}
          title="Confirm Proposal Submission"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] space-y-1">
              <div className="font-bold text-[var(--text-primary)] text-sm">{submitModalProp.title}</div>
              <div className="flex items-center gap-2">
                <span className="font-mono-data text-[10px] text-[var(--tangelo-500)]">{submitModalProp.id}</span>
                <span className="text-[var(--text-tertiary)]">•</span>
                <span className="text-[var(--text-secondary)]">{submitModalProp.category}</span>
              </div>
            </div>

            <p className="text-[var(--text-secondary)] leading-relaxed">
              Are you sure you want to submit proposal <span className="font-semibold text-[var(--text-primary)]">{submitModalProp.id}</span> for technical peer review? Once submitted, the proposal status will update to <span className="font-semibold text-[var(--tangelo-500)]">Pending Review</span> and be queued for administrator evaluation.
            </p>

            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
              <button
                onClick={() => setSubmitModalProp(null)}
                className="px-4 py-2 rounded-lg bg-[var(--surface-3)] text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  submitProposal(submitModalProp.id).catch(() => {});
                  setSubmitModalProp(null);
                }}
                className="px-4 py-2 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold hover:bg-[var(--tangelo-600)] transition-colors flex items-center gap-1.5 shadow-md shadow-[var(--tangelo-500)]/20"
              >
                <Send className="h-3.5 w-3.5" /> Confirm & Submit
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: Request Proposal Deletion */}
      {deleteReqModalProp && (
        <Modal
          isOpen={!!deleteReqModalProp}
          onClose={() => setDeleteReqModalProp(null)}
          title="Request Proposal Deletion"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 space-y-1">
              <div className="font-bold text-sm text-red-200">{deleteReqModalProp.title}</div>
              <div className="font-mono-data text-[10px] text-red-400">{deleteReqModalProp.id}</div>
            </div>

            <p className="text-[var(--text-secondary)] leading-relaxed">
              Deleting a proposal requires administrator approval. Once approved by an admin, the proposal and all associated assets (deliverables, presentations, quizzes, and peer feedback) will be <span className="font-bold text-red-400">permanently deleted</span>.
            </p>

            <div className="space-y-1.5">
              <label className="block font-medium text-[var(--text-primary)]">
                Reason / Justification for Deletion <span className="text-red-400">*</span>
              </label>
              <textarea
                rows={3}
                value={deleteReqReason}
                onChange={(e) => setDeleteReqReason(e.target.value)}
                placeholder="e.g., Scope duplicated, research cancelled, merged into PROP-2026-0012..."
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-lg p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-subtle)]">
              <button
                onClick={() => setDeleteReqModalProp(null)}
                className="px-4 py-2 rounded-lg bg-[var(--surface-3)] text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!deleteReqReason.trim()) {
                    addToast("error", "Reason for deletion request is required.");
                    return;
                  }
                  requestDeleteProposal(deleteReqModalProp.id, deleteReqReason.trim());
                  setDeleteReqModalProp(null);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-red-600/20"
              >
                <Trash2 className="h-3.5 w-3.5" /> Submit Delete Request
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: Admin Review Proposal Deletion Request */}
      {adminReviewModalProp && adminReviewModalProp.deletionRequest && (
        <Modal
          isOpen={!!adminReviewModalProp}
          onClose={() => setAdminReviewModalProp(null)}
          title="Admin Review: Proposal Deletion Request"
        >
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] space-y-1">
              <div className="font-bold text-[var(--text-primary)] text-sm">{adminReviewModalProp.title}</div>
              <div className="font-mono-data text-[10px] text-[var(--tangelo-500)]">{adminReviewModalProp.id}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 space-y-1.5">
              <div className="font-bold text-amber-300">
                Requested by {adminReviewModalProp.deletionRequest.requestedBy.name} ({adminReviewModalProp.deletionRequest.requestedBy.title})
              </div>
              <div className="text-[10px] text-amber-400 font-mono-data">
                Submitted: {formatDate(adminReviewModalProp.deletionRequest.requestedAt)}
              </div>
              <div className="text-xs text-amber-100 italic mt-1 font-sans bg-amber-950/30 p-2 rounded-lg border border-amber-500/20">
                &quot;{adminReviewModalProp.deletionRequest.reason}&quot;
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-[11px] leading-relaxed">
              ⚠️ <strong>Admin Notice:</strong> Approving this request will <span className="underline font-bold text-red-200">PERMANENTLY DELETE</span> proposal {adminReviewModalProp.id} and ALL associated deliverables, scheduled presentations, quizzes, and peer feedback records. This operation cannot be reversed.
            </div>

            <div className="space-y-1.5">
              <label className="block font-medium text-[var(--text-primary)]">
                Admin Review Notes (Optional)
              </label>
              <input
                type="text"
                value={adminReviewNotes}
                onChange={(e) => setAdminReviewNotes(e.target.value)}
                placeholder="e.g., Approved after confirming with research lead..."
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-lg p-2.5 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
              <button
                onClick={() => {
                  rejectDeleteProposal(adminReviewModalProp.id, adminReviewNotes.trim());
                  setAdminReviewModalProp(null);
                }}
                className="px-3 py-2 rounded-lg bg-[var(--surface-3)] text-red-400 hover:bg-red-500/20 font-semibold transition-colors"
              >
                Reject Delete Request
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => setAdminReviewModalProp(null)}
                  className="px-3 py-2 rounded-lg bg-[var(--surface-3)] text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    approveDeleteProposal(adminReviewModalProp.id, adminReviewNotes.trim());
                    setAdminReviewModalProp(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition-colors flex items-center gap-1.5 shadow-md shadow-red-600/20"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Approve Permanent Deletion
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
