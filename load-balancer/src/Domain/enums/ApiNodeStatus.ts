export const ApiNodeStatus = {
  HEALTHY: "healthy",
  DEGRADED: "degraded",
  OFFLINE: "offline",
} as const;

export type ApiNodeStatus = (typeof ApiNodeStatus)[keyof typeof ApiNodeStatus];
