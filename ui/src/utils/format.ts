import { TechnicalCategory, ProposalStatus, DeliverableStatus, CategoryScore, CompetencyLevel } from "../types";
import { CATEGORY_CODES, TECHNICAL_CATEGORIES } from "../constants";

export function getCompetencyLevel(score: number): CompetencyLevel {
  if (score >= 85) return "Expert";
  if (score >= 75) return "Advanced";
  if (score >= 60) return "Proficient";
  if (score >= 40) return "Developing";
  return "Emerging";
}

export function ensure16Categories(existing?: CategoryScore[]): CategoryScore[] {
  const map = new Map<TechnicalCategory, CategoryScore>();
  if (existing && Array.isArray(existing)) {
    existing.forEach((item) => {
      if (item && item.category) {
        map.set(item.category, item);
      }
    });
  }

  return TECHNICAL_CATEGORIES.map((cat) => {
    if (map.has(cat)) {
      return map.get(cat)!;
    }
    return {
      category: cat,
      score: 0,
      level: "Emerging",
      trend: 0,
      researchContribution: 0,
      quizContribution: 0,
      evidenceCount: 0,
    };
  });
}

export function formatDate(dateString?: string | Date | null): string {
  if (!dateString) return "";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  if (!date || typeof date.getTime !== "function" || isNaN(date.getTime())) {
    return typeof dateString === "string" ? dateString : "";
  }
  
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(dateString?: string | Date | null): string {
  if (!dateString) return "";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  if (!date || typeof date.getTime !== "function" || isNaN(date.getTime())) return "";

  let use12h = true;
  try {
    const saved = storage.get("birtucan_personalization");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.timeFormat === "24h") {
        use12h = false;
      }
    }
  } catch (e) {}

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: use12h,
  });
}

export function formatDateTime(dateString?: string | Date | null): string {
  if (!dateString) return "";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  if (!date || typeof date.getTime !== "function" || isNaN(date.getTime())) {
    return typeof dateString === "string" ? dateString : "";
  }
  
  const datePart = date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  
  const timePart = formatTime(date);
  
  return timePart ? `${datePart}, ${timePart}` : datePart;
}

export function formatScore(score: number): string {
  return score.toFixed(1);
}

export function formatPercent(percent: number): string {
  return `${Math.round(percent)}%`;
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function getCategoryCode(category: TechnicalCategory): string {
  return CATEGORY_CODES[category] || "GEN";
}

export function getProposalStatusLabel(status: ProposalStatus): string {
  const map: Record<ProposalStatus, string> = {
    draft: "Draft",
    pending_review: "Pending Review",
    changes_requested: "Changes Requested",
    approved: "Approved",
    in_progress: "In Progress",
    presentation_scheduled: "Scheduled",
    completed: "Completed",
    rejected: "Rejected",
    overdue: "Overdue",
    archived: "Archived",
  };
  return map[status] || status;
}

export function getProposalStatusColor(status: ProposalStatus): {
  dot: string;
  text: string;
  bg: string;
  border?: string;
} {
  switch (status) {
    case "draft":
    case "pending_review":
      return { dot: "bg-[#8B93A1]", text: "text-[#8B93A1]", bg: "bg-[#1C2126]" };
    case "changes_requested":
      return { dot: "bg-[#FFC24C]", text: "text-[#FFC24C]", bg: "bg-[#1C2126]" };
    case "approved":
    case "completed":
      return { dot: "bg-[#3DD68C]", text: "text-[#3DD68C]", bg: "bg-[#1C2126]" };
    case "in_progress":
      return { dot: "bg-[#4C9EFF]", text: "text-[#4C9EFF]", bg: "bg-[#1C2126]" };
    case "presentation_scheduled":
      return { dot: "bg-[#FF6B1A]", text: "text-[#FF6B1A]", bg: "bg-[#1C2126]" };
    case "rejected":
    case "overdue":
      return { dot: "bg-[#FF4D4F]", text: "text-[#FF4D4F]", bg: "bg-[#1C2126]" };
    case "archived":
    default:
      return { dot: "bg-[#6E7681]", text: "text-[#6E7681]", bg: "bg-[#1C2126]" };
  }
}

export function getDeliverableStatusLabel(status: DeliverableStatus): string {
  const map: Record<DeliverableStatus, string> = {
    not_started: "Not Started",
    in_progress: "In Progress",
    submitted: "Submitted",
    accepted: "Accepted",
    changes_requested: "Changes Requested",
    overdue: "Overdue",
  };
  return map[status] || status;
}
import { storage } from "../lib/storage";
