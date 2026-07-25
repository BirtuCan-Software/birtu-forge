import { delay } from "./client";
import { db } from "../../lib/db";
import { UserSummary } from "../../types";

export const userService = {
  async getUsers(): Promise<UserSummary[]> {
    await delay();
    return db.getUsers();
  },

  async getUserById(id: string): Promise<UserSummary | null> {
    await delay();
    const users = db.getUsers();
    return users.find((u) => u.id === id) || null;
  },

  async createUser(userData: Omit<UserSummary, "id">): Promise<UserSummary> {
    await delay();
    const users = db.getUsers();
    const newId = `usr_${String(users.length + 1).padStart(3, "0")}`;
    const newUser: UserSummary = { ...userData, id: newId };
    const updated = [...users, newUser];
    db.saveUsers(updated);
    return newUser;
  },

  async updateUser(id: string, updates: Partial<UserSummary>): Promise<UserSummary> {
    await delay();
    const users = db.getUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) throw new Error("User not found");
    const updated = { ...users[index], ...updates };
    users[index] = updated;
    db.saveUsers(users);
    return updated;
  },

  async deleteUser(id: string): Promise<void> {
    await delay();
    const users = db.getUsers();
    const filtered = users.filter((u) => u.id !== id);
    db.saveUsers(filtered);
  },
};
