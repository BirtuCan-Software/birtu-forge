import { apiClient } from "./client";
import { NotificationItem } from "../../types";

export const notificationService = {
  async getNotifications(): Promise<NotificationItem[]> {
    const response = await apiClient.get<NotificationItem[]>("/notifications");
    return response.data;
  },

  async markNotificationRead(id: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>(`/notifications/${id}/read`);
    return response.data;
  },

  async markAllNotificationsRead(): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>("/notifications/read-all");
    return response.data;
  },

  async deleteNotification(id: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/notifications/${id}`);
    return response.data;
  },

  async deleteAllNotifications(): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>("/notifications");
    return response.data;
  },
};
