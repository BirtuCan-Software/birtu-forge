import { FC, useState, useMemo } from "react";
import {
  Award,
  TrendingUp,
  BookOpen,
  GraduationCap,
  ChevronRight,
  Search,
  Filter,
  Layers,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  HelpCircle,
} from "lucide-react";
import { useAppStore } from "../../stores/useAppStore";
import { LoadingSkeleton } from "../../components/LoadingSkeleton";
import { CategoryScore, TechnicalCategory } from "../../types";
import { formatScore, ensure16Categories, getCategoryCode } from "../../utils/format";

export const PersonalCompetency: FC = () => {
  const { currentUser, competencyRecords, isRouteDataLoading, navigate, proposals, quizzes } = useAppStore();

  const rawRecord = competencyRecords[currentUser.id];
  const categories = useMemo(() => ensure16Categories(rawRecord?.categories), [rawRecord]);

  const overallScore = useMemo(() => {
    if (!categories || categories.length === 0) return 0;
    const sum = categories.reduce((acc, c) => acc + c.score, 0);
    return Number((sum / categories.length).toFixed(1));
  }, [categories]);

  const [selectedCategory, setSelectedCategory] = useState<CategoryScore>(categories[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<string>("all");

  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      const matchesSearch =
        cat.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        getCategoryCode(cat.category).toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (levelFilter === "all") return true;
      if (levelFilter === "expert") return cat.level === "Expert";
      if (levelFilter === "advanced") return cat.level === "Advanced";
      if (levelFilter === "proficient") return cat.level === "Proficient";
      if (levelFilter === "developing") return cat.level === "Developing" || cat.level === "Emerging";

      return true;
    });
  }, [categories, searchQuery, levelFilter]);

  // Related proposals for selected category
  const categoryProposals = proposals.filter((p) => p.category === selectedCategory?.category);
  const categoryQuizzes = quizzes.filter((q) => q.category === selectedCategory?.category);

  if (isRouteDataLoading) {
    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div className="space-y-3 w-full max-w-2xl animate-pulse">
            <div className="h-3 bg-[var(--surface-2)] rounded w-64" />
            <div className="h-8 bg-[var(--surface-2)] rounded w-full" />
            <div className="h-3 bg-[var(--surface-2)] rounded w-3/4" />
          </div>
        </div>
        <LoadingSkeleton type="row" count={1} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <LoadingSkeleton type="grid" count={6} />
          </div>
          <LoadingSkeleton count={1} />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono-data text-[var(--tangelo-500)] font-bold uppercase tracking-wider mb-1">
            <Layers className="h-4 w-4" /> 16-Domain Engineering Competency Matrix
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Technical Competency & Domain Index
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-2xl leading-relaxed">
            Complete evaluation across all 16 standardized engineering categories. Verified through peer-reviewed proposals, interactive quizzes, and architectural presentations.
          </p>
        </div>

        {/* Score Callout Card */}
        <div className="flex items-center gap-5 bg-[var(--surface-1)] border border-[var(--tangelo-500)]/40 rounded-2xl px-6 py-3.5 shadow-xl">
          <div className="space-y-0.5">
            <div className="text-[10px] font-mono-data uppercase text-[var(--text-tertiary)] font-bold">
              16-Category Composite Index
            </div>
            <div className="text-3xl font-black font-mono-data text-[var(--tangelo-500)]">
              {formatScore(overallScore)} <span className="text-xs font-normal text-[var(--text-tertiary)]">/ 100</span>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)]">
            <Award className="h-8 w-8" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[var(--surface-1)] p-4 rounded-2xl border border-[var(--border-subtle)] shadow-sm">
        <div className="flex items-center gap-2 flex-1 min-w-[260px] relative">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[var(--text-tertiary)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search among 16 technical domains or category code (e.g. AIML, SYS, EDGE)..."
            className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] focus:border-[var(--tangelo-500)] rounded-xl pl-10 pr-4 py-2 text-xs text-[var(--text-primary)] outline-none transition-colors"
          />
        </div>

        {/* Mastery Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)]">
          {[
            { id: "all", label: `All 16 Domains (${categories.length})` },
            { id: "expert", label: "Expert (85+)" },
            { id: "advanced", label: "Advanced (75-84)" },
            { id: "proficient", label: "Proficient (60-74)" },
            { id: "developing", label: "Developing (<60)" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setLevelFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                levelFilter === f.id
                  ? "bg-[var(--tangelo-500)] text-[var(--text-on-tangelo)] font-bold shadow"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Categories List (2 Cols) & Side Detail Panel (1 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Categories Grid (LG 2 Cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono-data text-[var(--text-tertiary)] uppercase px-1">
            <span>Showing {filteredCategories.length} of 16 Domains</span>
            <span>Click any domain to inspect score breakdown</span>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="p-12 text-center text-xs text-[var(--text-tertiary)] rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
              No categories match the search term or level filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredCategories.map((cat) => {
                const code = getCategoryCode(cat.category);
                const isSelected = selectedCategory?.category === cat.category;

                return (
                  <div
                    key={cat.category}
                    onClick={() => setSelectedCategory(cat)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 flex flex-col justify-between ${
                      isSelected
                        ? "bg-[var(--surface-2)] border-[var(--tangelo-500)] shadow-lg ring-1 ring-[var(--tangelo-500)]/30"
                        : "bg-[var(--surface-1)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]/60"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded bg-[var(--tangelo-500)]/10 text-[var(--tangelo-500)] font-mono-data text-[10px] font-bold border border-[var(--tangelo-500)]/20">
                          {code}
                        </span>
                        <span className="font-mono-data text-[11px] font-bold text-[var(--text-primary)]">
                          {formatScore(cat.score)} / 100
                        </span>
                      </div>

                      <div className="font-bold text-sm text-[var(--text-primary)] leading-snug">
                        {cat.category}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="w-full bg-[var(--surface-3)] h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-[var(--tangelo-500)] h-full rounded-full transition-all duration-500"
                          style={{ width: `${cat.score}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono-data text-[var(--text-tertiary)] pt-1">
                        <span className="text-[var(--text-secondary)] font-semibold">{cat.level}</span>
                        <span className="flex items-center gap-1 text-[var(--status-success)] font-semibold">
                          <TrendingUp className="h-3 w-3" />+{cat.trend}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Side Detail Panel (1 Column) */}
        <div className="space-y-6">
          {selectedCategory ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 space-y-6 sticky top-20 shadow-md">
              <div className="space-y-2 border-b border-[var(--border-subtle)] pb-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded bg-[var(--tangelo-500)]/15 border border-[var(--tangelo-500)]/30 text-[var(--tangelo-500)] text-xs font-mono-data font-bold uppercase">
                    {getCategoryCode(selectedCategory.category)} DOMAIN
                  </span>
                  <span className="text-2xl font-black font-mono-data text-[var(--tangelo-500)]">
                    {formatScore(selectedCategory.score)}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[var(--text-primary)]">{selectedCategory.category}</h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Mastery Classification:{" "}
                  <span className="font-bold text-[var(--text-primary)]">{selectedCategory.level}</span>
                </p>
              </div>

              {/* Origin Breakdown */}
              <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] space-y-3 text-xs">
                <h4 className="font-bold text-[var(--text-primary)] uppercase text-[10px] font-mono-data tracking-wider text-[var(--text-tertiary)]">
                  Score Composition
                </h4>

                <div className="flex justify-between items-center font-mono-data">
                  <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <BookOpen className="h-3.5 w-3.5 text-[var(--tangelo-500)]" /> Peer-Reviewed Research:
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">{selectedCategory.researchContribution} pts</span>
                </div>

                <div className="flex justify-between items-center font-mono-data">
                  <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <GraduationCap className="h-3.5 w-3.5 text-[var(--status-progress)]" /> Assessment Boosts:
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">{selectedCategory.quizContribution} pts</span>
                </div>
              </div>

              {/* Related Proposals in this Domain */}
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-[var(--text-primary)]">Domain Proposals ({categoryProposals.length})</h4>
                  <button
                    onClick={() => navigate("/proposals")}
                    className="text-[11px] font-semibold text-[var(--tangelo-500)] hover:underline flex items-center gap-0.5"
                  >
                    View All <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>

                {categoryProposals.length > 0 ? (
                  <div className="space-y-2">
                    {categoryProposals.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => navigate(`/proposals/${p.id}`)}
                        className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-subtle)] hover:border-[var(--tangelo-500)] transition-all cursor-pointer space-y-1"
                      >
                        <div className="font-bold text-[var(--text-primary)] line-clamp-1">{p.title}</div>
                        <div className="flex items-center justify-between text-[10px] font-mono-data text-[var(--text-tertiary)]">
                          <span>{p.id}</span>
                          <span className="text-[var(--status-success)] font-semibold">{p.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[var(--surface-2)] text-[11px] text-[var(--text-tertiary)] text-center">
                    No active proposals under {selectedCategory.category} yet.
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-[var(--border-subtle)] flex gap-2">
                <button
                  onClick={() => navigate("/proposals/new")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--tangelo-500)] hover:bg-[var(--tangelo-600)] text-[var(--text-on-tangelo)] text-xs font-bold transition-all shadow cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" /> Submit Proposal
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[var(--text-tertiary)] rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)]">
              Select a category to inspect score details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
