import { delay, PaginatedResponse } from "./client";
import { db } from "../../lib/db";
import { Presentation, AgendaItem } from "../../types";

export interface PresentationFilterParams {
  page?: number;
  limit?: number;
  activeTab?: string;
  category?: string;
}

export const presentationService = {
  async getPresentations(params: PresentationFilterParams = {}): Promise<PaginatedResponse<Presentation>> {
    await delay();
    let presentations = db.getPresentations();

    if (params.activeTab) {
      if (params.activeTab === "upcoming") {
        presentations = presentations.filter((p) => p.status === "scheduled" || p.status === "draft");
      } else if (params.activeTab === "live") {
        presentations = presentations.filter((p) => p.status === "live");
      } else if (params.activeTab === "completed") {
        presentations = presentations.filter((p) => p.status === "completed");
      }
    }

    if (params.category && params.category !== "all") {
      presentations = presentations.filter((p) => p.category === params.category);
    }

    const page = params.page || 1;
    const limit = params.limit || 10;
    const total = presentations.length;
    const totalPages = Math.ceil(total / limit) || 1;
    const data = presentations.slice((page - 1) * limit, page * limit);

    return { data, total, page, limit, totalPages };
  },

  async getPresentationById(id: string): Promise<Presentation | null> {
    await delay();
    const list = db.getPresentations();
    return list.find((p) => p.id === id) || null;
  },

  async schedulePresentation(data: Partial<Presentation>): Promise<Presentation> {
    await delay();
    const list = db.getPresentations();
    const newId = `PRES-${new Date().getFullYear()}-${String(list.length + 10).padStart(4, "0")}`;
    const newPres: Presentation = {
      id: newId,
      proposalId: data.proposalId || "",
      title: data.title || "Untitled Presentation",
      presenter: data.presenter!,
      category: data.category || "Engineering",
      status: "scheduled",
      startsAt: data.startsAt || new Date().toISOString(),
      durationMinutes: data.durationMinutes || 45,
      timezone: data.timezone || "Europe/London",
      locationType: data.locationType || "video",
      location: data.location || "Google Meet",
      meetingUrl: data.meetingUrl || "https://meet.google.com/birtucan-demo",
      capacity: data.capacity || 100,
      attendeeCount: 1,
      agenda: data.agenda || [],
      quizId: data.quizId,
      recordingUrl: "",
    };

    const updated = [newPres, ...list];
    db.savePresentations(updated);
    return newPres;
  },

  async updateAgenda(id: string, agenda: AgendaItem[]): Promise<Presentation> {
    await delay();
    const list = db.getPresentations();
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) throw new Error("Presentation not found");

    const updated = { ...list[index], agenda };
    list[index] = updated;
    db.savePresentations(list);
    return updated;
  },

  async setPresentationLive(id: string): Promise<Presentation> {
    await delay();
    const list = db.getPresentations();
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) throw new Error("Presentation not found");

    const updated = { ...list[index], status: "live" as const };
    list[index] = updated;
    db.savePresentations(list);
    return updated;
  },

  async endPresentation(id: string, recordingUrl?: string): Promise<Presentation> {
    await delay();
    const list = db.getPresentations();
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) throw new Error("Presentation not found");

    const updated = {
      ...list[index],
      status: "completed" as const,
      recordingUrl: recordingUrl || list[index].recordingUrl || "https://birtucan-internal.s3.amazonaws.com/recordings/demo.mp4",
    };
    list[index] = updated;
    db.savePresentations(list);
    return updated;
  },
};
