import { LoadBalancingStrategy } from "../enums/LoadBalancingStrategy";

export type LoadBalancerConfig = {
  port: number;
  apiTargets: string;
  strategy: LoadBalancingStrategy;
  healthCheckIntervalMs: number;
  healthCheckTimeoutMs: number;
  degradedThresholdMs: number;
  proxyRequestTimeoutMs: number;
};
