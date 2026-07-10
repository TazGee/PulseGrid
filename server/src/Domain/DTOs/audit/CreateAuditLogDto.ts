import { AuditLogStatus } from "../../enums/AuditLogStatus";

export class CreateAuditLogDto {
  constructor(
    public userId: number | null = null,
    public action: string = "",
    public entityType: string = "",
    public entityId: number | null = null,
    public description: string | null = null,
    public ipAddress: string | null = null,
    public status: AuditLogStatus = AuditLogStatus.SUCCESS,
  ) {}
}