import { ApiNode } from "../../models/ApiNode";

export interface IHealthCheckService {
  checkNode(node: ApiNode): Promise<void>;
}
