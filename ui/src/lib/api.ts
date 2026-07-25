import { db } from "./db";
import { Proposal, Presentation, UserSummary, AuditLog, Deliverable, SearchResultItem } from "../types";

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// 1-second delay helper
const delay = (ms = 1000) => new Promise((resolve) => setTimeout(resolve, ms));

export const api = {
  // 1. Proposals
  async getProposals(params: {
    page?: number;
    limit?: number;
    category?: string;
    status?: string;
    difficulty?: string;
    searchQuery?: string;
    ownerId?: string;
  }): Promise<PaginatedResponse<Proposal>> {
    await delay();
    const { page = 1, limit = 5, category = "all", status = "all", difficulty = "all", searchQuery = "", ownerId = "all" } = params;

    let items = db.getProposals();

    // Filtering
    if (category !== "all") {
      items = items.filter((p) => p.category === category);
    }
    if (status !== "all") {
      items = items.filter((p) => p.status === status);
    }
    if (difficulty !== "all") {
      items = items.filter((p) => p.difficulty === difficulty);
    }
    if (ownerId !== "all") {
      items = items.filter((p) => p.owner?.id === ownerId);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.owner.name.toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return {
      data: paginatedItems,
      total,
      page: currentPage,
      limit,
      totalPages,
    };
  },

  // 2. Deliverables
  async getDeliverables(params: {
    page?: number;
    limit?: number;
    activeTab?: string;
  }): Promise<PaginatedResponse<Deliverable & { proposalTitle: string; owner: UserSummary }>> {
    await delay();
    const { page = 1, limit = 5, activeTab = "all" } = params;

    const proposals = db.getProposals();
    const allDeliverables = proposals.flatMap((p) =>
      (p.deliverables || []).map((d) => ({ ...d, proposalTitle: p.title, owner: p.owner }))
    );

    let items = allDeliverables;

    // Filter
    if (activeTab === "due_soon") {
      const due = new Date().getTime();
      items = allDeliverables.filter((d) => {
        if (!d.dueDate) return false;
        const itemDue = new Date(d.dueDate).getTime();
        if (isNaN(itemDue)) return false;
        return itemDue >= due && itemDue - due < 14 * 86400000;
      });
    } else if (activeTab === "overdue") {
      items = allDeliverables.filter((d) => d.status === "overdue");
    } else if (activeTab === "submitted") {
      items = allDeliverables.filter((d) => d.status === "submitted");
    } else if (activeTab === "accepted") {
      items = allDeliverables.filter((d) => d.status === "accepted");
    }

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return {
      data: paginatedItems,
      total,
      page: currentPage,
      limit,
      totalPages,
    };
  },

  // 3. Presentations
  async getPresentations(params: {
    page?: number;
    limit?: number;
    activeTab?: string;
    currentUserId?: string;
  }): Promise<PaginatedResponse<Presentation>> {
    await delay();
    const { page = 1, limit = 5, activeTab = "upcoming", currentUserId = "" } = params;

    let items = db.getPresentations();

    // Filter
    if (activeTab === "live") {
      items = items.filter((p) => p.status === "live");
    } else if (activeTab === "completed") {
      items = items.filter((p) => p.status === "completed");
    } else if (activeTab === "mine") {
      items = items.filter((p) => p.presenter.id === currentUserId);
    } else {
      items = items.filter((p) => p.status === "scheduled" || p.status === "live");
    }

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return {
      data: paginatedItems,
      total,
      page: currentPage,
      limit,
      totalPages,
    };
  },

  // 4. Knowledge Library Items
  async getLibraryItems(params: {
    page?: number;
    limit?: number;
    category?: string;
    difficulty?: string;
    searchQuery?: string;
  }): Promise<
    PaginatedResponse<{
      id: string;
      title: string;
      type: string;
      category: string;
      difficulty: string;
      owner: UserSummary;
      dueDate: string;
      proposalTitle: string;
      proposalId: string;
      tags: string[];
    }>
  > {
    await delay();
    const { page = 1, limit = 6, category = "all", difficulty = "all", searchQuery = "" } = params;

    const proposals = db.getProposals();
    const libraryItems = proposals.flatMap((p) =>
      (p.deliverables || []).map((d) => ({
        id: d.id,
        title: d.title,
        type: d.type,
        category: p.category,
        difficulty: p.difficulty,
        owner: p.owner,
        dueDate: d.dueDate,
        proposalTitle: p.title,
        proposalId: p.id,
        tags: p.tags || [],
      }))
    );

    let items = libraryItems;

    // Filter
    if (category !== "all") {
      items = items.filter((item) => item.category === category);
    }
    if (difficulty !== "all") {
      items = items.filter((item) => item.difficulty === difficulty);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.proposalTitle.toLowerCase().includes(q) ||
          item.owner.name.toLowerCase().includes(q) ||
          (item.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return {
      data: paginatedItems,
      total,
      page: currentPage,
      limit,
      totalPages,
    };
  },

  // 5. Users
  async getUsers(params: {
    page?: number;
    limit?: number;
    roleFilter?: string;
    searchTerm?: string;
  }): Promise<PaginatedResponse<UserSummary>> {
    await delay();
    const { page = 1, limit = 5, roleFilter = "all", searchTerm = "" } = params;

    let items = db.getUsers();

    if (roleFilter !== "all") {
      items = items.filter((u) => u.role === roleFilter);
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      items = items.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.title.toLowerCase().includes(q)
      );
    }

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return {
      data: paginatedItems,
      total,
      page: currentPage,
      limit,
      totalPages,
    };
  },

  // 6. Audit Logs
  async getAuditLogs(params: {
    page?: number;
    limit?: number;
    searchQuery?: string;
  }): Promise<PaginatedResponse<AuditLog>> {
    await delay();
    const { page = 1, limit = 5, searchQuery = "" } = params;

    let items = db.getAuditLogs();

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (log) =>
          log.action?.toLowerCase().includes(q) ||
          log.actor?.name?.toLowerCase().includes(q) ||
          log.actor?.email?.toLowerCase().includes(q) ||
          log.entityId?.toLowerCase().includes(q) ||
          log.summary?.toLowerCase().includes(q)
      );
    }

    const total = items.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return {
      data: paginatedItems,
      total,
      page: currentPage,
      limit,
      totalPages,
    };
  },

  // 7. Global Search (Ready for Backend Integration)
  async globalSearch(query: string): Promise<SearchResultItem[]> {
    await delay(300); // realistic short delay for instant-feeling global search
    const q = query.trim();
    if (!q) return [];

    const results: SearchResultItem[] = [];

    // 1. Search Proposals
    const proposals = db.getProposals();
    for (const p of proposals) {
      if (
        fuzzyMatch(q, p.title) ||
        fuzzyMatch(q, p.id) ||
        fuzzyMatch(q, p.category) ||
        fuzzyMatch(q, p.problemStatement) ||
        fuzzyMatch(q, p.owner.name) ||
        (p.tags || []).some((tag) => fuzzyMatch(q, tag))
      ) {
        results.push({
          id: p.id,
          type: "proposal",
          title: p.title,
          subtitle: `Proposal • ${p.id} • Author: ${p.owner.name}`,
          route: `/proposals/${p.id}`,
          category: p.category,
          tags: p.tags,
          ownerName: p.owner.name,
        });
      }
    }

    // 2. Search Library Items (Deliverables / Published Research)
    for (const p of proposals) {
      for (const d of p.deliverables || []) {
        if (
          fuzzyMatch(q, d.title) ||
          (d.description && fuzzyMatch(q, d.description)) ||
          fuzzyMatch(q, p.category)
        ) {
          results.push({
            id: d.id,
            type: "library",
            title: d.title,
            subtitle: `Library • ${d.type} • Author: ${p.owner.name}`,
            route: `/proposals/${p.id}`,
            category: p.category,
            ownerName: p.owner.name,
          });
        }
      }
    }

    // 3. Search Quizzes
    const quizzes = db.getQuizzes();
    for (const quiz of quizzes) {
      if (
        fuzzyMatch(q, quiz.title) ||
        fuzzyMatch(q, quiz.category)
      ) {
        results.push({
          id: quiz.id,
          type: "quiz",
          title: quiz.title,
          subtitle: `Quiz • Passing Score: ${quiz.passingScorePercent}% • Category: ${quiz.category}`,
          route: `/assessments/quizzes/${quiz.id}/take`,
          category: quiz.category,
        });
      }
    }

    // 4. Search Users
    const users = db.getUsers();
    for (const u of users) {
      if (
        fuzzyMatch(q, u.name) ||
        fuzzyMatch(q, u.email) ||
        fuzzyMatch(q, u.title)
      ) {
        results.push({
          id: u.id,
          type: "user",
          title: u.name,
          subtitle: `User Portfolio • ${u.title}`,
          route: `/stats/${u.id}`,
          ownerName: u.name,
        });
      }
    }

    // 5. Search Presentations
    const presentations = db.getPresentations();
    for (const pres of presentations) {
      if (
        fuzzyMatch(q, pres.title) ||
        fuzzyMatch(q, pres.category) ||
        fuzzyMatch(q, pres.presenter.name) ||
        (pres.location && fuzzyMatch(q, pres.location))
      ) {
        results.push({
          id: pres.id,
          type: "presentation",
          title: pres.title,
          subtitle: `Presentation • Presenter: ${pres.presenter.name} • ${pres.locationType}`,
          route: `/presentations/${pres.id}`,
          category: pres.category,
          ownerName: pres.presenter.name,
        });
      }
    }

    // Deduplicate or limit results if needed to maintain high usability
    return results.slice(0, 15);
  },
};

