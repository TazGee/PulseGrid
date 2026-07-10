import http from "http";
import https from "https";
import { URL } from "url";
import { ApiNodeStatus } from "../../Domain/enums/ApiNodeStatus";
import { ApiNode } from "../../Domain/models/ApiNode";
import { IHealthCheckService } from "../../Domain/services/health/IHealthCheckService";
import { LoadBalancerConfig } from "../../Domain/types/LoadBalancerConfig";

export class HealthCheckService implements IHealthCheckService {
  public constructor(private readonly config: LoadBalancerConfig) {}

  public async checkNode(node: ApiNode): Promise<void> {
    const startedAt = Date.now();
    const healthUrl = new URL("/api/v1/health/check", node.url);
    const client = healthUrl.protocol === "https:" ? https : http;

    await new Promise<void>((resolve) => {
      const request = client.request(
        healthUrl,
        {
          method: "GET",
          timeout: this.config.healthCheckTimeoutMs,
        },
        (response) => {
          response.resume();

          response.on("end", () => {
            const responseTimeMs = Date.now() - startedAt;

            node.lastCheck = new Date();
            node.responseTimeMs = responseTimeMs;

            if (
              response.statusCode &&
              response.statusCode >= 200 &&
              response.statusCode < 300
            ) {
              node.status =
                responseTimeMs > this.config.degradedThresholdMs
                  ? ApiNodeStatus.DEGRADED
                  : ApiNodeStatus.HEALTHY;
            } else {
              node.status = ApiNodeStatus.OFFLINE;
            }

            resolve();
          });
        },
      );

      request.on("timeout", () => {
        request.destroy();
      });

      request.on("error", () => {
        node.status = ApiNodeStatus.OFFLINE;
        node.lastCheck = new Date();
        node.responseTimeMs = null;

        resolve();
      });

      request.end();
    });
  }
}
