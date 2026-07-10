import { IncomingMessage } from "http";
import { ApiNode } from "../../../Domain/models/ApiNode";
import { ILoadBalancingStrategyService } from "../../../Domain/services/loadbalancer/ILoadBalancingStrategyService";

export class WeightedRoundRobinStrategy implements ILoadBalancingStrategyService {
  private index = 0;

  public select(nodes: ApiNode[], _req: IncomingMessage): ApiNode {
    const weightedNodes = nodes.flatMap((node) =>
      Array.from({ length: node.weight }, () => node),
    );

    const node = weightedNodes[this.index % weightedNodes.length];
    this.index = (this.index + 1) % weightedNodes.length;

    return node;
  }
}
