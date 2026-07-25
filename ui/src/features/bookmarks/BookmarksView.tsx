import { FC, useState, useMemo } from "react";
import {
  Bookmark,
  Search,
  BookOpen,
  FileText,
  Code2,
  Presentation,
  CheckCircle2,
  Trash2,
  ArrowRight,
  Sparkles,
  Layers,
  Award,
  Filter,
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { TECHNICAL_CATEGORIES } from "../../constants";
import { formatDate } from "../../utils/format";

export const BookmarksView: FC = () => {
  const { bookmarkedIds, toggleBookmark, isBookmarked, proposals, isRouteDataLoading, navigate } = useAppStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedType, setSelectedType] = useState<"all" | "deliverables" | "proposals">("all");

  // Gather all bookmarkable items across proposals & deliverables
  const allBookmarkableItems = useMemo(() => {
    const items: Array<{
      id: string;
      itemType: "deliverable" | "proposal";
      title: string;
      category: string;
      difficulty: string;
      owner: { name: string; avatar?: string; email: string };
      date: string;
      proposalTitle: string;
      proposalId: string;
      typeLabel: string;
      tags: string[];
    }> = [];

    proposals.forEach((p) => {
      // Add proposal itself
      items.push({
        id: p.id,
        itemType: "proposal",
        title: p.title,
        category: p.category,
        difficulty: p.difficulty,
        owner: p.owner,
        date: p.createdAt || p.targetCompletionDate,
        proposalTitle: p.title,
        proposalId: p.id,
        typeLabel: "Research Proposal",
        tags: p.tags || [],
      });

      // Add deliverables
      (p.deliverables || []).forEach((d) => {
        let typeLabel = "Deliverable";
        if (d.type === "code_repository") typeLabel = "Code Repository";
        else if (d.type === "cheat_sheet") typeLabel = "Cheat Sheet";
        else if (d.type === "performance_benchmark") typeLabel = "Performance Benchmark";
        else if (d.type === "presentation_slides") typeLabel = "Presentation Slides";
        else if (d.type === "written_document") typeLabel = "Written Document";
        else if (d.type === "working_prototype") typeLabel = "Working Prototype";

        items.push({
          id: d.id,
          itemType: "deliverable",
          title: d.title,
          category: p.category,
          difficulty: p.difficulty,
          owner: p.owner,
          date: d.dueDate || p.targetCompletionDate,
          proposalTitle: p.title,
          proposalId: p.id,
          typeLabel,
          tags: p.tags || [],
        });
      });
    });

    return items;
  }, [proposals]);

  // Filter bookmarked items
  const bookmarkedItems = useMemo(() => {
    return allBookmarkableItems.filter((item) => bookmarkedIds.includes(item.id));
  }, [allBookmarkableItems, bookmarkedIds]);

  // Apply search and filtering
  const filteredItems = useMemo(() => {
    return bookmarkedItems.filter((item) => {
      if (selectedType === "deliverables" && item.itemType !== "deliverable") return false;
      if (selectedType === "proposals" && item.itemType !== "proposal") return false;
      if (selectedCategory !== "all" && item.category !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesPropTitle = item.proposalTitle.toLowerCase().includes(q);
        const matchesOwner = item.owner.name.toLowerCase().includes(q);
        const matchesCategory = item.category.toLowerCase().includes(q);
        const matchesTag = item.tags.some((t) => t.toLowerCase().includes(q));
        return matchesTitle || matchesPropTitle || matchesOwner || matchesCategory || matchesTag;
      }

      return true;
    });
  }, [bookmarkedItems, selectedType, selectedCategory, searchQuery]);

  const totalDeliverablesCount = bookmarkedItems.filter((i) => i.itemType === "deliverable").length;
  const totalProposalsCount = bookmarkedItems.filter((i) => i.itemType === "proposal").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] pb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] border border-[var(--tangelo-500)]/20">
              <Bookmark className="h-5 w-5 fill-current" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Saved Bookmarks
            </h1>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1.5 max-w-xl">
            Quick access to your saved research proposals, deliverables, code repositories, and engineering references.
          </p>
        </div>

        {bookmarkedItems.length > 0 && (
          <div className="flex items-center gap-2 font-mono-data text-xs text-[var(--text-tertiary)] bg-[var(--surface-1)] px-3 py-1.5 rounded-xl border border-[var(--border-subtle)]">
            <span className="font-bold text-[var(--tangelo-500)]">{bookmarkedItems.length}</span> items bookmarked
          </div>
        )}
      </div>

      {isRouteDataLoading ? (
        <>
          <LoadingSkeleton type="metric" count={3} />
          <LoadingSkeleton type="grid" count={6} />
        </>
      ) : bookmarkedItems.length === 0 ? (
        /* Empty State */
        <div className="py-16 px-6 text-center rounded-3xl bg-[var(--surface-1)] border border-[var(--border-subtle)] max-w-2xl mx-auto space-y-6">
          <div className="relative inline-block">
            <div className="w-20 h-20 rounded-3xl bg-[var(--surface-2)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--tangelo-500)] mx-auto shadow-xl">
              <Bookmark className="h-9 w-9" />
            </div>
            <div className="absolute -top-1 -right-1 p-1.5 rounded-full bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)]">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="text-lg font-bold text-[var(--text-primary)]">No Saved Bookmarks Yet</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Click the bookmark icon on any research proposal, deliverable artifact, or knowledge library item to save it here for instant reference.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigate("/library")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-[var(--text-on-tangelo)] font-bold text-xs shadow-lg shadow-[var(--tangelo-500)]/20 transition-all cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              Browse Knowledge Library
            </button>
            <button
              onClick={() => navigate("/proposals")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-[var(--border-strong)] text-[var(--text-primary)] font-bold text-xs transition-all cursor-pointer"
            >
              <FileText className="h-4 w-4 text-[var(--tangelo-500)]" />
              Explore Research Proposals
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[10px] font-mono-data text-[var(--text-tertiary)] uppercase tracking-wider block">
                Total Bookmarks
              </span>
              <div className="text-2xl font-extrabold text-[var(--text-primary)]">{bookmarkedItems.length}</div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[10px] font-mono-data text-[var(--text-tertiary)] uppercase tracking-wider block">
                Deliverables & Artifacts
              </span>
              <div className="text-2xl font-extrabold text-[var(--tangelo-500)]">{totalDeliverablesCount}</div>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[10px] font-mono-data text-[var(--text-tertiary)] uppercase tracking-wider block">
                Research Proposals
              </span>
              <div className="text-2xl font-extrabold text-[var(--text-primary)]">{totalProposalsCount}</div>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-3 bg-[var(--surface-1)] p-4 rounded-2xl border border-[var(--border-subtle)]">
            <div className="flex-1 min-w-[240px] relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-tertiary)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search saved bookmarks..."
                className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] outline-none"
              />
            </div>

            {/* Type Selector Tabs */}
            <div className="flex items-center gap-1 p-1 bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)]">
              <button
                onClick={() => setSelectedType("all")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedType === "all"
                    ? "bg-[var(--surface-1)] text-[var(--text-primary)] shadow-sm"
                    : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                }`}
              >
                All ({bookmarkedItems.length})
              </button>
              <button
                onClick={() => setSelectedType("deliverables")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedType === "deliverables"
                    ? "bg-[var(--surface-1)] text-[var(--tangelo-500)] shadow-sm"
                    : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Deliverables ({totalDeliverablesCount})
              </button>
              <button
                onClick={() => setSelectedType("proposals")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedType === "proposals"
                    ? "bg-[var(--surface-1)] text-[var(--text-primary)] shadow-sm"
                    : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Proposals ({totalProposalsCount})
              </button>
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
            >
              <option value="all">All Categories</option>
              {TECHNICAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Bookmarks Grid */}
          {filteredItems.length === 0 ? (
            <div className="p-12 text-center text-xs text-[var(--text-tertiary)] rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] space-y-3">
              <p>No bookmarks match your search query or selected category filter.</p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                  setSelectedType("all");
                }}
                className="px-3 py-1.5 rounded-lg bg-[var(--surface-2)] text-[var(--tangelo-500)] hover:bg-[var(--surface-3)] font-semibold transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/proposals/${item.proposalId}`)}
                  className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--tangelo-500)] transition-all cursor-pointer space-y-3 flex flex-col justify-between group shadow-sm hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className="font-mono-data text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] border border-[var(--tangelo-500)]/20 shrink-0">
                          {item.typeLabel}
                        </span>
                        <span className="font-mono-data text-[10px] text-[var(--text-tertiary)] truncate">
                          {item.category}
                        </span>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(item.id);
                        }}
                        title="Remove bookmark"
                        className="p-1.5 rounded-lg text-[var(--tangelo-500)] bg-[var(--tangelo-500)]/10 hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer shrink-0"
                      >
                        <Bookmark className="h-4 w-4 fill-current" />
                      </button>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--tangelo-500)] transition-colors leading-snug">
                        {item.title}
                      </h3>
                      {item.itemType === "deliverable" && (
                        <p className="text-xs text-[var(--text-secondary)] line-clamp-1 mt-1 font-medium">
                          Research: {item.proposalTitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-tertiary)] font-mono-data">
                    <span className="truncate">Author: {item.owner.name}</span>
                    <span className="shrink-0">{formatDate(item.date)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
