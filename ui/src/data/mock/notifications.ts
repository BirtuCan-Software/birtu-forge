import { NotificationItem } from "../../types";

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif_001",
    title: "Proposal Under Review",
    message: "PROP-2026-0014 (Autonomous Agentic Workflows) submitted for review to Marcus Vance.",
    type: "review",
    timestamp: "2026-07-21T08:30:00Z",
    read: false,
    link: "/proposals/PROP-2026-0014",
  },
  {
    id: "notif_002",
    title: "Upcoming Presentation",
    message: "PRES-2026-0041 'Microsegmentation at Scale' is scheduled for 12 Aug 2026.",
    type: "presentation",
    timestamp: "2026-07-20T14:00:00Z",
    read: false,
    link: "/presentations/PRES-2026-0041",
  },
  {
    id: "notif_003",
    title: "Quiz High Score Recorded",
    message: "You scored 100% on Rust FFI Knowledge Test (+12.5 competency boost).",
    type: "assessment",
    timestamp: "2026-06-29T10:15:00Z",
    read: true,
    link: "/assessments/quizzes/QUIZ-2026-0140/results",
  },
];
