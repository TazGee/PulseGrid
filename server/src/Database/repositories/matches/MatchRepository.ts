import { RowDataPacket, ResultSetHeader } from "mysql2";
import { IMatchRepository } from "../../../Domain/repositories/matches/IMatchRepository";
import { Match } from "../../../Domain/models/Match";
import { MatchPlayer } from "../../../Domain/models/MatchPlayer";
import { MatchStatus } from "../../../Domain/enums/MatchStatus";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export class MatchRepository implements IMatchRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private mapMatch(row: RowDataPacket): Match {
    return new Match(
      row.id,
      row.tournament_id,
      row.team1_id ?? null,
      row.team2_id ?? null,
      row.winner_team_id ?? null,
      row.team1_score ?? null,
      row.team2_score ?? null,
      row.round,
      row.status as MatchStatus,
      row.scheduled_at ? new Date(row.scheduled_at) : null,
    );
  }

  private mapPlayer(row: RowDataPacket): MatchPlayer {
    return new MatchPlayer(
      row.user_id,
      row.match_id,
      row.team_id,
      row.performance_notes ?? null,
    );
  }

  async findById(id: number): Promise<Match> {
    const res = await this.db.getReadConnection();
    if (!res) return new Match();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM matches WHERE id = ?`,
        [id],
      );

      return rows.length > 0 ? this.mapMatch(rows[0]) : new Match();
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("MatchRepository", "findById failed", errorDetail);
      return new Match();
    } finally {
      res.conn.release();
    }
  }

  async findByTournament(tournamentId: number): Promise<Match[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM matches
         WHERE tournament_id = ?
         ORDER BY round ASC, id ASC`,
        [tournamentId],
      );

      return rows.map((row) => this.mapMatch(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("MatchRepository", "findByTournament failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async findByTeam(teamId: number): Promise<Match[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM matches
         WHERE team1_id = ? OR team2_id = ?
         ORDER BY scheduled_at DESC, id DESC`,
        [teamId, teamId],
      );

      return rows.map((row) => this.mapMatch(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("MatchRepository", "findByTeam failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async create(match: Match): Promise<Match> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Match();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO matches
         (tournament_id, team1_id, team2_id, round, status, scheduled_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          match.tournamentId,
          match.team1Id,
          match.team2Id,
          match.round,
          match.status,
          match.scheduledAt,
        ],
      );

      if (result.insertId === 0) {
        return new Match();
      }

      return new Match(
        result.insertId,
        match.tournamentId,
        match.team1Id,
        match.team2Id,
        null,
        null,
        null,
        match.round,
        match.status,
        match.scheduledAt,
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
      this.logger.error("MatchRepository", "create failed", errorDetail);
      return new Match();
    } finally {
      res.conn.release();
    }
  }

  async updateResult(
    matchId: number,
    team1Score: number,
    team2Score: number,
    winnerTeamId: number,
  ): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE matches
         SET team1_score = ?, team2_score = ?, winner_team_id = ?, status = ?
         WHERE id = ?`,
        [team1Score, team2Score, winnerTeamId, MatchStatus.COMPLETED, matchId],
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
      this.logger.error("MatchRepository", "updateResult failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async updateStatus(matchId: number, status: MatchStatus): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE matches SET status = ? WHERE id = ?`,
        [status, matchId],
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
      this.logger.error("MatchRepository", "updateStatus failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async delete(matchId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM matches WHERE id = ?`,
        [matchId],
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
      this.logger.error("MatchRepository", "delete failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async findPlayers(matchId: number): Promise<MatchPlayer[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM match_players
         WHERE match_id = ?
         ORDER BY team_id ASC, user_id ASC`,
        [matchId],
      );

      return rows.map((row) => this.mapPlayer(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("MatchRepository", "findPlayers failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async addPlayer(player: MatchPlayer): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO match_players (user_id, match_id, team_id, performance_notes)
         VALUES (?, ?, ?, ?)`,
        [player.userId, player.matchId, player.teamId, player.performanceNotes],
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
      this.logger.error("MatchRepository", "addPlayer failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async removePlayer(matchId: number, userId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM match_players WHERE match_id = ? AND user_id = ?`,
        [matchId, userId],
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
      this.logger.error("MatchRepository", "removePlayer failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async updatePerformanceNotes(
    matchId: number,
    userId: number,
    notes: string | null,
  ): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE match_players
         SET performance_notes = ?
         WHERE match_id = ? AND user_id = ?`,
        [notes, matchId, userId],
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
      this.logger.error("MatchRepository", "updatePerformanceNotes failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }
}
