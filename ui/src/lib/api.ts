import { proposalService, ProposalFilterParams } from "../services/api/proposalService";
import { presentationService } from "../services/api/presentationService";
import { userService, UserFilterParams } from "../services/api/userService";
import { auditService, AuditLogFilterParams } from "../services/api/auditService";
import { Proposal, Deliverable, UserSummary, Presentation, SearchResultItem, AuditLog } from "../types";
import { apiClient } from "../services/api/client";

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const api = {
  // 1. Proposals Query
  async getProposals(params: ProposalFilterParams): Promise<PaginatedResponse<Proposal>> {
    return proposalService.getProposals(params);
  },

  // 2. Deliverables Query
  async getDeliverables(params: {
    page?: number;
    limit?: number;
    activeTab?: string;
  }): Promise<PaginatedResponse<Deliverable & { proposalTitle: string; owner: UserSummary }>> {
    const res = await proposalService.getDeliverables(params);
    return res as unknown as PaginatedResponse<Deliverable & { proposalTitle: string; owner: UserSummary }>;
  },

  // 3. Presentations Query
  async getPresentations(params: {
    page?: number;
    limit?: number;
    activeTab?: string;
    category?: string;
  }): Promise<PaginatedResponse<Presentation>> {
    return presentationService.getPresentations(params);
  },

  // 4. Knowledge Library Items Query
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
    const response = await apiClient.get("/library", {
      params: {
        page: params.page || 1,
        limit: params.limit || 6,
        category: params.category || "all",
        difficulty: params.difficulty || "all",
        searchQuery: params.searchQuery || "",
      },
    });
    return response.data;
  },

  // 5. Users List Query
  async getUsers(params: UserFilterParams): Promise<PaginatedResponse<UserSummary>> {
    return userService.getUsers(params);
  },

  // 6. Audit Logs Query
  async getAuditLogs(params: AuditLogFilterParams): Promise<PaginatedResponse<AuditLog>> {
    return auditService.getAuditLogs(params);
  },

  // 7. Global Search Query
  async globalSearch(query: string): Promise<SearchResultItem[]> {
    if (!query || !query.trim()) return [];
    const response = await apiClient.get<SearchResultItem[]>("/search", {
      params: { query: query.trim() },
    });
    return response.data;
  },
};
