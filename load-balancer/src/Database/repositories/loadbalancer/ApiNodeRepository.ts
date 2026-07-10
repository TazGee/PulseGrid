import { ApiNode } from "../../../Domain/models/ApiNode";
import { ApiNodeStatus } from "../../../Domain/enums/ApiNodeStatus";
import { IApiNodeRepository } from "../../../Domain/repositories/loadbalancer/IApiNodeRepository";

export class ApiNodeRepository implements IApiNodeRepository {
  public constructor(private readonly nodes: ApiNode[]) {}

  public getAll(): ApiNode[] {
    return this.nodes;
  }

  public getAvailable(): ApiNode[] {
    const healthyNodes = this.nodes.filter(
      (node) => node.status === ApiNodeStatus.HEALTHY,
    );

    if (healthyNodes.length > 0) {
      return healthyNodes;
    }

    return this.nodes.filter(
      (node) => node.status === ApiNodeStatus.DEGRADED,
    );
  }
}
