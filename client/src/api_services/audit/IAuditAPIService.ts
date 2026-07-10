import type { ApiResponse } from "../../types/api/ApiResponse";
import type { AuditLogDto } from "../../models/audit/AuditTypes/AuditLogDto";
import type { PaginatedListDto } from "../../types/api/PaginatedListDto";
import type { AuditLogStatus } from "../../enums/AuditLogStatus";
 
export type AuditLogFilters = {
  page?: number;
  limit?: number;
  userId?: number;
  action?: string;
  entityType?: string;
  status?: AuditLogStatus;
};
 
export interface IAuditAPIService {
  getAll(filters?: AuditLogFilters): Promise<ApiResponse<PaginatedListDto<AuditLogDto>>>;
  getById(id: number): Promise<ApiResponse<AuditLogDto>>;
}