import { FC, useState } from "react";
import { Activity, Search, ShieldAlert, Filter } from "lucide-react";
import { useAuditLogsQuery } from "../../lib/hooks";
import { PaginationControls } from "../../components/PaginationControls";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { formatDateTime } from "../../utils/format";
import { ViewModeToggle, getDefaultViewMode, ViewMode } from "../../components/ViewModeToggle";

export const SystemAuditLogs: FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>(() => getDefaultViewMode("grid"));
  const limit = 10;

  const { data: logData, isLoading } = useAuditLogsQuery({
    page,
    limit,
    searchQuery,
  });

  const paginatedLogs = logData?.data || [];

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Immutable System Audit Logs
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Cryptographically recorded security and operational event trail for compliance auditing.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[var(--surface-1)] p-4 rounded-2xl border border-[var(--border-subtle)]">
        <div className="flex items-center gap-3 flex-1 bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl px-3 py-2">
          <Search className="h-4 w-4 text-[var(--text-tertiary)] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Filter audit logs by event type, actor name, or entity ID..."
            className="w-full bg-transparent text-xs text-[var(--text-primary)] outline-none"
          />
        </div>

        <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full">
              <LoadingSkeleton type="grid" count={6} />
            </div>
          ) : paginatedLogs.length === 0 ? (
            <div className="col-span-full p-8 text-center text-xs text-[var(--text-tertiary)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)]">
              No audit logs found.
            </div>
          ) : (
            paginatedLogs.map((log) => (
              <div
                key={log.id}
                className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--tangelo-500)] transition-all space-y-3 font-mono-data text-xs shadow-xs"
              >
                <div className="flex items-center justify-between text-[10px] text-[var(--text-tertiary)]">
                  <span>{formatDateTime(log.timestamp)}</span>
                  <span className="px-2 py-0.5 rounded bg-[var(--surface-2)] text-[var(--text-secondary)] font-bold uppercase">
                    ID: {log.id.slice(0, 8)}
                  </span>
                </div>

                <div>
                  <div className="text-[10px] text-[var(--text-tertiary)] uppercase font-sans font-bold">Event Action</div>
                  <div className="font-bold text-[var(--tangelo-500)] text-sm">{log.action}</div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border-subtle)] text-[11px]">
                  <div>
                    <div className="text-[9px] text-[var(--text-tertiary)] font-sans uppercase">Actor</div>
                    <div className="text-[var(--text-primary)] font-sans font-medium truncate">{log.actor?.name || "System"}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[var(--text-tertiary)] font-sans uppercase">Entity ID</div>
                    <div className="text-[var(--text-secondary)] truncate">{log.entityId}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--surface-2)] border-b border-[var(--border-subtle)] font-mono-data text-[var(--text-tertiary)] uppercase">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Event Type</th>
                <th className="p-4">Actor</th>
                <th className="p-4">Entity ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] font-mono-data">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="p-4">
                    <LoadingSkeleton type="row" count={5} />
                  </td>
                </tr>
              ) : paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-[var(--text-tertiary)]">
                    No audit logs found.
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--surface-2)]/50">
                    <td className="p-4 text-[var(--text-tertiary)]">{formatDateTime(log.timestamp)}</td>
                    <td className="p-4 font-bold text-[var(--tangelo-500)]">{log.action}</td>
                    <td className="p-4 text-[var(--text-primary)]">{log.actor?.name}</td>
                    <td className="p-4 text-[var(--text-secondary)]">{log.entityId}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <PaginationControls
        currentPage={logData?.page || 1}
        totalPages={logData?.totalPages || 1}
        onPageChange={setPage}
        totalItems={logData?.total || 0}
        itemsPerPage={limit}
      />
    </div>
  );
};
