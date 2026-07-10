import { CreateAuditLogDto } from "../../DTOs/audit/CreateAuditLogDto";
import { AuditLogDto } from "../../DTOs/audit/AuditLogDto";
import { PaginatedListDto } from "../../DTOs/common/PaginatedListDto";
import { AuditLogFilters } from "../../repositories/audit/IAuditRepository";

export interface IAuditService {
  log(dto: CreateAuditLogDto): Promise<boolean>;
  getAll(filters: AuditLogFilters): Promise<PaginatedListDto<AuditLogDto>>;
  getById(id: number): Promise<AuditLogDto>;
}