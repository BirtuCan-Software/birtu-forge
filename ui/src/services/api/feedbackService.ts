import { delay } from "./client";
import { db } from "../../lib/db";
import { PeerFeedback } from "../../types";

export const feedbackService = {
  async getPeerFeedbacks(): Promise<PeerFeedback[]> {
    await delay();
    return db.getPeerFeedbacks();
  },

  async submitPeerFeedback(feedbackData: Omit<PeerFeedback, "id" | "createdAt">): Promise<PeerFeedback> {
    await delay();
    const feedbacks = db.getPeerFeedbacks();
    const newFeedback: PeerFeedback = {
      ...feedbackData,
      id: `fb_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const updated = [newFeedback, ...feedbacks];
    db.savePeerFeedbacks(updated);
    return newFeedback;
  },

  async updatePeerFeedback(feedbackId: string, updates: Partial<PeerFeedback>): Promise<PeerFeedback> {
    await delay();
    const feedbacks = db.getPeerFeedbacks();
    const index = feedbacks.findIndex((f) => f.id === feedbackId);
    if (index === -1) throw new Error("Feedback not found");

    const updated = {
      ...feedbacks[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    feedbacks[index] = updated;
    db.savePeerFeedbacks(feedbacks);
    return updated;
  },

  async deletePeerFeedback(feedbackId: string): Promise<void> {
    await delay();
    const feedbacks = db.getPeerFeedbacks();
    const filtered = feedbacks.filter((f) => f.id !== feedbackId);
    db.savePeerFeedbacks(filtered);
  },
};
