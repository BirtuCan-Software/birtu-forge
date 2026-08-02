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

export type ProfileUpdates = Partial<UserSummary> & { avatarFile?: File };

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

  async updateProfile(updates: ProfileUpdates): Promise<{ message: string; user: UserSummary }> {
    const form = new FormData();
    Object.entries(updates).forEach(([key, value]) => {
      if (key === "avatarFile" && value instanceof File) form.append("avatar_file", value);
      else if (value !== undefined) form.append(key, value === null ? "" : String(value));
    });
    form.append("_method", "PUT");
    const response = await apiClient.post<{ message: string; user: UserSummary }>("/auth/profile", form);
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
