export const AuditLogStatus = {
  SUCCESS: "success",
  FAILED: "failed",
}

export type AuditLogStatus = (typeof AuditLogStatus)[keyof typeof AuditLogStatus];