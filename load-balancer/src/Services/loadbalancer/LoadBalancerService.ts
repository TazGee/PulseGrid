import { IncomingMessage } from "http";
import { ApiNodeHealthDto } from "../../Domain/DTOs/health/ApiNodeHealthDto";
import { LoadBalancingStrategy } from "../../Domain/enums/LoadBalancingStrategy";
import { ApiNode } from "../../Domain/models/ApiNode";
import { IApiNodeRepository } from "../../Domain/repositories/loadbalancer/IApiNodeRepository";
import { IHealthCheckService } from "../../Domain/services/health/IHealthCheckService";
import { ILoadBalancerService } from "../../Domain/services/loadbalancer/ILoadBalancerService";
import { ILoadBalancingStrategyService } from "../../Domain/services/loadbalancer/ILoadBalancingStrategyService";
import { LoadBalancerConfig } from "../../Domain/types/LoadBalancerConfig";

export class LoadBalancerService implements ILoadBalancerService {
  public constructor(
    private readonly nodeRepo: IApiNodeRepository,
    private readonly healthCheckService: IHealthCheckService,
    private readonly strategyService: ILoadBalancingStrategyService,
    private readonly config: LoadBalancerConfig,
  ) {}

  public async startHealthChecks(): Promise<void> {
    await this.runHealthCheck();

    setInterval(() => {
      void this.runHealthCheck();
    }, this.config.healthCheckIntervalMs);
  }

  public getStrategy(): LoadBalancingStrategy {
    return this.config.strategy;
  }

  public getNodesSnapshot(): ApiNodeHealthDto[] {
    return this.nodeRepo.getAll().map(
      (node) =>
        new ApiNodeHealthDto(
          node.name,
          node.url.toString(),
          node.url.hostname,
          parseInt(
            node.url.port || (node.url.protocol === "https:" ? "443" : "80"),
            10,
          ),
          node.weight,
          node.status,
          node.activeConnections,
          node.successfulOperations,
          node.failedOperations,
          node.lastCheck,
          node.responseTimeMs,
        ),
    );
  }

  public selectNode(req: IncomingMessage): ApiNode | undefined {
    const availableNodes = this.nodeRepo.getAvailable();

    if (availableNodes.length === 0) {
      return undefined;
    }

    return this.strategyService.select(availableNodes, req);
  }

  private async runHealthCheck(): Promise<void> {
    await Promise.all(
      this.nodeRepo
        .getAll()
        .map((node) => this.healthCheckService.checkNode(node)),
    );
  }
}
