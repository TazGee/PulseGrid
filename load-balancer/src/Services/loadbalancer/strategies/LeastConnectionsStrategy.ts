import { IncomingMessage } from "http";
import { ApiNode } from "../../../Domain/models/ApiNode";
import { ILoadBalancingStrategyService } from "../../../Domain/services/loadbalancer/ILoadBalancingStrategyService";

export class LeastConnectionsStrategy implements ILoadBalancingStrategyService {
  public select(nodes: ApiNode[], _req: IncomingMessage): ApiNode {
    return [...nodes].sort((a, b) => {
      if (a.activeConnections !== b.activeConnections) {
        return a.activeConnections - b.activeConnections;
      }

      return (
        (a.responseTimeMs ?? Number.MAX_SAFE_INTEGER) -
        (b.responseTimeMs ?? Number.MAX_SAFE_INTEGER)
      );
    })[0];
  }
}
