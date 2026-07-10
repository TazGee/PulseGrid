export const NodeStatus = {
  HEALTHY: "healthy",
  DEGRADED: "degraded",
  OFFLINE: "offline",
}

export type NodeStatus = (typeof NodeStatus)[keyof typeof NodeStatus];