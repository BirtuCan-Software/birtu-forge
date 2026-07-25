import { apiClient } from "./client";
import { CompetencyRecord, OrgMetrics } from "../../types";

export const competencyService = {
  async getPersonalCompetency(userId?: string): Promise<CompetencyRecord> {
    const url = userId ? `/competency/users/${userId}` : "/competency/me";
    const response = await apiClient.get<CompetencyRecord>(url);
    return response.data;
  },

  async getOrgMetrics(): Promise<OrgMetrics> {
    const response = await apiClient.get<OrgMetrics>("/competency/org-metrics");
    return response.data;
  },

  async getCompetencyRecords(): Promise<Record<string, CompetencyRecord>> {
    const res = await this.getPersonalCompetency();
    return { [res.userId]: res };
  },
};
