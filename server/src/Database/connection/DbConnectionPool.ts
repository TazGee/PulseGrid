import mysql, { Pool, PoolConnection } from "mysql2/promise";
import dotenv from "dotenv";
import { DbNode, DbNodeRole } from "../../Domain/models/DbNode";
import { NodeStatus } from "../../Domain/enums/NodeStatus";
import {
  HEALTH_CHECK_TIMEOUT,
  HEALTH_CHECK_INTERVAL_MS,
} from "../../Domain/constants/Constants";
import { ILoggerService } from "../../Domain/services/logger/ILoggerService";

dotenv.config();

type DbOperationType = "read" | "write" | "health";

interface NodeInfo {
  name: string;
  role: DbNodeRole;
  pool: Pool;
  node: DbNode;
}

interface ConnectionResult {
  conn: PoolConnection;
  nodeName: string;
}

function env(name: string, fallback: string): string {
  return process.env[name] ?? fallback;
}

function envInt(name: string, fallback: number): number {
  const value = parseInt(process.env[name] ?? "", 10);

  return Number.isNaN(value) ? fallback : value;
}

const DB_NAME = env("DB_NAME", "pulse_grid_db");
const DB_USER = env("DB_USER", "root");
const DB_PASSWORD = env("DB_PASSWORD", "root1234");

const DB_CONNECTION_LIMIT = envInt("DB_CONNECTION_LIMIT", 10);

const DB_HEALTH_CHECK_INTERVAL_MS = envInt(
  "DB_HEALTH_INTERVAL_MS",
  envInt("DB_HEALTH_CHECK_INTERVAL_MS", HEALTH_CHECK_INTERVAL_MS),
);

const DB_DEGRADED_THRESHOLD_MS = envInt("DB_DEGRADED_THRESHOLD_MS", 500);

function createMysqlPool(
  host: string,
  port: number,
  user: string,
  password: string,
  database: string,
): Pool {
  return mysql.createPool({
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: DB_CONNECTION_LIMIT,
    connectTimeout: HEALTH_CHECK_TIMEOUT,
  });
}

export class DbManager {
  private readonly master: NodeInfo;
  private readonly slaves: NodeInfo[];

  private healthTimer: NodeJS.Timeout | null = null;
  private slaveRoundRobinIndex = 0;

  public constructor(private readonly logger: ILoggerService) {
    const masterHost = env("DB_MASTER_HOST", "localhost");
    const masterPort = envInt("DB_MASTER_PORT", 3306);
    const masterUser = env("DB_MASTER_USER", DB_USER);
    const masterPassword = env("DB_MASTER_PASSWORD", DB_PASSWORD);
    const masterDatabase = env("DB_MASTER_NAME", DB_NAME);

    const slave1Host = env("DB_SLAVE1_HOST", "localhost");
    const slave1Port = envInt("DB_SLAVE1_PORT", 3307);
    const slave1User = env("DB_SLAVE1_USER", DB_USER);
    const slave1Password = env("DB_SLAVE1_PASSWORD", DB_PASSWORD);
    const slave1Database = env("DB_SLAVE1_NAME", DB_NAME);

    const slave2Host = env("DB_SLAVE2_HOST", "localhost");
    const slave2Port = envInt("DB_SLAVE2_PORT", 3308);
    const slave2User = env("DB_SLAVE2_USER", DB_USER);
    const slave2Password = env("DB_SLAVE2_PASSWORD", DB_PASSWORD);
    const slave2Database = env("DB_SLAVE2_NAME", DB_NAME);

    this.master = {
      name: "master",
      role: "master",
      pool: createMysqlPool(
        masterHost,
        masterPort,
        masterUser,
        masterPassword,
        masterDatabase,
      ),
      node: new DbNode("master", masterHost, masterPort, "master"),
    };

    this.slaves = [
      {
        name: "slave1",
        role: "slave",
        pool: createMysqlPool(
          slave1Host,
          slave1Port,
          slave1User,
          slave1Password,
          slave1Database,
        ),
        node: new DbNode("slave1", slave1Host, slave1Port, "slave"),
      },
      {
        name: "slave2",
        role: "slave",
        pool: createMysqlPool(
          slave2Host,
          slave2Port,
          slave2User,
          slave2Password,
          slave2Database,
        ),
        node: new DbNode("slave2", slave2Host, slave2Port, "slave"),
      },
    ];
  }

  public async init(): Promise<void> {
    await this.runHealthCheck();

    this.healthTimer = setInterval(
      () => void this.runHealthCheck(),
      DB_HEALTH_CHECK_INTERVAL_MS,
    );
  }

