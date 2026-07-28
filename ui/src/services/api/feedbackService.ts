import { apiClient } from "./client";
import { PeerFeedback } from "../../types";

export const feedbackService = {
  // 1. Fetch Peer Feedback Reviews
  async getPeerFeedbacks(params: { presentationId?: string; proposalId?: string; userId?: string } = {}): Promise<PeerFeedback[]> {
    const response = await apiClient.get<PeerFeedback[]>("/peer-feedbacks", { params });
    return response.data;
  },

  // 2. Submit Peer Feedback
  async submitPeerFeedback(feedbackData: Partial<PeerFeedback> & Pick<PeerFeedback, "presentationId">): Promise<PeerFeedback> {
    const response = await apiClient.post<PeerFeedback>("/peer-feedbacks", feedbackData);
    return response.data;
  },

  // 3. Update Peer Feedback
  async updatePeerFeedback(feedbackId: string, updates: Partial<PeerFeedback>): Promise<PeerFeedback> {
    const response = await apiClient.put<PeerFeedback>(`/peer-feedbacks/${feedbackId}`, updates);
    return response.data;
  },

  // 4. Delete Peer Feedback
  async deletePeerFeedback(feedbackId: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/peer-feedbacks/${feedbackId}`);
    return response.data;
  },
};
