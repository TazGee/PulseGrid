import { Request, Response, Router } from "express";
import { NodeStatus } from "../../Domain/enums/NodeStatus";
import { UserRole } from "../../Domain/enums/UserRole";
import { IHealthService } from "../../Domain/services/health/IHealthService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";

export class HealthController {
  private readonly router = Router();

  public constructor(private readonly healthService: IHealthService) {
    this.router.get("/health", this.check.bind(this));
    this.router.get("/health/check", this.check.bind(this));

    this.router.get(
      "/health/db",
      authenticate,
      authorize(UserRole.ADMIN),
      this.getDatabaseDashboard.bind(this),
    );

    this.router.get(
      "/health/database",
      authenticate,
      authorize(UserRole.ADMIN),
      this.getDatabaseDashboard.bind(this),
    );

    this.router.get(
      "/health/api",
      authenticate,
      authorize(UserRole.ADMIN),
      this.getApiDashboard.bind(this),
    );

    this.router.post(
      "/health/refresh",
      authenticate,
      authorize(UserRole.ADMIN),
      this.refresh.bind(this),
    );
  }

  private check(req: Request, res: Response): void {
    res.status(200).json({
      success: true,
      message: "API server is running",
      data: {
        status: NodeStatus.HEALTHY,
        checkedAt: new Date(),
      },
    });
  }

  private getDatabaseDashboard(req: Request, res: Response): void {
    const dashboard = this.healthService.getDashboard();

    res.status(200).json({
      success: true,
      data: dashboard,
    });
  }

  private async getApiDashboard(req: Request, res: Response): Promise<void> {
    const url = process.env.LOAD_BALANCER_API_HEALTH_URL;

    if (!url) {
      res.status(500).json({
        success: false,
        message: "LOAD_BALANCER_API_HEALTH_URL nije podesen",
      });
      return;
    }

    try {
      const response = await fetch(url);
      const data = await response.json();

      res.status(response.status).json(data);
    } catch {
      res.status(500).json({
        success: false,
        message: "Load balancer health nije dostupan",
      });
    }
  }

  private async refresh(req: Request, res: Response): Promise<void> {
    try {
      const dashboard = await this.healthService.refresh();

      res.status(200).json({
        success: true,
        data: dashboard,
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Failed to refresh database health status",
      });
    }
  }

  public getRouter(): Router {
    return this.router;
  }
}
