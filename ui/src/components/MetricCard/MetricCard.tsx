import { FC, ReactNode } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: {
    value: number; // e.g. +4.2 or -1.5
    label: string;
  };
  icon?: ReactNode;
  onClick?: () => void;
  className?: string;
  isMono?: boolean;
  highlight?: boolean;
}

export const MetricCard: FC<MetricCardProps> = ({
  label,
  value,
  unit,
  trend,
  icon,
  onClick,
  className = "",
  isMono = true,
  highlight = false,
}) => {
  const isPositive = trend && trend.value >= 0;

  return (
    <div
      onClick={onClick}
      className={`rounded-xl border bg-[var(--surface-1)] p-3 sm:p-3.5 transition-all duration-150 ${
        onClick
          ? "cursor-pointer hover:bg-[var(--surface-2)] hover:border-[var(--tangelo-700)]"
          : "border-[var(--border-subtle)]"
      } ${highlight ? "border-[var(--tangelo-500)]/40 bg-[var(--surface-2)]" : ""} ${className}`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] truncate">
          {label}
        </span>
        {icon && <div className="text-[var(--text-tertiary)] shrink-0">{icon}</div>}
      </div>

      <div className="mt-1.5 flex items-baseline gap-1">
        <span
          className={`text-xl font-bold text-[var(--text-primary)] ${
            isMono ? "font-mono-data" : ""
          }`}
        >
          {value}
        </span>
        {unit && <span className="text-[11px] text-[var(--text-secondary)] truncate">{unit}</span>}
      </div>

      {trend && (
        <div className="mt-1 flex items-center gap-1 text-[10px] sm:text-[11px]">
          <span
            className={`flex items-center font-mono-data ${
              isPositive ? "text-[var(--status-success)]" : "text-[var(--status-danger)]"
            }`}
          >
            {isPositive ? <TrendingUp className="mr-0.5 h-3 w-3" /> : <TrendingDown className="mr-0.5 h-3 w-3" />}
            {isPositive ? "+" : ""}
            {trend.value}
          </span>
          <span className="text-[var(--text-tertiary)] truncate">{trend.label}</span>
        </div>
      )}
    </div>
  );
};
