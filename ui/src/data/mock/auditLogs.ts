import { AuditLog } from "../../types";
import { MOCK_USERS } from "./users";

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: "audit_001",
    timestamp: "2026-07-21T08:30:00Z",
    actor: MOCK_USERS[0],
    action: "PROPOSAL_SUBMITTED",
    entityType: "Proposal",
    entityId: "PROP-2026-0014",
    entityName: "Autonomous Agentic Workflows with Gemini 1.5 Flash",
    summary: "Submitted proposal for technical review.",
  },
  {
    id: "audit_002",
    timestamp: "2026-06-28T16:00:00Z",
    actor: MOCK_USERS[1],
    action: "PRESENTATION_COMPLETED",
    entityType: "Presentation",
    entityId: "PRES-2026-0035",
    entityName: "Accelerating Node.js Crypto with Rust N-API Bindings",
    summary: "Completed presentation with 88 attendees and published quiz.",
  },
];
