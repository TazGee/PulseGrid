export const LoadBalancingStrategy = {
  ROUND_ROBIN: "round-robin",
  WEIGHTED_ROUND_ROBIN: "weighted-round-robin",
  LEAST_CONNECTIONS: "least-connections",
  IP_HASH: "ip-hash",
} as const;

export type LoadBalancingStrategy = (typeof LoadBalancingStrategy)[keyof typeof LoadBalancingStrategy];
