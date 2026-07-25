import { UserSummary } from "../../types";

export const MOCK_USERS: UserSummary[] = [
  {
    id: "usr_001",
    name: "Alex Rivera",
    email: "alex.rivera@birtucan.net",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    role: "researcher",
    roles: ["researcher"],
    title: "Principal Core Systems Engineer",
  },
  {
    id: "usr_002",
    name: "Marcus Vance",
    email: "marcus.vance@birtucan.net",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    role: "admin",
    roles: ["admin", "researcher"],
    title: "Head of Engineering Standards & Quality",
  },
  {
    id: "usr_003",
    name: "Elena Rostova",
    email: "elena.rostova@birtucan.net",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    role: "researcher",
    roles: ["researcher"],
    title: "Senior AI Reasoning Specialist",
  },
  {
    id: "usr_004",
    name: "Dr. Kenji Tanaka",
    email: "kenji.tanaka@birtucan.net",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    role: "researcher",
    roles: ["researcher"],
    title: "Distinguished Cryptographer",
  },
];

export const DEFAULT_CURRENT_USER = MOCK_USERS[0];
