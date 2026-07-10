import { URL } from "url";
import { ApiNode } from "../../Domain/models/ApiNode";

export class ApiNodeFactory {
  public createFromTargets(rawTargets: string): ApiNode[] {
    const targets = rawTargets
      .split(",")
      .map((target) => target.trim())
      .filter(Boolean);

    const nodes: ApiNode[] = [];

    targets.forEach((target) => {
      const [rawUrl, rawWeight] = target
        .split("|")
        .map((part) => part.trim());

      if (!URL.canParse(rawUrl)) {
        return;
      }

      const url = new URL(rawUrl);
      const weight = Math.max(1, parseInt(rawWeight ?? "1", 10) || 1);

      nodes.push(new ApiNode(`api-${nodes.length + 1}`, url, weight));
    });

    return nodes;
  }
}