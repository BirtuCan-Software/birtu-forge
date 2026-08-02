import { apiClient, PaginatedResponse } from "./client";
import { UserSummary } from "../../types";

export interface UserFilterParams {
  page?: number;
  limit?: number;
  roleFilter?: string;
  searchTerm?: string;
}

export type UserInput = Partial<UserSummary> & { avatarFile?: File };

function userForm(data: UserInput, method?: "PUT"): FormData {
  const form = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (key === "avatarFile" && value instanceof File) form.append("avatar_file", value);
    else if (key === "roles" && Array.isArray(value)) value.forEach((role) => form.append("roles[]", role));
    else if (value !== undefined) form.append(key, value === null ? "" : String(value));
  });
  if (method) form.append("_method", method);
  return form;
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

  async createUser(userData: Omit<UserSummary, "id"> & { avatarFile?: File }): Promise<UserSummary> {
    const response = await apiClient.post<UserSummary>("/users", userForm(userData));
    return response.data;
  },

  async updateUser(id: string, updates: UserInput): Promise<UserSummary> {
    const response = await apiClient.post<UserSummary>(`/users/${id}`, userForm(updates, "PUT"));
    return response.data;
  },

  async deleteUser(id: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/users/${id}`);
    return response.data;
  },
};
