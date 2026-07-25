import { apiClient, PaginatedResponse } from "./client";
import { AuditLog } from "../../types";

export interface AuditLogFilterParams {
  page?: number;
  limit?: number;
  searchQuery?: string;
}

export const auditService = {
  async getAuditLogs(params: AuditLogFilterParams = {}): Promise<PaginatedResponse<AuditLog>> {
    const response = await apiClient.get<PaginatedResponse<AuditLog>>("/audit-logs", {
      params: {
        page: params.page || 1,
        limit: params.limit || 10,
        searchQuery: params.searchQuery || "",
      },
    });
    return response.data;
  },
};
