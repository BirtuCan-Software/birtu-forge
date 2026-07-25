import { delay, createApiResponse, ApiResponse, PaginatedResponse } from "./client";
import { db } from "../../lib/db";
import { Proposal, Deliverable, DeliverableStatus } from "../../types";

export interface ProposalFilterParams {
  page?: number;
  limit?: number;
  status?: string;
  category?: string;
  searchQuery?: string;
  ownerId?: string;
}

export const proposalService = {
  async getProposals(params: ProposalFilterParams = {}): Promise<PaginatedResponse<Proposal>> {
    await delay();
    let proposals = db.getProposals();

    if (params.category && params.category !== "all") {
      proposals = proposals.filter((p) => p.category === params.category);
    }

    if (params.status && params.status !== "all") {
      proposals = proposals.filter((p) => p.status === params.status);
    }

    if (params.ownerId && params.ownerId !== "all") {
      proposals = proposals.filter((p) => p.owner.id === params.ownerId);
    }

    if (params.searchQuery && params.searchQuery.trim()) {
      const q = params.searchQuery.toLowerCase();
      proposals = proposals.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.owner.name.toLowerCase().includes(q)
      );
    }

    const page = params.page || 1;
    const limit = params.limit || 10;
    const total = proposals.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const data = proposals.slice((page - 1) * limit, page * limit);

    return { data, total, page, limit, totalPages };
  },

  async getProposalById(id: string): Promise<Proposal | null> {
    await delay();
    const proposals = db.getProposals();
    return proposals.find((p) => p.id === id) || null;
  },

  async createProposal(proposalData: Partial<Proposal>): Promise<Proposal> {
    await delay();
    const proposals = db.getProposals();
    const newId = `PROP-${new Date().getFullYear()}-${String(proposals.length + 10).padStart(4, "0")}`;
    const newProposal: Proposal = {
      id: newId,
      title: proposalData.title || "Untitled Research Proposal",
      owner: proposalData.owner!,
      category: proposalData.category || "Engineering",
      difficulty: proposalData.difficulty || "intermediate",
      tags: proposalData.tags || [],
      status: "draft",
      problemStatement: proposalData.problemStatement || "",
      expectedOutcomes: proposalData.expectedOutcomes || [],
      scope: proposalData.scope || "",
      outOfScope: proposalData.outOfScope || "",
      timeEstimate: proposalData.timeEstimate || "20 hours",
      targetCompletionDate: proposalData.targetCompletionDate || new Date().toISOString().split("T")[0],
      presentationDurationMinutes: proposalData.presentationDurationMinutes || 30,
      resources: proposalData.resources || [],
      deliverables: proposalData.deliverables || [],
      extension: {
        used: 0,
        maxAllowed: 1,
        status: "none",
        originalDeadline: proposalData.targetCompletionDate || new Date().toISOString().split("T")[0],
        currentDeadline: proposalData.targetCompletionDate || new Date().toISOString().split("T")[0],
      },
      progressPercent: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedList = [newProposal, ...proposals];
    db.saveProposals(updatedList);
    return newProposal;
  },

  async updateProposal(id: string, updates: Partial<Proposal>): Promise<Proposal> {
    await delay();
    const proposals = db.getProposals();
    const index = proposals.findIndex((p) => p.id === id);
    if (index === -1) throw new Error("Proposal not found");

    const updated = {
      ...proposals[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    proposals[index] = updated;
    db.saveProposals(proposals);
    return updated;
  },

  async submitProposal(id: string): Promise<Proposal> {
    return this.updateProposal(id, {
      status: "pending_review",
      submittedAt: new Date().toISOString(),
    });
  },

  async reviewProposal(
    id: string,
    decision: "approved" | "changes_requested" | "rejected",
    feedback: string
  ): Promise<Proposal> {
    const proposals = db.getProposals();
    const target = proposals.find((p) => p.id === id);
    if (!target) throw new Error("Proposal not found");

    const statusMap = {
      approved: "approved" as const,
      changes_requested: "changes_requested" as const,
      rejected: "rejected" as const,
    };

    const newHistoryItem = {
      id: `rev_${Date.now()}`,
      version: (target.reviewHistory?.length || 0) + 1,
      reviewer: target.reviewer || target.owner,
      decision,
      feedback,
      reviewedAt: new Date().toISOString(),
    };

    return this.updateProposal(id, {
      status: statusMap[decision],
      reviewFeedback: feedback,
      reviewHistory: [newHistoryItem, ...(target.reviewHistory || [])],
    });
  },

  async submitDeliverableArtifact(
    deliverableId: string,
    fileUrl: string,
    notes: string
  ): Promise<Deliverable> {
    await delay();
    const proposals = db.getProposals();
    let updatedDeliverable: Deliverable | null = null;

    const updatedProposals = proposals.map((prop) => {
      const dIndex = prop.deliverables.findIndex((d) => d.id === deliverableId);
      if (dIndex === -1) return prop;

      const targetD = prop.deliverables[dIndex];
      const newVersionNum = `${(targetD.versions.length + 1).toFixed(1)}`;
      const newArtifact = {
        version: newVersionNum,
        fileUrl,
        submittedAt: new Date().toISOString(),
        notes,
      };

      const newDeliverableList = [...prop.deliverables];
      updatedDeliverable = {
        ...targetD,
        status: "submitted" as DeliverableStatus,
        currentVersion: newArtifact,
        versions: [newArtifact, ...targetD.versions],
        updatedAt: new Date().toISOString(),
      };
      newDeliverableList[dIndex] = updatedDeliverable;

      return {
        ...prop,
        deliverables: newDeliverableList,
        updatedAt: new Date().toISOString(),
      };
    });

    db.saveProposals(updatedProposals);
    if (!updatedDeliverable) throw new Error("Deliverable not found");
    return updatedDeliverable;
  },
};
