import { FC } from "react";
import { LayoutGrid, List } from "lucide-react";

export type ViewMode = "grid" | "table";

interface ViewModeToggleProps {
  viewMode: ViewMode;
  onChange: (mode: ViewMode) => void;
  className?: string;
}

export const ViewModeToggle: FC<ViewModeToggleProps> = ({
  viewMode,
  onChange,
  className = "",
}) => {
  return (
    <div
      className={`inline-flex items-center p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange("grid")}
        className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
          viewMode === "grid"
            ? "bg-[var(--surface-1)] text-[var(--tangelo-500)] shadow-xs font-bold border border-[var(--border-subtle)]"
            : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
        }`}
        title="Grid View"
      >
        <LayoutGrid className="h-4 w-4" />
        <span className="hidden sm:inline">Grid</span>
      </button>
      <button
        type="button"
        onClick={() => onChange("table")}
        className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
          viewMode === "table"
            ? "bg-[var(--surface-1)] text-[var(--tangelo-500)] shadow-xs font-bold border border-[var(--border-subtle)]"
            : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
        }`}
        title="Table View"
      >
        <List className="h-4 w-4" />
        <span className="hidden sm:inline">Table</span>
      </button>
    </div>
  );
};

export function getDefaultViewMode(
  defaultForDesktop: ViewMode = "table"
): ViewMode {
  if (typeof window !== "undefined" && window.innerWidth < 768) {
    return "grid";
  }
  return defaultForDesktop;
}
