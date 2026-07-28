import { ComponentProps, FC, ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { StatusBadge } from "../Badge";

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
}

interface EntityHeaderProps {
  breadcrumbs?: BreadcrumbItem[];
  title: string;
  id?: string;
  type?: string;
  status?: ComponentProps<typeof StatusBadge>["status"];
  statusBadge?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  metadata?: Array<{ label: string; value: string | ReactNode }>;
  primaryAction?: ReactNode;
  secondaryActions?: ReactNode;
  className?: string;
}

export const EntityHeader: FC<EntityHeaderProps> = ({
  breadcrumbs = [],
  title,
  id,
  type,
  status,
  statusBadge,
  subtitle,
  actions,
  metadata,
  primaryAction,
  secondaryActions,
  className = "",
}) => {
  return (
    <div className={`space-y-4 border-b border-[var(--border-subtle)] pb-6 ${className}`}>
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]" aria-label="Breadcrumb">
          {breadcrumbs.map((item, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="h-3.5 w-3.5" />}
              {item.onClick ? (
                <button
                  onClick={item.onClick}
                  className="hover:text-[var(--text-primary)] transition-colors"
                >
                  {item.label}
                </button>
              ) : (
                <span className="text-[var(--text-secondary)]">{item.label}</span>
              )}
            </div>
          ))}
        </nav>
      )}

      {/* Main Title Row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">{title}</h1>
            {id && (
              <span className="rounded bg-[var(--surface-2)] px-2 py-0.5 text-xs font-mono-data text-[var(--text-secondary)] border border-[var(--border-subtle)]">
                {id}
              </span>
            )}
            {statusBadge}
            {status && !statusBadge && <StatusBadge status={status} type={(type as any) || "proposal"} />}
          </div>
          {subtitle && (
            <div className="text-xs text-[var(--text-secondary)]">{subtitle}</div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {secondaryActions}
          {primaryAction}
          {actions}
        </div>
      </div>

      {/* Metadata Row */}
      {metadata && metadata.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-[var(--text-secondary)]">
          {metadata.map((meta, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className="text-[var(--text-tertiary)] uppercase tracking-wider">{meta.label}:</span>
              <span className="font-medium text-[var(--text-primary)]">{meta.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
