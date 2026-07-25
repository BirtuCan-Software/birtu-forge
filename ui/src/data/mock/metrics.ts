import { TechnicalCategory } from "../../types";

export interface CategoryHeatmapItem {
  category: TechnicalCategory;
  score: number;
  trend: number;
}

export interface OrgMetrics {
  activeResearchTopicsCount: number;
  upcomingShowcaseSlotsCount: number;
  overdueResearchCount: number;
  skillCoverageIndex: number;
  skillCoverageTargetTrend: number;
  lastUpdated: string;
  heatmap: CategoryHeatmapItem[];
}

export const MOCK_ORG_METRICS: OrgMetrics = {
  activeResearchTopicsCount: 3,
  upcomingShowcaseSlotsCount: 1,
  overdueResearchCount: 0,
  skillCoverageIndex: 84.2,
  skillCoverageTargetTrend: 4.1,
  lastUpdated: "2026-07-24",
  heatmap: [
    { category: "Systems Architecture", score: 78.0, trend: 3.5 },
    { category: "AI & Machine Learning", score: 82.0, trend: 5.2 },
    { category: "Programming", score: 88.0, trend: 2.1 },
    { category: "Engineering", score: 85.0, trend: 1.8 },
    { category: "Frameworks", score: 79.0, trend: 3.0 },
    { category: "DevOps", score: 74.0, trend: 1.2 },
    { category: "Research Papers", score: 91.0, trend: 4.8 },
    { category: "Testing & Security", score: 81.0, trend: 2.5 },
    { category: "Cloud Infrastructure", score: 83.0, trend: 3.2 },
    { category: "Data Engineering & Analytics", score: 76.0, trend: 4.0 },
    { category: "Cybersecurity & Governance", score: 84.0, trend: 2.0 },
    { category: "Mobile & Edge Computing", score: 71.0, trend: 1.5 },
    { category: "Quantum & Novel Computing", score: 65.0, trend: 6.0 },
    { category: "Frontend & UI/UX", score: 89.0, trend: 3.0 },
    { category: "Database & Storage Systems", score: 82.0, trend: 2.4 },
    { category: "Distributed Systems & Networking", score: 87.0, trend: 3.8 },
  ],
};
