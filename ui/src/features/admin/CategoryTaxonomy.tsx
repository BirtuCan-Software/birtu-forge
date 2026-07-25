import { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { categoryService } from "../../services/api";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";

export const CategoryTaxonomy: FC = () => {
  const { data: taxonomy, isLoading } = useQuery({
    queryKey: ["categoryTaxonomy"],
    queryFn: () => categoryService.getCategoryTaxonomy(),
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Technical Category Taxonomy
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Allowed technical categories and review criteria enforced across all research proposals.
        </p>
      </div>

      {isLoading ? (
        <LoadingSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {taxonomy?.map((item) => (
            <div key={item.category} className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono-data text-xs font-bold text-[var(--tangelo-500)]">[{item.code}] {item.category}</span>
                <span className="px-2 py-0.5 rounded bg-[var(--status-success)]/20 text-[var(--status-success)] text-[10px] font-mono-data font-bold">Active Taxonomy</span>
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{item.category} Domain</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {item.description}
              </p>
              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-tertiary)]">
                <span>Policy: {item.enforcementPolicy}</span>
                <span className="font-mono-data text-[var(--tangelo-500)]">{item.activeProposalsCount} active topics</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
