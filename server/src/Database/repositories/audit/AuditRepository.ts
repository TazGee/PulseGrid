import { RowDataPacket, ResultSetHeader } from "mysql2";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { AuditLog } from "../../../Domain/models/AuditLog";
import { AuditLogStatus } from "../../../Domain/enums/AuditLogStatus";
import {
  AuditLogFilters,
  IAuditRepository,
} from "../../../Domain/repositories/audit/IAuditRepository";

type SqlParam = string | number;

export class AuditRepository implements IAuditRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(row: RowDataPacket): AuditLog {
    return new AuditLog(
      Number(row.id),
      row.user_id === null ? null : Number(row.user_id),
      String(row.action),
      String(row.entity_type),
      row.entity_id === null ? null : Number(row.entity_id),
      row.description === null ? null : String(row.description),
      row.ip_address === null ? null : String(row.ip_address),
      row.status === AuditLogStatus.FAILED
        ? AuditLogStatus.FAILED
        : AuditLogStatus.SUCCESS,
      new Date(row.created_at),
    );
  }

  private buildWhere(filters: AuditLogFilters): {
    whereSql: string;
    params: SqlParam[];
  } {
    const conditions: string[] = [];
    const params: SqlParam[] = [];

    if (filters.userId) {
      conditions.push("user_id = ?");
      params.push(filters.userId);
    }

    if (filters.action?.trim()) {
      conditions.push("action LIKE ?");
      params.push(`%${filters.action.trim()}%`);
    }

    if (filters.entityType?.trim()) {
      conditions.push("entity_type = ?");
      params.push(filters.entityType.trim());
    }

    if (filters.status) {
      conditions.push("status = ?");
      params.push(filters.status);
    }

    return {
      whereSql: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
      params,
    };
  }

  async create(log: AuditLog): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO audit_logs
          (user_id, action, entity_type, entity_id, description, ip_address, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          log.userId,
          log.action,
          log.entityType,
          log.entityId,
          log.description,
          log.ipAddress,
          log.status,
        ],
      );

      return result.affectedRows > 0;
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("AuditRepository", "create failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async findAll(filters: AuditLogFilters): Promise<{ items: AuditLog[]; total: number }> {
    const res = await this.db.getReadConnection();
    if (!res) return { items: [], total: 0 };

    const page: number   = Math.max(Number(filters.page  ?? 1),  1);
    const limit: number  = Math.min(Math.max(Number(filters.limit ?? 20), 1), 100);
    const offset: number = (page - 1) * limit;
    const where = this.buildWhere(filters);

    try {
      const [countRows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS total
         FROM audit_logs
         ${where.whereSql}`,
        where.params,
      );

      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT *
         FROM audit_logs
         ${where.whereSql}
         ORDER BY created_at DESC, id DESC
         LIMIT ${limit} OFFSET ${offset}`,
        where.params,
      );

      return {
        items: rows.map((row) => this.map(row)),
        total: Number(countRows[0]?.total ?? 0),
      };
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("AuditRepository", "findAll failed", errorDetail);
      return { items: [], total: 0 };
    } finally {
      res.conn.release();
    }
  }

  async findById(id: number): Promise<AuditLog> {
    const res = await this.db.getReadConnection();
    if (!res) return new AuditLog();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT *
         FROM audit_logs
         WHERE id = ?`,
        [id],
      );

      return rows.length > 0 ? this.map(rows[0]) : new AuditLog();
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("AuditRepository", "findById failed", errorDetail);
      return new AuditLog();
    } finally {
      res.conn.release();
    }
  }
}
