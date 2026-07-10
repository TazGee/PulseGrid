import { AuditLogStatus } from "../../enums/AuditLogStatus";
import { AuditLog } from "../../models/AuditLog";

export type AuditLogFilters = {
  userId?: number;
  action?: string;
  entityType?: string;
  status?: AuditLogStatus;
  page: number;
  limit: number;
};

export interface IAuditRepository {
  create(log: AuditLog): Promise<boolean>;
  findAll(filters: AuditLogFilters): Promise<{ items: AuditLog[]; total: number }>;
  findById(id: number): Promise<AuditLog>;
}