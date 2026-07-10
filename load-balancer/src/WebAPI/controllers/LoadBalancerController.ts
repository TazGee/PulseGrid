import http, { IncomingMessage, ServerResponse } from "http";
import https from "https";
import { URL } from "url";
import { ApiResponseDto } from "../../Domain/DTOs/health/ApiResponseDto";
import { ApiNodeStatus } from "../../Domain/enums/ApiNodeStatus";
import { LoadBalancerApiHealthDto } from "../../Domain/DTOs/health/LoadBalancerApiHealthDto";
import { LoadBalancerHealthDto } from "../../Domain/DTOs/health/LoadBalancerHealthDto";
import { ILoadBalancerService } from "../../Domain/services/loadbalancer/ILoadBalancerService";
import { LoadBalancerConfig } from "../../Domain/types/LoadBalancerConfig";
import { ClientIpResolver } from "../../Services/loadbalancer/ClientIpResolver";

export class LoadBalancerController {
  public constructor(
    private readonly loadBalancerService: ILoadBalancerService,
    private readonly config: LoadBalancerConfig,
  ) {}

  public handleRequest(req: IncomingMessage, res: ServerResponse): void {
    if (this.handleLoadBalancerRoutes(req, res)) {
      return;
    }

    this.proxyRequest(req, res);
  }

  private handleLoadBalancerRoutes(
    req: IncomingMessage,
    res: ServerResponse,
  ): boolean {
    const path = (req.url ?? "/").split("?")[0];

    if (req.method === "OPTIONS") {
      this.writeJson(res, 204, {});
      return true;
    }

    if (req.method !== "GET") {
      return false;
    }

    if (
      path === "/" ||
      path === "/health" ||
      path === "/health/check" ||
      path === "/api/v1/health/load-balancer"
    ) {
      this.writeJson(
        res,
        200,
        new ApiResponseDto(
          true,
          new LoadBalancerHealthDto(
            this.loadBalancerService.getStrategy(),
            new Date(),
          ),
          "Load balancer is running",
        ),
      );

      return true;
    }

    if (path === "/api/v1/health/load-balancer/api") {
      this.writeJson(
        res,
        200,
        new ApiResponseDto(
          true,
          new LoadBalancerApiHealthDto(
            this.loadBalancerService.getStrategy(),
            this.loadBalancerService.getNodesSnapshot(),
            new Date(),
          ),
        ),
      );

      return true;
    }

    return false;
  }

  private proxyRequest(req: IncomingMessage, res: ServerResponse): void {
    const targetNode = this.loadBalancerService.selectNode(req);

    if (!targetNode) {
      this.writeJson(res, 503, {
        success: false,
        message: "No healthy API servers are available",
      });

      return;
    }

    targetNode.activeConnections++;

    let released = false;

    const releaseConnection = (): void => {
      if (released) {
        return;
      }

      released = true;

      targetNode.activeConnections = Math.max(
        0,
        targetNode.activeConnections - 1,
      );
    };

    const requestUrl = req.url ?? "/";

    if (!URL.canParse(requestUrl, targetNode.url)) {
      releaseConnection();

      this.writeJson(res, 400, {
        success: false,
        message: "Invalid request URL",
      });

      return;
    }

    const targetUrl = new URL(requestUrl, targetNode.url);
    const client = targetUrl.protocol === "https:" ? https : http;

    const proxyReq = client.request(
      targetUrl,
      {
        method: req.method,
        headers: {
          ...req.headers,
          host: targetUrl.host,
          "x-forwarded-for": ClientIpResolver.getClientIp(req),
          "x-forwarded-host": req.headers.host ?? "",
          "x-forwarded-proto": "http",
        },
        timeout: this.config.proxyRequestTimeoutMs,
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode ?? 500, proxyRes.headers);
        proxyRes.pipe(res);

        proxyRes.on("end", () => {
          targetNode.successfulOperations++;
          releaseConnection();
        });
      },
    );

    let failed = false;

    const failRequest = (statusCode: number, message: string): void => {
      if (failed) {
        return;
      }

      failed = true;

      targetNode.failedOperations++;
      targetNode.status = ApiNodeStatus.OFFLINE;

      releaseConnection();

      proxyReq.destroy();

      if (!res.headersSent) {
        this.writeJson(res, statusCode, {
          success: false,
          message,
        });

        return;
      }

      res.end();
    };

    proxyReq.on("timeout", (): void => {
      failRequest(504, `API server ${targetNode.name} request timed out`);
    });

    proxyReq.on("error", (): void => {
      failRequest(502, `API server ${targetNode.name} is not reachable`);
    });

    res.on("close", releaseConnection);

    req.pipe(proxyReq);
  }

  private writeJson(
    res: ServerResponse,
    statusCode: number,
    payload: object,
  ): void {
    res.writeHead(statusCode, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization",
    });

    if (statusCode === 204) {
      res.end();
      return;
    }

    res.end(JSON.stringify(payload));
  }
}
