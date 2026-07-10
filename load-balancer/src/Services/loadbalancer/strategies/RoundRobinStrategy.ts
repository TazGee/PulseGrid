import { IncomingMessage } from "http";
import { ApiNode } from "../../../Domain/models/ApiNode";
import { ILoadBalancingStrategyService } from "../../../Domain/services/loadbalancer/ILoadBalancingStrategyService";

export class RoundRobinStrategy implements ILoadBalancingStrategyService {
  private index = 0;

  public select(nodes: ApiNode[], _req: IncomingMessage): ApiNode {
    const node = nodes[this.index % nodes.length];
    this.index = (this.index + 1) % nodes.length;

    return node;
  }
}
