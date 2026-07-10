import { NextFunction, Request, Response } from "express";
import { CreateAuditLogDto } from "../../Domain/DTOs/audit/CreateAuditLogDto";
import { AuditLogStatus } from "../../Domain/enums/AuditLogStatus";
import { IAuditService } from "../../Domain/services/audit/IAuditService";

export type AuditMiddlewareOptions = {
  action: string;
  entityType: string;
  getEntityId?: (req: Request) => number;
  getDescription?: (req: Request) => string;
};

const getIpAddress = (req: Request): string => {
  const forwardedFor = req.headers["x-forwarded-for"];

  if (typeof forwardedFor === "string") {
    return forwardedFor.split(",")[0]?.trim() || "";
  }

  return req.ip || req.socket.remoteAddress || "";
};

const getSafeEntityId = (
  req: Request,
  getter?: (req: Request) => number,
): number => {
  if (!getter) return 0;

  const value = getter(req);

  if (!value) return 0;

  return Number.isInteger(value) && value > 0 ? value : 0;
};

export const auditAction = (
  auditService: IAuditService,
  options: AuditMiddlewareOptions,
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    res.on("finish", () => {
      const status =
        res.statusCode >= 200 && res.statusCode < 400
          ? AuditLogStatus.SUCCESS
          : AuditLogStatus.FAILED;

      void auditService.log(
        new CreateAuditLogDto(
          req.user?.id ?? 0,
          options.action,
          options.entityType,
          getSafeEntityId(req, options.getEntityId),
          options.getDescription ? options.getDescription(req) : "",
          getIpAddress(req),
          status,
        ),
      );
    });

    next();
  };
};