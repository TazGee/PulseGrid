import { ResultSetHeader, RowDataPacket } from "mysql2";
import { IUserWatchlistRepository } from "../../../Domain/repositories/userwatchlists/IUserWatchlistRepository";
import { UserWatchlist } from "../../../Domain/models/UserWatchlist";
import { UserWatchlistResult } from "../../../Domain/models/UserWatchlistResult";
import { MatchStatus } from "../../../Domain/enums/MatchStatus";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export class UserWatchlistRepository implements IUserWatchlistRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(row: RowDataPacket): UserWatchlist {
    return new UserWatchlist(
      row.user_id,
      row.tournament_id,
      new Date(row.added_at),
    );
  }

  private mapResult(row: RowDataPacket): UserWatchlistResult {
    return new UserWatchlistResult(
      row.tournament_id,
      row.tournament_name,
      row.game_name,
      row.game_logo ?? null,
      row.match_id,
      row.round,
      row.status as MatchStatus,
      row.team1_id ?? null,
      row.team1_name ?? "",
      row.team1_logo ?? null,
      row.team1_score ?? null,
      row.team2_id ?? null,
      row.team2_name ?? "",
      row.team2_logo ?? null,
      row.team2_score ?? null,
      row.winner_team_id ?? null,
      row.winner_team_name ?? "",
      row.winner_team_logo ?? null,
      row.scheduled_at ? new Date(row.scheduled_at) : null,
      row.result_entered_at ? new Date(row.result_entered_at) : null,
    );
  }

  async findByUserId(userId: number): Promise<UserWatchlist[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT uw.user_id, uw.tournament_id, uw.added_at
         FROM user_watchlist uw
         INNER JOIN tournaments t ON t.id = uw.tournament_id
         WHERE uw.user_id = ?
         ORDER BY uw.added_at DESC, t.start_date ASC`,
        [userId],
      );

      return rows.map((row) => this.map(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("UserWatchlistRepository", "findByUserId failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async findLatestResultsByUserId(
    userId: number,
    limit: number,
  ): Promise<UserWatchlistResult[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    const safeLimit = Number.isInteger(limit) && limit > 0 ? Math.min(limit, 100) : 20;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT
           t.id AS tournament_id,
           t.name AS tournament_name,
           g.name AS game_name,
           g.logo AS game_logo,
           m.id AS match_id,
           m.round,
           m.status,
           m.team1_id,
           team1.name AS team1_name,
           team1.logo AS team1_logo,
           m.team1_score,
           m.team2_id,
           team2.name AS team2_name,
           team2.logo AS team2_logo,
           m.team2_score,
           m.winner_team_id,
           winner.name AS winner_team_name,
           winner.logo AS winner_team_logo,
           m.scheduled_at,
           m.updated_at AS result_entered_at
         FROM user_watchlist uw
         INNER JOIN tournaments t ON t.id = uw.tournament_id
         INNER JOIN games g ON g.id = t.game_id
         INNER JOIN matches m ON m.tournament_id = t.id
         LEFT JOIN teams team1 ON team1.id = m.team1_id
         LEFT JOIN teams team2 ON team2.id = m.team2_id
         LEFT JOIN teams winner ON winner.id = m.winner_team_id
         WHERE uw.user_id = ? AND m.status = ?
         ORDER BY m.updated_at DESC, m.id DESC
         LIMIT ${safeLimit}`,
        [userId, MatchStatus.COMPLETED],
      );

      return rows.map((row) => this.mapResult(row));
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
        "UserWatchlistRepository",
        "findLatestResultsByUserId failed",
        errorDetail,
      );
      return [];
    } finally {
      res.conn.release();
    }
  }

  async findLatestResultPerTournamentByUserId(
    userId: number,
  ): Promise<UserWatchlistResult[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `WITH ranked_results AS (
           SELECT
             t.id AS tournament_id,
             t.name AS tournament_name,
             g.name AS game_name,
             g.logo AS game_logo,
             m.id AS match_id,
             m.round,
             m.status,
             m.team1_id,
             team1.name AS team1_name,
             team1.logo AS team1_logo,
             m.team1_score,
             m.team2_id,
             team2.name AS team2_name,
             team2.logo AS team2_logo,
             m.team2_score,
             m.winner_team_id,
             winner.name AS winner_team_name,
             winner.logo AS winner_team_logo,
             m.scheduled_at,
             m.updated_at AS result_entered_at,
             ROW_NUMBER() OVER (
               PARTITION BY t.id
               ORDER BY m.updated_at DESC, m.id DESC
             ) AS rn
           FROM user_watchlist uw
           INNER JOIN tournaments t ON t.id = uw.tournament_id
           INNER JOIN games g ON g.id = t.game_id
           INNER JOIN matches m ON m.tournament_id = t.id
           LEFT JOIN teams team1 ON team1.id = m.team1_id
           LEFT JOIN teams team2 ON team2.id = m.team2_id
           LEFT JOIN teams winner ON winner.id = m.winner_team_id
           WHERE uw.user_id = ? AND m.status = ?
         )
         SELECT *
         FROM ranked_results
         WHERE rn = 1
         ORDER BY result_entered_at DESC, match_id DESC`,
        [userId, MatchStatus.COMPLETED],
      );

      return rows.map((row) => this.mapResult(row));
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
        "UserWatchlistRepository",
        "findLatestResultPerTournamentByUserId failed",
        errorDetail,
      );
      return [];
    } finally {
      res.conn.release();
    }
  }

  async isWatching(userId: number, tournamentId: number): Promise<boolean> {
    const res = await this.db.getReadConnection();
    if (!res) return false;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS count
         FROM user_watchlist
         WHERE user_id = ? AND tournament_id = ?`,
        [userId, tournamentId],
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
      this.logger.error("UserWatchlistRepository", "isWatching failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async add(entry: UserWatchlist): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO user_watchlist (user_id, tournament_id)
         VALUES (?, ?)`,
        [entry.userId, entry.tournamentId],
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
      this.logger.error("UserWatchlistRepository", "add failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async remove(userId: number, tournamentId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM user_watchlist
         WHERE user_id = ? AND tournament_id = ?`,
        [userId, tournamentId],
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
      this.logger.error("UserWatchlistRepository", "remove failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }
}
