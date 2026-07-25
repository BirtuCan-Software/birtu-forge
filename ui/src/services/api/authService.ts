import { apiClient } from "./client";
import { UserSummary } from "../../types";

export interface LoginResponse {
  status: string;
  message: string;
  access_token: string;
  token_type: string;
  user: UserSummary;
}

export interface MeResponse {
  user: UserSummary;
  personalization: {
    theme: "dark" | "light";
    themeColor: "tangelo" | "emerald" | "blue" | "purple" | "crimson";
    fontStyle: "sans" | "serif" | "mono";
    timeFormat: "12h" | "24h";
  };
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>("/auth/login", {
      email,
      password,
    });
    return response.data;
  },

  async me(): Promise<MeResponse> {
    const response = await apiClient.get<MeResponse>("/auth/me");
    return response.data;
  },

  async updateProfile(updates: Partial<UserSummary>): Promise<{ message: string; user: UserSummary }> {
    const response = await apiClient.put<{ message: string; user: UserSummary }>("/auth/profile", updates);
    return response.data;
  },

  async changePassword(current_password: string, new_password: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>("/auth/change-password", {
      current_password,
      new_password,
    });
    return response.data;
  },

  async logout(): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>("/auth/logout");
    return response.data;
  },
};
