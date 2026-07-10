import { ApiNode } from "../../models/ApiNode";

export interface IApiNodeRepository {
  getAll(): ApiNode[];
  getAvailable(): ApiNode[];
}
