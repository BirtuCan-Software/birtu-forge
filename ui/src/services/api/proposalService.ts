import { apiClient, PaginatedResponse } from "./client";
import { Proposal, ProposalInput, Deliverable, ResourceItem } from "../../types";

export interface ProposalFilterParams {
  page?: number;
  limit?: number;
  status?: string;
  category?: string;
  difficulty?: string;
  searchQuery?: string;
  ownerId?: string;
}

export const proposalService = {
  // 1. Fetch Paginated Proposals
  async getProposals(params: ProposalFilterParams = {}): Promise<PaginatedResponse<Proposal>> {
    const response = await apiClient.get<PaginatedResponse<Proposal>>("/proposals", {
      params: {
        page: params.page || 1,
        limit: params.limit || 10,
        status: params.status || "all",
        category: params.category || "all",
        difficulty: params.difficulty || "all",
        searchQuery: params.searchQuery || "",
        ownerId: params.ownerId || "all",
      },
    });
    return response.data;
  },

  // 2. Fetch Single Proposal by ID
  async getProposalById(id: string): Promise<Proposal> {
    const response = await apiClient.get<Proposal>(`/proposals/${id}`);
    return response.data;
  },

  // 3. Create Proposal
  async createProposal(data: ProposalInput): Promise<Proposal> {
    const payload = {
      title: data.title,
      category: data.category,
      difficulty: data.difficulty,
      tags: data.tags,
      problemStatement: data.problemStatement,
      expectedOutcomes: data.expectedOutcomes,
      scope: data.scope,
      outOfScope: data.outOfScope,
      timeEstimate: data.timeEstimate,
      targetCompletionDate: data.targetCompletionDate,
      presentationDurationMinutes: data.presentationDurationMinutes,
      reviewerId: data.reviewer?.id,
      resources: data.resources,
      deliverables: data.deliverables,
      status: data.status || "draft",
    };

    const response = await apiClient.post<Proposal>("/proposals", payload);
    return response.data;
  },

  // 4. Update Proposal
  async updateProposal(id: string, updates: Partial<Proposal>): Promise<Proposal> {
    const response = await apiClient.put<Proposal>(`/proposals/${id}`, updates);
    return response.data;
  },

  // 5. Submit Proposal for Review
  async submitProposal(id: string): Promise<Proposal> {
    const response = await apiClient.post<Proposal>(`/proposals/${id}/submit`);
    return response.data;
  },

  // 6. Review Proposal Decision (Approve / Request Changes / Reject)
  async reviewProposal(
    id: string,
    decision: "approved" | "changes_requested" | "rejected",
    feedback: string
  ): Promise<Proposal> {
    const response = await apiClient.post<Proposal>(`/proposals/${id}/review`, {
      decision,
      feedback,
    });
    return response.data;
  },

  // 7. Start Active Research Session
  async startResearch(id: string): Promise<Proposal> {
    const response = await apiClient.post<Proposal>(`/proposals/${id}/start-research`);
    return response.data;
  },

  // 8. Request Deadline Extension
  async requestExtension(id: string, requestedDate: string, reason: string): Promise<Proposal> {
    const response = await apiClient.post<Proposal>(`/proposals/${id}/request-extension`, {
      requestedDate,
      reason,
    });
    return response.data;
  },

  // 9. Admin Reset Extension Allowance
  async adminResetExtension(id: string, newDeadline: string, note: string): Promise<Proposal> {
    const response = await apiClient.post<Proposal>(`/proposals/${id}/admin-reset-extension`, {
      newDeadline,
      note,
    });
    return response.data;
  },

  // 10. Request Proposal Deletion
  async requestDeletion(id: string, reason: string): Promise<Proposal> {
    const response = await apiClient.post<Proposal>(`/proposals/${id}/request-deletion`, {
      reason,
    });
    return response.data;
  },

  // 11. Admin Approve Proposal Deletion
  async approveDeletion(id: string, reviewNotes?: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ message: string }>(`/proposals/${id}/approve-deletion`, {
      reviewNotes,
    });
    return response.data;
  },

  // 12. Admin Reject Proposal Deletion
  async rejectDeletion(id: string, reviewNotes?: string): Promise<Proposal> {
    const response = await apiClient.post<Proposal>(`/proposals/${id}/reject-deletion`, {
      reviewNotes,
    });
    return response.data;
  },

  // 13. Deliverables List & Milestone Actions
  async getDeliverables(params: { page?: number; limit?: number; activeTab?: string } = {}): Promise<PaginatedResponse<Deliverable & { proposalTitle: string }>> {
    const response = await apiClient.get<PaginatedResponse<Deliverable & { proposalTitle: string }>>("/deliverables", {
      params: {
        page: params.page || 1,
        limit: params.limit || 5,
        activeTab: params.activeTab || "all",
      },
    });
    return response.data;
  },

  async addDeliverable(proposalId: string, data: Partial<Deliverable>): Promise<Deliverable> {
    const response = await apiClient.post<Deliverable>(`/proposals/${proposalId}/deliverables`, data);
    return response.data;
  },

  async updateDeliverable(proposalId: string, deliverableId: string, data: Partial<Deliverable>): Promise<Deliverable> {
    const response = await apiClient.put<Deliverable>(`/proposals/${proposalId}/deliverables/${deliverableId}`, data);
    return response.data;
  },

  async deleteDeliverable(proposalId: string, deliverableId: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/proposals/${proposalId}/deliverables/${deliverableId}`);
    return response.data;
  },

  // 14. Submit Version Artifact Payload
  async submitDeliverableArtifact(deliverableId: string, artifact: string | File, notes: string): Promise<Deliverable> {
    const form = new FormData();
    form.append(artifact instanceof File ? "file" : "fileUrl", artifact);
    form.append("notes", notes);
    const response = await apiClient.post<Deliverable>(`/deliverables/${deliverableId}/artifacts`, form);
    return response.data;
  },

  // 15. External Resource References
  async addResource(proposalId: string, data: Partial<ResourceItem>): Promise<ResourceItem> {
    const response = await apiClient.post<ResourceItem>(`/proposals/${proposalId}/resources`, data);
    return response.data;
  },

  async updateResource(proposalId: string, resourceId: string, data: Partial<ResourceItem>): Promise<ResourceItem> {
    const response = await apiClient.put<ResourceItem>(`/proposals/${proposalId}/resources/${resourceId}`, data);
    return response.data;
  },

  async deleteResource(proposalId: string, resourceId: string): Promise<{ message: string }> {
    const response = await apiClient.delete<{ message: string }>(`/proposals/${proposalId}/resources/${resourceId}`);
    return response.data;
  },
};