// --- Fuzzy Search Utilities ---
function getLevenshteinDistance(a: string, b: string): number {
  const tmp: number[][] = [];
  let i, j;
  for (i = 0; i <= a.length; i++) {
    tmp[i] = [i];
  }
  for (j = 0; j <= b.length; j++) {
    tmp[0][j] = j;
  }
  for (i = 1; i <= a.length; i++) {
    for (j = 1; j <= b.length; j++) {
      tmp[i][j] = Math.min(
        tmp[i - 1][j] + 1, // deletion
        tmp[i][j - 1] + 1, // insertion
        tmp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1) // substitution
      );
    }
  }
  return tmp[a.length][b.length];
}

export function fuzzyMatch(query: string, target: string): boolean {
  const q = query.trim().toLowerCase();
  const t = target.toLowerCase();
  
  if (!q) return true;
  if (t.includes(q)) return true;
  
  const queryWords = q.split(/\s+/).filter(Boolean);
  if (queryWords.length === 0) return false;
  
  const targetWords = t.split(/[^a-z0-9]+/).filter(Boolean);
  
  return queryWords.every((qw) => {
    if (targetWords.some((tw) => tw.startsWith(qw) || qw.startsWith(tw))) {
      return true;
    }
    return targetWords.some((tw) => {
      if (Math.abs(tw.length - qw.length) > 1) return false;
      return getLevenshteinDistance(qw, tw) <= 1;
    });
  });
}
