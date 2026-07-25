import { delay } from "./client";
import { db } from "../../lib/db";
import { CompetencyRecord } from "../../types";
import { MOCK_ORG_METRICS, OrgMetrics } from "../../data/mock/metrics";

export const competencyService = {
  async getCompetencyRecords(): Promise<Record<string, CompetencyRecord>> {
    await delay();
    return db.getCompetencyRecords();
  },

  async getCompetencyRecordByUserId(userId: string): Promise<CompetencyRecord | null> {
    await delay();
    const records = db.getCompetencyRecords();
    return records[userId] || null;
  },

  async getOrgMetrics(): Promise<OrgMetrics> {
    await delay();
    const proposals = db.getProposals();
    const presentations = db.getPresentations();
    const overdueCount = proposals.filter((p) => p.status === "overdue").length;

    return {
      ...MOCK_ORG_METRICS,
      activeResearchTopicsCount: proposals.length,
      upcomingShowcaseSlotsCount: presentations.filter((p) => p.status === "scheduled").length,
      overdueResearchCount: overdueCount,
    };
  },
};
