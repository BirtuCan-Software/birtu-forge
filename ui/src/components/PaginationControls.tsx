import { FC } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  itemsPerPage: number;
}

export const PaginationControls: FC<PaginationControlsProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate page numbers to show
  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] font-mono-data">
      <div>
        Showing <span className="font-bold text-[var(--text-primary)]">{startItem}</span> to{" "}
        <span className="font-bold text-[var(--text-primary)]">{endItem}</span> of{" "}
        <span className="font-bold text-[var(--text-primary)]">{totalItems}</span> items
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--tangelo-500)] disabled:opacity-40 disabled:hover:border-[var(--border-subtle)] transition-colors"
          title="Previous Page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`px-3 py-1.5 rounded-lg border text-center min-w-[32px] transition-colors ${
              p === currentPage
                ? "bg-[var(--tangelo-500)] border-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold shadow-xs"
                : "border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--tangelo-500)] text-[var(--text-primary)]"
            }`}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--tangelo-500)] disabled:opacity-40 disabled:hover:border-[var(--border-subtle)] transition-colors"
          title="Next Page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
