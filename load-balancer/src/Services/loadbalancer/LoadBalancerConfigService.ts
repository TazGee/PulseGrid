import { LoadBalancerDefaults } from "../../Domain/constants/LoadBalancerDefaults";
import { LoadBalancingStrategy } from "../../Domain/enums/LoadBalancingStrategy";
import { LoadBalancerConfig } from "../../Domain/types/LoadBalancerConfig";

export class LoadBalancerConfigService {
  public getConfig(): LoadBalancerConfig {
    return {
      port: this.parseNumber(process.env.LB_PORT, LoadBalancerDefaults.PORT),
      apiTargets: process.env.API_TARGETS ?? LoadBalancerDefaults.API_TARGETS,
      strategy: this.normalizeStrategy(process.env.LB_STRATEGY),
      healthCheckIntervalMs: this.parseNumber(
        process.env.API_HEALTH_CHECK_INTERVAL_MS,
        LoadBalancerDefaults.HEALTH_CHECK_INTERVAL_MS,
      ),
      healthCheckTimeoutMs: this.parseNumber(
        process.env.API_HEALTH_CHECK_TIMEOUT_MS,
        LoadBalancerDefaults.HEALTH_CHECK_TIMEOUT_MS,
      ),
      degradedThresholdMs: this.parseNumber(
        process.env.API_DEGRADED_THRESHOLD_MS,
        LoadBalancerDefaults.DEGRADED_THRESHOLD_MS,
      ),
      proxyRequestTimeoutMs: this.parseNumber(
        process.env.LB_REQUEST_TIMEOUT_MS,
        LoadBalancerDefaults.PROXY_REQUEST_TIMEOUT_MS,
      ),
    };
  }

  public normalizeStrategy(value: string | undefined): LoadBalancingStrategy {
    const strategy = (value ?? LoadBalancingStrategy.ROUND_ROBIN)
      .trim()
      .toLowerCase();

    if (
      strategy === "weighted" ||
      strategy === LoadBalancingStrategy.WEIGHTED_ROUND_ROBIN ||
      strategy === "wrr"
    ) {
      return LoadBalancingStrategy.WEIGHTED_ROUND_ROBIN;
    }

    if (
      strategy === "least" ||
      strategy === LoadBalancingStrategy.LEAST_CONNECTIONS ||
      strategy === "least_connections"
    ) {
      return LoadBalancingStrategy.LEAST_CONNECTIONS;
    }

    if (
      strategy === "ip" ||
      strategy === LoadBalancingStrategy.IP_HASH ||
      strategy === "ip_hash"
    ) {
      return LoadBalancingStrategy.IP_HASH;
    }

    return LoadBalancingStrategy.ROUND_ROBIN;
  }

  private parseNumber(value: string | undefined, defaultValue: number): number {
    return parseInt(value ?? String(defaultValue), 10);
  }
}
