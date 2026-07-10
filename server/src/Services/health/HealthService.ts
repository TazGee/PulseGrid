import { DbManager } from "../../Database/connection/DbConnectionPool";
import { HealthDashboardDto } from "../../Domain/DTOs/health/HealthDashboardDto";
import { HealthNodeDto } from "../../Domain/DTOs/health/HealthNodeDto";
import { DbNode } from "../../Domain/models/DbNode";
import { IHealthService } from "../../Domain/services/health/IHealthService";

export class HealthService implements IHealthService {
  public constructor(private readonly db: DbManager) {}

  public getDashboard(): HealthDashboardDto {
    const nodes = this.db.getNodes().map((node) => this.mapNode(node));

    return new HealthDashboardDto(
      nodes,
      this.db.getSlaveRrIndex(),
      new Date(),
    );
  }

  public async refresh(): Promise<HealthDashboardDto> {
    await this.db.runHealthCheck();

    return this.getDashboard();
  }

  private mapNode(node: DbNode): HealthNodeDto {
    return new HealthNodeDto(
      node.name,
      node.host,
      node.port,
      node.role,
      node.status,
      node.lastCheck,
      node.responseTimeMs,
      node.successfulOperations,
      node.failedOperations,
      node.successfulReads,
      node.failedReads,
      node.successfulWrites,
      node.failedWrites,
    );
  }
}