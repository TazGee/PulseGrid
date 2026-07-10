import { RowDataPacket, ResultSetHeader } from "mysql2";
import { ITournamentRepository } from "../../../Domain/repositories/tournaments/ITournamentRepository";
import { Tournament } from "../../../Domain/models/Tournament";
import { TournamentRegistration } from "../../../Domain/models/TournamentRegistration";
import { TournamentFormat } from "../../../Domain/enums/TournamentFormat";
import { TournamentStatus } from "../../../Domain/enums/TournamentStatus";
import { RegistrationStatus } from "../../../Domain/enums/RegistrationStatus";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export class TournamentRepository implements ITournamentRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private mapTournament(row: RowDataPacket): Tournament {
    return new Tournament(
      row.id,
      row.game_id,
      row.name,
      row.format as TournamentFormat,
      row.status as TournamentStatus,
      row.max_teams,
      new Date(row.registration_deadline),
      row.prize_pool,
      new Date(row.start_date),
      row.created_by,
    );
  }

  private mapRegistration(row: RowDataPacket): TournamentRegistration {
    return new TournamentRegistration(
      row.team_id,
      row.tournament_id,
      new Date(row.registered_at),
      row.status as RegistrationStatus,
      row.seed ?? null,
    );
  }

  async findAll(
    status?: TournamentStatus,
    gameId?: number,
    format?: TournamentFormat,
  ): Promise<Tournament[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const conditions: string[] = [];
      const params: (TournamentStatus | TournamentFormat | number)[] = [];

      if (status) {
        conditions.push("status = ?");
        params.push(status);
      }

      if (gameId) {
        conditions.push("game_id = ?");
        params.push(gameId);
      }

      if (format) {
        conditions.push("format = ?");
        params.push(format);
      }

      const where =
        conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM tournaments ${where} ORDER BY start_date ASC, id ASC`,
        params,
      );

      return rows.map((row) => this.mapTournament(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TournamentRepository", "findAll failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async findById(id: number): Promise<Tournament> {
    const res = await this.db.getReadConnection();
    if (!res) return new Tournament();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM tournaments WHERE id = ?`,
        [id],
      );

      return rows.length > 0 ? this.mapTournament(rows[0]) : new Tournament();
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TournamentRepository", "findById failed", errorDetail);
      return new Tournament();
    } finally {
      res.conn.release();
    }
  }

  async create(tournament: Tournament): Promise<Tournament> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Tournament();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO tournaments
         (name, game_id, created_by, format, max_teams, start_date, registration_deadline, prize_pool, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tournament.name,
          tournament.gameId,
          tournament.createdBy,
          tournament.format,
          tournament.maxTeams,
          tournament.startDate,
          tournament.registrationDeadline,
          tournament.prizePool,
          tournament.status,
        ],
      );

      if (result.insertId === 0) {
        return new Tournament();
      }

      return new Tournament(
        result.insertId,
        tournament.gameId,
        tournament.name,
        tournament.format,
        tournament.status,
        tournament.maxTeams,
        tournament.registrationDeadline,
        tournament.prizePool,
        tournament.startDate,
        tournament.createdBy,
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
      this.logger.error("TournamentRepository", "create failed", errorDetail);
      return new Tournament();
    } finally {
      res.conn.release();
    }
  }

  async update(tournament: Tournament): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE tournaments
         SET name = ?, game_id = ?, format = ?, max_teams = ?,
             start_date = ?, registration_deadline = ?, prize_pool = ?
         WHERE id = ?`,
        [
          tournament.name,
          tournament.gameId,
          tournament.format,
          tournament.maxTeams,
          tournament.startDate,
          tournament.registrationDeadline,
          tournament.prizePool,
          tournament.id,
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
      this.logger.error("TournamentRepository", "update failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async delete(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM tournaments WHERE id = ?`,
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
      this.logger.error("TournamentRepository", "delete failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async updateStatus(id: number, status: TournamentStatus): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE tournaments SET status = ? WHERE id = ?`,
        [status, id],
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
      this.logger.error("TournamentRepository", "updateStatus failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async findRegistrations(
    tournamentId: number,
  ): Promise<TournamentRegistration[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM tournament_registrations
         WHERE tournament_id = ?
         ORDER BY registered_at ASC`,
        [tournamentId],
      );

      return rows.map((row) => this.mapRegistration(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TournamentRepository", "findRegistrations failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async findRegistrationsByTeam(
    teamId: number,
  ): Promise<TournamentRegistration[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM tournament_registrations
         WHERE team_id = ?
         ORDER BY registered_at DESC`,
        [teamId],
      );

      return rows.map((row) => this.mapRegistration(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error(
        "TournamentRepository",
        "findRegistrationsByTeam failed",
        errorDetail,
      );
      return [];
    } finally {
      res.conn.release();
    }
  }

  async register(registration: TournamentRegistration): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO tournament_registrations
         (team_id, tournament_id, registered_at, status, seed)
         VALUES (?, ?, NOW(), ?, ?)`,
        [
          registration.teamId,
          registration.tournamentId,
          registration.status,
          registration.seed,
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
      this.logger.error("TournamentRepository", "register failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async unregister(teamId: number, tournamentId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM tournament_registrations
         WHERE team_id = ? AND tournament_id = ?`,
        [teamId, tournamentId],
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
      this.logger.error("TournamentRepository", "unregister failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async updateRegistrationStatus(
    teamId: number,
    tournamentId: number,
    status: RegistrationStatus,
  ): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE tournament_registrations
         SET status = ?
         WHERE team_id = ? AND tournament_id = ?`,
        [status, teamId, tournamentId],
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
      this.logger.error(
        "TournamentRepository",
        "updateRegistrationStatus failed",
        errorDetail,
      );
      return false;
    } finally {
      res.conn.release();
    }
  }

  async updateSeed(
    teamId: number,
    tournamentId: number,
    seed: number,
  ): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE tournament_registrations
         SET seed = ?
         WHERE team_id = ? AND tournament_id = ?`,
        [seed, teamId, tournamentId],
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
      this.logger.error("TournamentRepository", "updateSeed failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async isRegistered(teamId: number, tournamentId: number): Promise<boolean> {
    const res = await this.db.getReadConnection();
    if (!res) return false;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS count
         FROM tournament_registrations
         WHERE team_id = ? AND tournament_id = ?`,
        [teamId, tournamentId],
      );

      return Number(rows[0]?.count ?? 0) > 0;
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TournamentRepository", "isRegistered failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async countRegistrations(tournamentId: number): Promise<number> {
    const res = await this.db.getReadConnection();
    if (!res) return 0;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS count
         FROM tournament_registrations
         WHERE tournament_id = ? AND status <> ?`,
        [tournamentId, RegistrationStatus.DISQUALIFIED],
      );

      return Number(rows[0]?.count ?? 0);
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TournamentRepository", "countRegistrations failed", errorDetail);
      return 0;
    } finally {
      res.conn.release();
    }
  }
}
