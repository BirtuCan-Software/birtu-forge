import { FC, useState } from "react";
import { Search, Filter, BookOpen, ExternalLink, Bookmark, Code2, Presentation, FileText } from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { useLibraryItemsQuery } from "../../lib/hooks";
import { PaginationControls } from "../../components/PaginationControls";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { TECHNICAL_CATEGORIES } from "../../constants";
import { formatDate } from "../../utils/format";

export const KnowledgeLibrary: FC = () => {
  const { navigate, toggleBookmark, isBookmarked } = useAppStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 6;

  const { data: libraryData, isLoading } = useLibraryItemsQuery({
    page,
    limit,
    category: selectedCategory,
    difficulty: selectedDifficulty,
    searchQuery,
  });

  const paginatedItems = libraryData?.data || [];

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setPage(1);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setPage(1);
  };

  const handleDifficultyChange = (diff: string) => {
    setSelectedDifficulty(diff);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Engineering Knowledge Library
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          Search indexed research documents, code repositories, benchmarks, cheat sheets, and presentation recordings.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-[var(--surface-1)] p-4 rounded-2xl border border-[var(--border-subtle)]">
        <div className="flex-1 min-w-[280px] relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-tertiary)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by keyword, technical term, author, or tag..."
            className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] outline-none"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
        >
          <option value="all">All Categories</option>
          {TECHNICAL_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          value={selectedDifficulty}
          onChange={(e) => handleDifficultyChange(e.target.value)}
          className="rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none"
        >
          <option value="all">All Difficulties</option>
          <option value="introductory">Introductory</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
          <option value="expert">Expert</option>
        </select>
      </div>

      {/* Library Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full">
            <LoadingSkeleton type="grid" count={3} />
          </div>
        ) : paginatedItems.length === 0 ? (
          <div className="col-span-full p-12 text-center text-xs text-[var(--text-tertiary)] rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
            No items found matching the selected filters.
          </div>
        ) : (
          paginatedItems.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(`/proposals/${item.proposalId}`)}
              className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-[var(--tangelo-700)] transition-all cursor-pointer space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono-data text-[10px] uppercase font-bold text-[var(--tangelo-500)]">
                    {item.category}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBookmark(item.id);
                    }}
                    title={isBookmarked(item.id) ? "Remove bookmark" : "Bookmark item"}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isBookmarked(item.id)
                        ? "text-[var(--tangelo-500)] bg-[var(--tangelo-500)]/10"
                        : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]"
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${isBookmarked(item.id) ? "fill-current" : ""}`} />
                  </button>
                </div>

                <h3 className="text-sm font-bold text-[var(--text-primary)] leading-snug">{item.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">Research: {item.proposalTitle}</p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-tertiary)] font-mono-data">
                <span>Author: {item.owner.name}</span>
                <span>{formatDate(item.dueDate)}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <PaginationControls
        currentPage={libraryData?.page || 1}
        totalPages={libraryData?.totalPages || 1}
        onPageChange={setPage}
        totalItems={libraryData?.total || 0}
        itemsPerPage={limit}
      />
    </div>
  );
};
