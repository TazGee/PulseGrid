import { CreateAuditLogDto } from "../../Domain/DTOs/audit/CreateAuditLogDto";
import { AuditLogDto } from "../../Domain/DTOs/audit/AuditLogDto";
import { PaginatedListDto } from "../../Domain/DTOs/common/PaginatedListDto";
import { AuditLog } from "../../Domain/models/AuditLog";
import {
  AuditLogFilters,
  IAuditRepository,
} from "../../Domain/repositories/audit/IAuditRepository";
import { IAuditService } from "../../Domain/services/audit/IAuditService";

export class AuditService implements IAuditService {
  public constructor(private readonly auditRepo: IAuditRepository) {}

  private toDto(log: AuditLog): AuditLogDto {
    return new AuditLogDto(
      log.id,
      log.userId,
      log.action,
      log.entityType,
      log.entityId,
      log.description,
      log.ipAddress,
      log.status,
      log.createdAt,
    );
  }

  async log(dto: CreateAuditLogDto): Promise<boolean> {
    const action = dto.action.trim();
    const entityType = dto.entityType.trim();

    if (!action || !entityType) return false;

    return this.auditRepo.create(
      new AuditLog(
        0,
        dto.userId,
        action,
        entityType,
        dto.entityId,
        dto.description?.trim() ? dto.description.trim() : null,
        dto.ipAddress?.trim() ? dto.ipAddress.trim() : null,
        dto.status,
      ),
    );
  }

  async getAll(filters: AuditLogFilters): Promise<PaginatedListDto<AuditLogDto>> {
    const result = await this.auditRepo.findAll(filters);

    return new PaginatedListDto<AuditLogDto>(
      result.items.map((item) => this.toDto(item)),
      result.total,
      filters.page,
      filters.limit,
    );
  }

  async getById(id: number): Promise<AuditLogDto> {
    const log = await this.auditRepo.findById(id);

    if (log.id === 0) return new AuditLogDto();

    return this.toDto(log);
  }
}