import { delay } from "./client";
import { db } from "../../lib/db";
import { AuditLog, UserSummary } from "../../types";

export const auditService = {
  async getAuditLogs(): Promise<AuditLog[]> {
    await delay();
    return db.getAuditLogs();
  },

  async addAuditLog(
    actor: UserSummary,
    action: string,
    entityType: string,
    entityId: string,
    entityName: string,
    summary: string,
    details?: string
  ): Promise<AuditLog> {
    await delay();
    const logs = db.getAuditLogs();
    const newLog: AuditLog = {
      id: `audit_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      action,
      entityType,
      entityId,
      entityName,
      summary,
      details,
    };

    const updated = [newLog, ...logs];
    db.saveAuditLogs(updated);
    return newLog;
  },
};
