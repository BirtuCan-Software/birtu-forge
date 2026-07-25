import { apiClient, PaginatedResponse } from "./client";
import { UserSummary } from "../../types";

export interface UserFilterParams {
  page?: number;
  limit?: number;
  roleFilter?: string;
  searchTerm?: string;
}

export const userService = {
  async getUsers(params: UserFilterParams = {}): Promise<PaginatedResponse<UserSummary>> {
    const response = await apiClient.get<PaginatedResponse<UserSummary>>("/users", {
      params: {
        page: params.page || 1,
        limit: params.limit || 5,
        roleFilter: params.roleFilter || "all",
        searchTerm: params.searchTerm || "",
      },
    });
    return response.data;
  },

  async getUserById(id: string): Promise<UserSummary> {
    const response = await apiClient.get<UserSummary>(`/users/${id}`);
    return response.data;
  },

  async createUser(userData: Omit<UserSummary, "id">): Promise<UserSummary> {
    const response = await apiClient.post<UserSummary>("/users", userData);
    return response.data;
  },

  async updateUser(id: string, updates: Partial<UserSummary>): Promise<UserSummary> {
    const response = await apiClient.put<UserSummary>(`/users/${id}`, updates);
    return response.data;
  },

  async deleteUser(id: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/users/${id}`);
    return response.data;
  },
};
