import { FC, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  AlertOctagon,
  Award,
  Layers,
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { MetricCard } from "../../components/MetricCard";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { StatusBadge } from "../../components/Badge";
import { formatDate } from "../../utils/format";
import { ViewModeToggle, getDefaultViewMode, ViewMode } from "../../components/ViewModeToggle";
import { competencyService } from "../../services/api";

export const OrganizationDashboard: FC = () => {
  const { proposals, presentations, isRouteDataLoading, navigate } = useAppStore();
  const [viewMode, setViewMode] = useState<ViewMode>(() => getDefaultViewMode("grid"));

  const { data: metrics, isLoading: isMetricsLoading } = useQuery({
    queryKey: ["orgMetrics"],
    queryFn: () => competencyService.getOrgMetrics(),
  });

  const isLoading = isRouteDataLoading || isMetricsLoading;
  const overdueProposals = proposals.filter((p) => p.status === "overdue");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Organization Engineering Overview
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Executive competency coverage, active research throughput, and deadline compliance.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      {isLoading ? (
        <LoadingSkeleton type="metric" count={4} />
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl">
        <MetricCard
          label="Active Research Topics"
          value={metrics?.activeResearchTopicsCount ?? proposals.length}
          unit="active"
          icon={<Layers className="h-4 w-4 text-[var(--tangelo-500)]" />}
        />
        <MetricCard
          label="Upcoming Showcase Slots"
          value={metrics?.upcomingShowcaseSlotsCount ?? presentations.filter((p) => p.status === "scheduled").length}
          unit="sessions"
          icon={<Users className="h-4 w-4 text-[var(--status-progress)]" />}
        />
        <MetricCard
          label="Overdue Research"
          value={metrics?.overdueResearchCount ?? overdueProposals.length}
          unit="flagged"
          icon={<AlertOctagon className="h-4 w-4 text-[var(--status-danger)]" />}
        />
        <MetricCard
          label="Skill Coverage Index"
          value={metrics?.skillCoverageIndex ?? 0}
          unit="/ 100"
          trend={metrics?.skillCoverageTargetTrend ? { value: metrics.skillCoverageTargetTrend, label: "org target met" } : undefined}
          icon={<Award className="h-4 w-4 text-[var(--status-success)]" />}
          highlight
        />
      </div>
      )}

      {/* Aggregate Skill Coverage Heatmap */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Aggregate Technical Skill Heatmap
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">Competency level density across categories</p>
          </div>
          <span className="text-xs font-mono-data text-[var(--text-tertiary)]">Updated {metrics?.lastUpdated || "never"}</span>
        </div>

        {isLoading ? (
          <LoadingSkeleton type="grid" count={4} />
        ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(metrics?.heatmap || []).map((item) => (
            <div
              key={item.category}
              className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] space-y-2"
            >
              <div className="text-xs font-medium text-[var(--text-secondary)] truncate">{item.category}</div>
              <div className="flex items-baseline justify-between font-mono-data">
                <span className="text-lg font-bold text-[var(--text-primary)]">{item.score.toFixed(1)}</span>
                <span className="text-[10px] text-[var(--status-success)]">+{item.trend.toFixed(1)}</span>
              </div>
              <div className="w-full bg-[var(--surface-3)] h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[var(--tangelo-500)] h-full rounded-full"
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* Active Research & Overdue Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Organization Active Proposals</h2>
            <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
          </div>

          {isLoading ? (
            <LoadingSkeleton type={viewMode === "grid" ? "grid" : "row"} count={6} />
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {proposals.map((p) => (
                <div
                  key={p.id}
                  onClick={() => navigate(`/proposals/${p.id}`)}
                  className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] hover:border-[var(--tangelo-500)] transition-all cursor-pointer space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono-data text-[10px] font-bold text-[var(--tangelo-500)]">{p.id}</span>
                    <StatusBadge status={p.status} type="proposal" size="sm" />
                  </div>

                  <div>
                    <h3 className="font-bold text-xs text-[var(--text-primary)] line-clamp-2">{p.title}</h3>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{p.category}</p>
                  </div>

                  <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[10px] text-[var(--text-tertiary)]">
                    <span>Owner: {p.owner.name}</span>
                    <span>Reviewer: {p.reviewer?.name || "Unassigned"}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--text-secondary)] font-mono-data uppercase">
                    <th className="py-2.5 px-3">Proposal / Owner</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Reviewer</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {proposals.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => navigate(`/proposals/${p.id}`)}
                      className="hover:bg-[var(--surface-2)] cursor-pointer"
                    >
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[var(--text-primary)]">{p.title}</div>
                        <div className="text-[10px] text-[var(--text-tertiary)]">{p.id} • {p.owner.name}</div>
                      </td>
                      <td className="py-3 px-3 text-[var(--text-secondary)]">{p.category}</td>
                      <td className="py-3 px-3 text-[var(--text-secondary)]">{p.reviewer?.name || "Unassigned"}</td>
                      <td className="py-3 px-3">
                        <StatusBadge status={p.status} type="proposal" size="sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Overdue Panel */}
        <div className="rounded-2xl border border-[var(--status-danger)]/30 bg-[var(--surface-1)] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--status-danger)]">Overdue Research Escalations</h2>
          <p className="text-xs text-[var(--text-secondary)]">Proposals requiring administrative extension resets</p>

          <div className="space-y-3">
            {isLoading ? (
              <LoadingSkeleton type="row" count={3} />
            ) : overdueProposals.length === 0 ? (
              <div className="p-4 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--text-secondary)]">
                No overdue research proposals currently flagged in org queue.
              </div>
            ) : (
              overdueProposals.map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-[var(--status-danger)]/10 border border-[var(--status-danger)]/40 text-xs space-y-1">
                  <div className="font-bold text-[var(--text-primary)]">{p.title}</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">Owner: {p.owner.name}</div>
                  <div className="text-[10px] font-mono-data text-[var(--status-danger)]">Deadline passed: {formatDate(p.targetCompletionDate)}</div>
                  <button
                    onClick={() => navigate(`/proposals/${p.id}`)}
                    className="mt-2 text-[11px] font-bold text-[var(--tangelo-500)] underline"
                  >
                    Open Detail & Reset Allowance
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
