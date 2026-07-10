export const LoadBalancerDefaults = {
  PORT: 4000,
  API_TARGETS:
    "http://localhost:3001|1,http://localhost:3002|1,http://localhost:3003|1",
  HEALTH_CHECK_INTERVAL_MS: 10000,
  HEALTH_CHECK_TIMEOUT_MS: 2000,
  DEGRADED_THRESHOLD_MS: 500,
  PROXY_REQUEST_TIMEOUT_MS: 30000,
} as const;
