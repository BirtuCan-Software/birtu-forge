import { TechnicalCategory, UserSummary, UserRole } from "../types";

export const TECHNICAL_CATEGORIES: TechnicalCategory[] = [
  "Engineering",
  "Programming",
  "Frameworks",
  "AI & Machine Learning",
  "DevOps",
  "Systems Architecture",
  "Research Papers",
  "Testing & Security",
  "Cloud Infrastructure",
  "Data Engineering & Analytics",
  "Cybersecurity & Governance",
  "Mobile & Edge Computing",
  "Quantum & Novel Computing",
  "Frontend & UI/UX",
  "Database & Storage Systems",
  "Distributed Systems & Networking",
];

export const CATEGORY_CODES: Record<TechnicalCategory, string> = {
  "Engineering": "ENG",
  "Programming": "PRG",
  "Frameworks": "FRM",
  "AI & Machine Learning": "AIML",
  "DevOps": "DVPS",
  "Systems Architecture": "SYS",
  "Research Papers": "RSH",
  "Testing & Security": "SEC",
  "Cloud Infrastructure": "CLOUD",
  "Data Engineering & Analytics": "DATA",
  "Cybersecurity & Governance": "CYBER",
  "Mobile & Edge Computing": "EDGE",
  "Quantum & Novel Computing": "QUANT",
  "Frontend & UI/UX": "UIUX",
  "Database & Storage Systems": "DB",
  "Distributed Systems & Networking": "DIST",
};

export const SAMPLE_USERS: UserSummary[] = [
  {
    id: "usr_001",
    name: "Alex Rivera",
    email: "arivera@birtucan.com",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250",
    role: "researcher",
    roles: ["researcher"],
    title: "Senior Staff Engineer",
  },
  {
    id: "usr_002",
    name: "Marcus Vance",
    email: "mvance@birtucan.com",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250",
    role: "admin",
    roles: ["admin", "researcher"],
    title: "Principal Architect & Lead Researcher",
  },
  {
    id: "usr_003",
    name: "Elena Rostova",
    email: "erostova@birtucan.com",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250",
    role: "researcher",
    roles: ["researcher"],
    title: "Director of Research",
  },
  {
    id: "usr_004",
    name: "Siddharth Nair",
    email: "snair@birtucan.com",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=250",
    role: "admin",
    roles: ["admin", "researcher"],
    title: "VP of Technical Excellence",
  },
];

export const DEFAULT_CURRENT_USER = SAMPLE_USERS[0]; // Alex Rivera (Researcher initially, switchable)
