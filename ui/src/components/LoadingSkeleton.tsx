import { FC } from "react";

interface SkeletonProps {
  count?: number;
  type?: "card" | "row" | "grid" | "metric";
}

export const LoadingSkeleton: FC<SkeletonProps> = ({ count = 3, type = "card" }) => {
  const items = Array.from({ length: count });

  if (type === "row") {
    return (
      <div className="space-y-3 w-full">
        {items.map((_, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] animate-pulse"
          >
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-[var(--surface-2)] rounded w-1/4" />
              <div className="h-3 bg-[var(--surface-2)] rounded w-1/2" />
            </div>
            <div className="h-6 bg-[var(--surface-2)] rounded w-16" />
          </div>
        ))}
      </div>
    );
  }

  if (type === "grid") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
        {items.map((_, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] space-y-4 animate-pulse"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 bg-[var(--surface-2)] rounded w-16" />
              <div className="h-4 bg-[var(--surface-2)] rounded-full w-4" />
            </div>
            <div className="space-y-2">
              <div className="h-4 bg-[var(--surface-2)] rounded w-3/4" />
              <div className="h-3 bg-[var(--surface-2)] rounded w-1/2" />
            </div>
            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <div className="h-3 bg-[var(--surface-2)] rounded w-20" />
              <div className="h-3 bg-[var(--surface-2)] rounded w-12" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === "metric") {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl w-full">
        {items.map((_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-3 sm:p-3.5 space-y-3 animate-pulse"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="h-3 bg-[var(--surface-2)] rounded w-24" />
              <div className="h-4 w-4 rounded bg-[var(--surface-2)]" />
            </div>
            <div className="flex items-baseline gap-2">
              <div className="h-6 bg-[var(--surface-2)] rounded w-12" />
              <div className="h-3 bg-[var(--surface-2)] rounded w-14" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default: Card list skeleton
  return (
    <div className="space-y-4 w-full">
      {items.map((_, idx) => (
        <div
          key={idx}
          className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] space-y-4 animate-pulse"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <div className="h-4 bg-[var(--surface-2)] rounded w-20" />
                <div className="h-3.5 bg-[var(--surface-2)] rounded-full w-12" />
              </div>
              <div className="h-5 bg-[var(--surface-2)] rounded w-2/3" />
              <div className="h-3.5 bg-[var(--surface-2)] rounded w-1/2" />
            </div>
            <div className="h-8 bg-[var(--surface-2)] rounded w-24" />
          </div>
          <div className="h-4 bg-[var(--surface-2)] rounded w-5/6" />
        </div>
      ))}
    </div>
  );
};
