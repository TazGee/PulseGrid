import { RowDataPacket, ResultSetHeader } from "mysql2";
import { IUserRepository } from "../../../Domain/repositories/users/IUserRepository";
import { User } from "../../../Domain/models/User";
import { UserRole } from "../../../Domain/enums/UserRole";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export class UserRepository implements IUserRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(r: RowDataPacket): User {
    return new User(
      r.id,
      r.username,
      r.name,
      r.email,
      r.role as UserRole,
      r.password_hash,
      r.profile_picture ?? null,
      r.is_active ?? 1,
    );
  }

  async create(user: User): Promise<User> {
    const res = await this.db.getWriteConnection();
    if (!res) return new User();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO users (username, name, email, password_hash, role, profile_picture, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          user.username,
          user.name,
          user.email,
          user.passwordHash,
          user.role,
          user.profilePicture,
          user.isActive,
        ],
      );

      if (result.insertId === 0) return new User();

      return new User(
        result.insertId,
        user.username,
        user.name,
        user.email,
        user.role,
        user.passwordHash,
        user.profilePicture,
        user.isActive,
      );
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("UserRepository", "create failed", errorDetail);
      return new User();
    } finally {
      res.conn.release();
    }
  }

  async findById(id: number): Promise<User> {
    const res = await this.db.getReadConnection();
    if (!res) return new User();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM users WHERE id = ?`,
        [id],
      );

      return rows.length > 0 ? this.map(rows[0]) : new User();
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("UserRepository", "findById failed", errorDetail);
      return new User();
    } finally {
      res.conn.release();
    }
  }

  async findByUsername(username: string): Promise<User> {
    const res = await this.db.getReadConnection();
    if (!res) return new User();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM users WHERE username = ?`,
        [username],
      );

      return rows.length > 0 ? this.map(rows[0]) : new User();
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("UserRepository", "findByUsername failed", errorDetail);
      return new User();
    } finally {
      res.conn.release();
    }
  }

  async findByEmail(email: string): Promise<User> {
    const res = await this.db.getReadConnection();
    if (!res) return new User();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM users WHERE email = ?`,
        [email],
      );

      return rows.length > 0 ? this.map(rows[0]) : new User();
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("UserRepository", "findByEmail failed", errorDetail);
      return new User();
    } finally {
      res.conn.release();
    }
  }

  async findAll(): Promise<User[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM users ORDER BY id ASC`,
      );

      return rows.map((r) => this.map(r));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("UserRepository", "findAll failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async update(user: User): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE users SET
         username = ?, name = ?, email = ?, role = ?, profile_picture = ?, is_active = ?
         WHERE id = ?`,
        [
          user.username,
          user.name,
          user.email,
          user.role,
          user.profilePicture,
          user.isActive,
          user.id,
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
      this.logger.error("UserRepository", "update failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async updateRole(id: number, role: UserRole): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE users SET role = ? WHERE id = ?`,
        [role, id],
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
      this.logger.error("UserRepository", "updateRole failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async deactivate(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE users SET is_active = 0 WHERE id = ?`,
        [id],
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
      this.logger.error("UserRepository", "deactivate failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async exists(id: number): Promise<boolean> {
    const res = await this.db.getReadConnection();
    if (!res) return false;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) as cnt FROM users WHERE id = ?`,
        [id],
      );

      return (rows[0]?.cnt ?? 0) > 0;
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("UserRepository", "exists failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }
}