  public async runHealthCheck(): Promise<void> {
    const nodes = [this.master, ...this.slaves];

    await Promise.all(nodes.map((node) => this.checkNode(node)));

    this.logger.info(
      "DB",
      nodes.map((node) => `${node.name}=${node.node.status}`).join(" | "),
    );
  }

  public async getWriteConnection(): Promise<ConnectionResult | undefined> {
    if (this.master.node.status === NodeStatus.OFFLINE) {
      this.registerFailure(this.master, "write");

      this.logger.error(
        "DB",
        "Master is OFFLINE — write operation is not possible",
      );

      return undefined;
    }

    return this.tryGetConnection(this.master, "write");
  }

  public async getReadConnection(): Promise<ConnectionResult | undefined> {
    const availableSlaves = this.getAvailableSlaves();

    for (let attempt = 0; attempt < availableSlaves.length; attempt++) {
      const index = this.slaveRoundRobinIndex % availableSlaves.length;
      const slave = availableSlaves[index];

      this.slaveRoundRobinIndex =
        (this.slaveRoundRobinIndex + 1) % availableSlaves.length;

      const result = await this.tryGetConnection(slave, "read");

      if (result) {
        return result;
      }
    }

    this.logger.warn(
      "DB",
      "No healthy Slave node is available — falling back to Master for read",
    );

    if (this.master.node.status === NodeStatus.OFFLINE) {
      this.registerFailure(this.master, "read");

      this.logger.error(
        "DB",
        "Master is also OFFLINE — read operation is not possible",
      );

      return undefined;
    }

    return this.tryGetConnection(this.master, "read");
  }

  public getNodes(): DbNode[] {
    return [this.master.node, ...this.slaves.map((slave) => slave.node)];
  }

  public getSlaveRrIndex(): number {
    return this.slaveRoundRobinIndex;
  }

  public stop(): void {
    if (this.healthTimer) {
      clearInterval(this.healthTimer);
      this.healthTimer = null;
    }
  }

  private getAvailableSlaves(): NodeInfo[] {
    const healthySlaves = this.slaves.filter(
      (slave) => slave.node.status === NodeStatus.HEALTHY,
    );

    if (healthySlaves.length > 0) {
      return healthySlaves;
    }

    return this.slaves.filter(
      (slave) => slave.node.status === NodeStatus.DEGRADED,
    );
  }

  private async tryGetConnection(
    info: NodeInfo,
    operation: Exclude<DbOperationType, "health">,
  ): Promise<ConnectionResult | undefined> {
    if (info.node.status === NodeStatus.OFFLINE) {
      this.registerFailure(info, operation);

      this.logger.warn(
        "DB",
        `Skipping ${info.name} because it is OFFLINE`,
      );

      return undefined;
    }

    try {
      const conn = await info.pool.getConnection();

      this.registerSuccess(info, operation);

      this.logger.debug(
        "DB",
        `${operation.toUpperCase()} connection selected: ${info.name}`,
      );

      return {
        conn,
        nodeName: info.name,
      };
    } catch (err) {
      info.node.status = NodeStatus.OFFLINE;
      info.node.lastCheck = new Date();
      info.node.responseTimeMs = null;

      this.registerFailure(info, operation);

      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : undefined;
      this.logger.error(
        "DB",
        `Failed to get ${operation} connection from ${info.name}`,
        errorDetail,
      );

      return undefined;
    }
  }

  private async checkNode(info: NodeInfo): Promise<void> {
    const startedAt = Date.now();
    let conn: PoolConnection | null = null;

    try {
      conn = await info.pool.getConnection();
      await conn.query("SELECT 1");

      const responseTimeMs = Date.now() - startedAt;

      info.node.status =
        responseTimeMs > DB_DEGRADED_THRESHOLD_MS
          ? NodeStatus.DEGRADED
          : NodeStatus.HEALTHY;

      info.node.responseTimeMs = responseTimeMs;
      info.node.lastCheck = new Date();
    } catch (err) {
      info.node.status = NodeStatus.OFFLINE;
      info.node.responseTimeMs = null;
      info.node.lastCheck = new Date();

      this.registerFailure(info, "health");

      this.logger.warn(
        "DB",
        `Node ${info.name} failed health check`,
      );
    } finally {
      if (conn) {
        conn.release();
      }
    }
  }

  private registerSuccess(
    info: NodeInfo,
    operation: Exclude<DbOperationType, "health">,
  ): void {
    info.node.successfulOperations++;

    if (operation === "read") {
      info.node.successfulReads++;
      return;
    }

    info.node.successfulWrites++;
  }

  private registerFailure(info: NodeInfo, operation: DbOperationType): void {
    info.node.failedOperations++;

    if (operation === "read") {
      info.node.failedReads++;
      return;
    }

    if (operation === "write") {
      info.node.failedWrites++;
    }
  }
}
