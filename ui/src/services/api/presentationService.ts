import { apiClient, PaginatedResponse } from "./client";
import { Presentation, AgendaItem } from "../../types";

export interface PresentationFilterParams {
  page?: number;
  limit?: number;
  activeTab?: string;
  category?: string;
}

export const presentationService = {
  // 1. Fetch Paginated Presentations
  async getPresentations(params: PresentationFilterParams = {}): Promise<PaginatedResponse<Presentation>> {
    const response = await apiClient.get<PaginatedResponse<Presentation>>("/presentations", {
      params: {
        page: params.page || 1,
        limit: params.limit || 10,
        activeTab: params.activeTab || "upcoming",
        category: params.category || "all",
      },
    });
    return response.data;
  },

  // 2. Fetch Single Presentation Details
  async getPresentationById(id: string): Promise<Presentation> {
    const response = await apiClient.get<Presentation>(`/presentations/${id}`);
    return response.data;
  },

  // 3. Schedule Presentation Showcase Slot
  async schedulePresentation(data: Partial<Presentation>): Promise<Presentation> {
    const payload = {
      proposalId: data.proposalId,
      title: data.title,
      category: data.category,
      startsAt: data.startsAt,
      durationMinutes: data.durationMinutes,
      locationType: data.locationType,
      location: data.location,
      meetingUrl: data.meetingUrl,
      capacity: data.capacity,
    };

    const response = await apiClient.post<Presentation>("/presentations", payload);
    return response.data;
  },

  // 4. Update Presentation Agenda Timelines
  async updateAgenda(id: string, agenda: AgendaItem[]): Promise<Presentation> {
    const response = await apiClient.put<Presentation>(`/presentations/${id}/agenda`, {
      agenda,
    });
    return response.data;
  },

  // 5. Transition Session to LIVE
  async setPresentationLive(id: string): Promise<Presentation> {
    const response = await apiClient.post<Presentation>(`/presentations/${id}/live`);
    return response.data;
  },

  // 6. Complete Session & Publish Recording
  async endPresentation(id: string, recordingUrl?: string): Promise<Presentation> {
    const response = await apiClient.post<Presentation>(`/presentations/${id}/end`, {
      recordingUrl,
    });
    return response.data;
  },
};
