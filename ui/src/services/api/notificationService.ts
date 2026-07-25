import { delay } from "./client";
import { db } from "../../lib/db";
import { NotificationItem } from "../../types";

export const notificationService = {
  async getNotifications(): Promise<NotificationItem[]> {
    await delay();
    return db.getNotifications();
  },

  async markNotificationRead(id: string): Promise<NotificationItem[]> {
    await delay();
    const list = db.getNotifications();
    const updated = list.map((n) => (n.id === id ? { ...n, read: true } : n));
    db.saveNotifications(updated);
    return updated;
  },

  async markAllNotificationsRead(): Promise<NotificationItem[]> {
    await delay();
    const list = db.getNotifications();
    const updated = list.map((n) => ({ ...n, read: true }));
    db.saveNotifications(updated);
    return updated;
  },
};
