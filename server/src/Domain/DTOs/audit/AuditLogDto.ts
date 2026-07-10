import { AuditLogStatus } from "../../enums/AuditLogStatus";

export class AuditLogDto {
  constructor(
    public id: number = 0,
    public userId: number | null = null,
    public action: string = "",
    public entityType: string = "",
    public entityId: number | null = null,
    public description: string | null = null,
    public ipAddress: string | null = null,
    public status: AuditLogStatus = AuditLogStatus.SUCCESS,
    public createdAt: Date = new Date(),
  ) {}
}