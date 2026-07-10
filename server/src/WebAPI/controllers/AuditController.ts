import { Request, Response, Router } from "express";
import { AuditLogStatus } from "../../Domain/enums/AuditLogStatus";
import { UserRole } from "../../Domain/enums/UserRole";
import { IAuditService } from "../../Domain/services/audit/IAuditService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";

export class AuditController {
  private readonly router = Router();

  public constructor(private readonly auditService: IAuditService) {
    this.router.get(
      "/audits/logs",
      authenticate,
      authorize(UserRole.ADMIN),
      this.getAll.bind(this),
    );

    this.router.get(
      "/audit-logs",
      authenticate,
      authorize(UserRole.ADMIN),
      this.getAll.bind(this),
    );

    this.router.get(
      "/audits/logs/:id",
      authenticate,
      authorize(UserRole.ADMIN),
      this.getById.bind(this),
    );

    this.router.get(
      "/audit-logs/:id",
      authenticate,
      authorize(UserRole.ADMIN),
      this.getById.bind(this),
    );
  }

  private parsePositiveInt(value: Error | object | string | number | boolean | null | undefined, fallback: number): number {
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
  }

  private parseStatus(value: Error | object | string | number | boolean | null | undefined): AuditLogStatus | undefined {
    if (!value) return undefined;

    const status = String(value);

    if (Object.values(AuditLogStatus).includes(status as AuditLogStatus)) {
      return status as AuditLogStatus;
    }

    return undefined;
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    const page = this.parsePositiveInt(req.query.page, 1);
    const limit = Math.min(this.parsePositiveInt(req.query.limit, 20), 100);

    const userId = req.query.userId
      ? this.parsePositiveInt(req.query.userId, 0)
      : undefined;

    if (req.query.userId && !userId) {
      res.status(400).json({
        success: false,
        message: "User id nije validan",
      });
      return;
    }

    const status = this.parseStatus(req.query.status);

    if (status === null) {
      res.status(400).json({
        success: false,
        message: "Audit status nije validan",
      });
      return;
    }

    const logs = await this.auditService.getAll({
      page,
      limit,
      userId,
      action: req.query.action ? String(req.query.action) : undefined,
      entityType: req.query.entityType ? String(req.query.entityType) : undefined,
      status,
    });

    res.status(200).json({
      success: true,
      data: logs,
    });
  }

  private async getById(req: Request, res: Response): Promise<void> {
    const id = this.parsePositiveInt(req.params.id, 0);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Audit log id nije validan",
      });
      return;
    }

    const log = await this.auditService.getById(id);

    if (log.id === 0) {
      res.status(404).json({
        success: false,
        message: "Audit log not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: log,
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}