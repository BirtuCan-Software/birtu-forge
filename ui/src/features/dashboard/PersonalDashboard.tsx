import { FC, useState } from "react";
import {
  FileText,
  CheckSquare,
  Presentation,
  Award,
  AlertTriangle,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { MetricCard } from "../../components/MetricCard";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { StatusBadge } from "../../components/Badge";
import { formatDate, formatPercent, formatScore, formatTime, ensure16Categories } from "../../utils/format";
import { ViewModeToggle, getDefaultViewMode, ViewMode } from "../../components/ViewModeToggle";

export const PersonalDashboard: FC = () => {
  const {
    currentUser,
    proposals,
    presentations,
    competencyRecords,
    isRouteDataLoading,
    navigate,
    setActiveRoute,
  } = useAppStore();

  const [viewMode, setViewMode] = useState<ViewMode>(() => getDefaultViewMode("grid"));

  const userProposals = proposals.filter((p) => p.owner?.id === currentUser?.id);
  const activeProposals = userProposals.filter((p) => p.status === "in_progress" || p.status === "pending_review");
  const overdueDeliverables = userProposals.flatMap((p) =>
    (p.deliverables || []).filter((d) => d.status === "overdue")
  );
  const upcomingPresentations = presentations.filter((p) => p.status === "scheduled");

  const rawCompetency = (currentUser?.id ? competencyRecords[currentUser.id] : null);
  const competencyCategories = ensure16Categories(rawCompetency?.categories);
  const competency = {
    overallScore: rawCompetency?.overallScore ?? 0,
    categories: competencyCategories,
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Personal Engineering Dashboard
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Welcome back, {currentUser.name}. Track your research proposals, presentation schedules, and competency metrics.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/proposals/new")}
            className="flex items-center gap-2 rounded-lg bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] px-4 py-2 text-xs font-semibold text-[var(--text-on-tangelo)] shadow-lg shadow-[var(--tangelo-500)]/20 transition-colors"
          >
            <Plus className="h-4 w-4" /> New Proposal
          </button>
        </div>
      </div>

      {/* KPI Row (4 Cards) */}
      {isRouteDataLoading ? (
        <LoadingSkeleton type="metric" count={4} />
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl">
        <MetricCard
          label="Active Proposals"
          value={activeProposals.length}
          unit="proposals"
          icon={<FileText className="h-4 w-4 text-[var(--tangelo-500)]" />}
          onClick={() => navigate("/proposals")}
        />
        <MetricCard
          label="Deliverables Due"
          value={userProposals.flatMap((p) => (p.deliverables || []).filter((d) => d.status !== "accepted")).length}
          unit="items"
          icon={<CheckSquare className="h-4 w-4 text-[var(--status-progress)]" />}
          onClick={() => navigate("/proposals")}
        />
        <MetricCard
          label="Upcoming Presentations"
          value={upcomingPresentations.length}
          unit="scheduled"
          icon={<Presentation className="h-4 w-4 text-[var(--tangelo-500)]" />}
          onClick={() => navigate("/proposals")}
        />
        <MetricCard
          label="Competency Score"
          value={formatScore(competency.overallScore)}
          unit="/ 100"
          icon={<Award className="h-4 w-4 text-[var(--status-success)]" />}
          onClick={() => navigate("/competency/me")}
          highlight
        />
      </div>
      )}

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Columns: Active Research & Schedule */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Research Table / Grid */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">My Active Research</h2>
                <p className="text-xs text-[var(--text-secondary)]">Current research proposals in progress</p>
              </div>
              <div className="flex items-center gap-3">
                <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
                <button
                  onClick={() => navigate("/proposals")}
                  className="text-xs font-semibold text-[var(--tangelo-500)] hover:underline flex items-center gap-1"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {isRouteDataLoading ? (
              <LoadingSkeleton type={viewMode === "grid" ? "grid" : "row"} count={4} />
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {userProposals.slice(0, 4).map((prop) => (
                  <div
                    key={prop.id}
                    onClick={() => navigate(`/proposals/${prop.id}`)}
                    className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] hover:border-[var(--tangelo-500)] transition-all cursor-pointer space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <span className="font-mono-data text-[10px] text-[var(--tangelo-500)] font-bold">{prop.id}</span>
                        <h3 className="font-bold text-xs text-[var(--text-primary)] line-clamp-2">{prop.title}</h3>
                        <p className="text-[11px] text-[var(--text-secondary)]">{prop.category}</p>
                      </div>
                      <StatusBadge status={prop.status} type="proposal" size="sm" />
                    </div>

                    <div className="space-y-1 pt-2 border-t border-[var(--border-subtle)]">
                      <div className="flex items-center justify-between text-[10px] font-mono-data text-[var(--text-tertiary)]">
                        <span>Progress</span>
                        <span>{formatPercent(prop.progressPercent)}</span>
                      </div>
                      <div className="w-full bg-[var(--surface-3)] h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-[var(--tangelo-500)] h-full rounded-full transition-all"
                          style={{ width: `${prop.progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)] font-mono-data uppercase">
                      <th className="py-2.5 px-3">Proposal ID / Title</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Progress</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {userProposals.slice(0, 4).map((prop) => (
                      <tr
                        key={prop.id}
                        onClick={() => navigate(`/proposals/${prop.id}`)}
                        className="hover:bg-[var(--surface-2)] cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-3">
                          <div className="font-semibold text-[var(--text-primary)]">{prop.title}</div>
                          <div className="text-[10px] font-mono-data text-[var(--text-tertiary)]">{prop.id}</div>
                        </td>
                        <td className="py-3 px-3 text-[var(--text-secondary)]">{prop.category}</td>
                        <td className="py-3 px-3">
                          <StatusBadge status={prop.status} type="proposal" size="sm" />
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 bg-[var(--surface-3)] h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-[var(--tangelo-500)] h-full rounded-full transition-all"
                                style={{ width: `${prop.progressPercent}%` }}
                              />
                            </div>
                            <span className="font-mono-data text-[10px] text-[var(--text-secondary)]">
                              {formatPercent(prop.progressPercent)}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/proposals/${prop.id}`);
                            }}
                            className="text-xs font-semibold text-[var(--tangelo-500)] hover:underline"
                          >
                            Open
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Upcoming Presentations */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Upcoming Presentation Schedule</h2>
              <button
                onClick={() => navigate("/proposals")}
                className="text-xs font-semibold text-[var(--tangelo-500)] hover:underline flex items-center gap-1"
              >
                Proposals View <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {isRouteDataLoading ? (
              <LoadingSkeleton type="row" count={3} />
            ) : (
            <div className="space-y-3">
              {presentations.map((pres) => (
                <div
                  key={pres.id}
                  onClick={() => navigate(`/proposals/${pres.proposalId}`)}
                  className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] hover:border-[var(--tangelo-700)] transition-all cursor-pointer flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-data text-xs text-[var(--tangelo-500)] font-bold">{pres.id}</span>
                      <StatusBadge status={pres.status} type="presentation" size="sm" />
                    </div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{pres.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Presenter: {pres.presenter?.name || "Presenter"} • {pres.location}
                    </p>
                  </div>

                  <div className="text-right font-mono-data text-xs space-y-1">
                    <div className="text-[var(--text-primary)] font-semibold">
                      {formatDate(pres.startsAt)}
                    </div>
                    <div className="text-[var(--text-tertiary)]">
                      {formatTime(pres.startsAt)} ({pres.durationMinutes} mins)
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Competency Overview, Deadline Risks, Quarterly Goals */}
        <div className="space-y-8">
          {/* Competency Overview Breakdown */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">Competency Breakdown</h2>
                <p className="text-[10px] font-mono-data text-[var(--text-tertiary)] uppercase font-bold">16 Domains Indexed</p>
              </div>
              <button
                onClick={() => navigate("/competency/me")}
                className="text-xs font-semibold text-[var(--tangelo-500)] hover:underline flex items-center gap-0.5"
              >
                16-Domain Matrix →
              </button>
            </div>

            {isRouteDataLoading ? (
              <LoadingSkeleton type="row" count={5} />
            ) : (
            <div className="space-y-3">
              {(competency?.categories || []).slice(0, 5).map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)] font-medium">{cat.category}</span>
                    <span className="font-mono-data font-bold text-[var(--text-primary)]">
                      {formatScore(cat.score)}
                    </span>
                  </div>
                  <div className="w-full bg-[var(--surface-3)] h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-[var(--tangelo-500)] h-full rounded-full"
                      style={{ width: `${cat.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>

          {/* Deadline Risk Panel */}
          <div className="rounded-2xl border border-[var(--status-warning)]/30 bg-[var(--surface-1)] p-6 space-y-4">
            <div className="flex items-center gap-2 text-[var(--status-warning)]">
              <AlertTriangle className="h-5 w-5" />
              <h2 className="text-base font-semibold text-[var(--text-primary)]">Deadline Risk Panel</h2>
            </div>

            {isRouteDataLoading ? (
              <LoadingSkeleton type="row" count={2} />
            ) : overdueDeliverables.length > 0 ? (
              <div className="space-y-2">
                {overdueDeliverables.map((d) => (
                  <div key={d.id} className="p-3 rounded-lg bg-[var(--status-danger)]/10 border border-[var(--status-danger)]/30 text-xs">
                    <div className="font-bold text-[var(--status-danger)]">{d.title}</div>
                    <div className="text-[var(--text-secondary)]">Overdue • Due: {formatDate(d.dueDate)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-[var(--surface-2)] text-xs text-[var(--text-secondary)] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--status-success)]" />
                <span>No overdue deliverables or active deadline risks detected.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
