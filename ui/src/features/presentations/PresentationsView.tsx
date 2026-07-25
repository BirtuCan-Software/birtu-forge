import { FC, useState } from "react";
import { Presentation as PresentationIcon, Calendar, Clock, MapPin, Video, Users, Plus, Play, CheckCircle } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { usePresentationsQuery } from "../../lib/hooks";
import { PaginationControls } from "../../components/PaginationControls";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { StatusBadge } from "../../components/Badge";
import { formatDate, formatDateTime } from "../../utils/format";

export const PresentationsView: FC = () => {
  const { presentations, currentUser, navigate, setPresentationLive, endPresentation } = useAppStore();

  const [activeTab, setActiveTab] = useState<string>("upcoming");
  const [page, setPage] = useState(1);
  const limit = 4;

  const { data: presentationData, isLoading } = usePresentationsQuery({
    page,
    limit,
    activeTab,
  });

  const paginatedPresentations = presentationData?.data || [];

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Technical Presentation Showcases
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Live engineering presentations, peer discussions, and post-session knowledge evaluation.
          </p>
        </div>

        <button
          onClick={() => navigate("/presentations/new")}
          className="flex items-center gap-2 rounded-lg bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] px-4 py-2 text-xs font-semibold text-[var(--text-on-tangelo)] shadow-lg shadow-[var(--tangelo-500)]/20 transition-colors"
        >
          <Plus className="h-4 w-4" /> Schedule Presentation
        </button>
      </div>

      {/* Tabs Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-xl w-full text-xs font-medium shadow-xs">
        {[
          { id: "upcoming", label: "Upcoming Showcases" },
          { id: "live", label: "LIVE Now" },
          { id: "completed", label: "Completed Recordings" },
          { id: "mine", label: "My Presentations" },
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

      {/* Presentations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          <div className="col-span-full">
            <LoadingSkeleton type="grid" count={2} />
          </div>
        ) : paginatedPresentations.length === 0 ? (
          <div className="col-span-full p-12 text-center text-xs text-[var(--text-tertiary)] rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
            No presentations found in this view.
          </div>
        ) : (
          paginatedPresentations.map((pres) => (
            <div
              key={pres.id}
              onClick={() => navigate(`/presentations/${pres.id}`)}
              className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--tangelo-700)] transition-all cursor-pointer space-y-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-data text-xs font-bold text-[var(--tangelo-500)]">{pres.id}</span>
                    <StatusBadge status={pres.status} type="presentation" size="sm" />
                  </div>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">{pres.title}</h3>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] text-xs space-y-1.5 font-mono-data">
                <div className="flex items-center gap-2 text-[var(--text-primary)]">
                  <Calendar className="h-3.5 w-3.5 text-[var(--tangelo-500)]" />
                  <span>{formatDateTime(pres.startsAt)}</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                  <Video className="h-3.5 w-3.5 text-[var(--status-progress)]" />
                  <span>{pres.location || "Google Meet Video Link"}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <img
                    src={pres.presenter?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                    alt={pres.presenter?.name || "Presenter"}
                    className="h-6 w-6 rounded-full border border-[var(--border-strong)] object-cover"
                  />
                  <span>{pres.presenter?.name || "Presenter"}</span>
                </div>

                <div className="flex items-center gap-2">
                  {pres.status === "scheduled" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPresentationLive(pres.id);
                      }}
                      className="px-3 py-1 rounded-lg bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold text-xs flex items-center gap-1"
                    >
                      <Play className="h-3.5 w-3.5" /> Start Live
                    </button>
                  )}

                  {pres.status === "live" && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        endPresentation(pres.id);
                      }}
                      className="px-3 py-1 rounded-lg bg-[var(--status-success)] text-[#14100C] font-bold text-xs"
                    >
                      End Presentation
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <PaginationControls
        currentPage={presentationData?.page || 1}
        totalPages={presentationData?.totalPages || 1}
        onPageChange={setPage}
        totalItems={presentationData?.total || 0}
        itemsPerPage={limit}
      />
    </div>
  );
};
