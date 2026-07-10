import type { AuditLogStatus } from "../../../enums/AuditLogStatus";

export type AuditLogDto = {
  id: number;
  userId: number | null;
  action: string;
  entityType: string;
  entityId: number | null;
  description: string | null;
  ipAddress: string | null;
  status: AuditLogStatus;
  createdAt: Date;
};