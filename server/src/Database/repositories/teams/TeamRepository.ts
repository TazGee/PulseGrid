import { RowDataPacket, ResultSetHeader } from "mysql2";
import { ITeamRepository } from "../../../Domain/repositories/teams/ITeamRepository";
import { Team } from "../../../Domain/models/Team";
import { TeamMember } from "../../../Domain/models/TeamMember";
import { TeamInvitation } from "../../../Domain/models/TeamInvitation";
import { TeamInvitationStatus } from "../../../Domain/enums/TeamInvitationStatus";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export class TeamRepository implements ITeamRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private mapTeam(row: RowDataPacket): Team {
    return new Team(
      row.id,
      row.name,
      row.tag,
      row.captain_id,
      row.logo ?? null,
      row.description ?? null,
    );
  }

  private mapMember(row: RowDataPacket): TeamMember {
    return new TeamMember(
      row.team_id,
      row.user_id,
      row.username,
      row.name,
      row.role as "captain" | "member",
      row.joined_at ?? null,
      row.profile_picture ?? null,
    );
  }

  private mapInvitation(row: RowDataPacket): TeamInvitation {
    return new TeamInvitation(
      row.id,
      row.team_id,
      row.invited_user_id,
      row.invited_by_user_id,
      row.status as TeamInvitationStatus,
      new Date(row.created_at),
      row.responded_at ? new Date(row.responded_at) : null,
    );
  }

  async findById(id: number): Promise<Team> {
    const res = await this.db.getReadConnection();
    if (!res) return new Team();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM teams WHERE id = ?`,
        [id],
      );

      return rows.length > 0 ? this.mapTeam(rows[0]) : new Team();
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TeamRepository", "findById failed", errorDetail);
      return new Team();
    } finally {
      res.conn.release();
    }
  }

  async findByUserId(userId: number): Promise<Team[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT t.*
         FROM teams t
         INNER JOIN team_members tm ON tm.team_id = t.id
         WHERE tm.user_id = ?
         ORDER BY t.id ASC`,
        [userId],
      );

      return rows.map((row) => this.mapTeam(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TeamRepository", "findByUserId failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async findMembers(teamId: number): Promise<TeamMember[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT tm.team_id, tm.user_id, tm.role, tm.joined_at,
                u.username, u.name, u.profile_picture
         FROM team_members tm
         INNER JOIN users u ON u.id = tm.user_id
         WHERE tm.team_id = ?
         ORDER BY tm.role ASC, tm.joined_at ASC`,
        [teamId],
      );

      return rows.map((row) => this.mapMember(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TeamRepository", "findMembers failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async create(team: Team): Promise<Team> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Team();

    try {
      await res.conn.beginTransaction();

      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO teams (name, tag, captain_id, logo, description)
         VALUES (?, ?, ?, ?, ?)`,
        [team.name, team.tag, team.captainId, team.logo, team.description],
      );

      if (result.insertId === 0) {
        await res.conn.rollback();
        return new Team();
      }

      await res.conn.execute<ResultSetHeader>(
        `INSERT INTO team_members (team_id, user_id, role)
         VALUES (?, ?, 'captain')`,
        [result.insertId, team.captainId],
      );

      await res.conn.commit();

      return new Team(
        result.insertId,
        team.name,
        team.tag,
        team.captainId,
        team.logo,
        team.description,
      );
    } catch (err) {
      await res.conn.rollback().catch(() => undefined);
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TeamRepository", "create failed", errorDetail);
      return new Team();
    } finally {
      res.conn.release();
    }
  }

  async update(team: Team): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE teams
         SET name = ?, tag = ?, logo = ?, description = ?
         WHERE id = ?`,
        [team.name, team.tag, team.logo, team.description, team.id],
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
      this.logger.error("TeamRepository", "update failed", errorDetail);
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
        `DELETE FROM teams WHERE id = ?`,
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
      this.logger.error("TeamRepository", "delete failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async isCaptain(teamId: number, userId: number): Promise<boolean> {
    const res = await this.db.getReadConnection();
    if (!res) return false;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS count
         FROM teams
         WHERE id = ? AND captain_id = ?`,
        [teamId, userId],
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
      this.logger.error("TeamRepository", "isCaptain failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async isMember(teamId: number, userId: number): Promise<boolean> {
    const res = await this.db.getReadConnection();
    if (!res) return false;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS count
         FROM team_members
         WHERE team_id = ? AND user_id = ?`,
        [teamId, userId],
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
      this.logger.error("TeamRepository", "isMember failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async addMember(teamId: number, userId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO team_members (team_id, user_id, role)
         VALUES (?, ?, 'member')`,
        [teamId, userId],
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
      this.logger.error("TeamRepository", "addMember failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async removeMember(teamId: number, userId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM team_members
         WHERE team_id = ? AND user_id = ? AND role <> 'captain'`,
        [teamId, userId],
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
      this.logger.error("TeamRepository", "removeMember failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async findPendingInvitation(
    teamId: number,
    invitedUserId: number,
  ): Promise<TeamInvitation> {
    const res = await this.db.getReadConnection();
    if (!res) return new TeamInvitation();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT *
         FROM team_invitations
         WHERE team_id = ? AND invited_user_id = ? AND status = ?
         ORDER BY created_at DESC
         LIMIT 1`,
        [teamId, invitedUserId, TeamInvitationStatus.PENDING],
      );

      return rows.length > 0 ? this.mapInvitation(rows[0]) : new TeamInvitation();
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TeamRepository", "findPendingInvitation failed", errorDetail);
      return new TeamInvitation();
    } finally {
      res.conn.release();
    }
  }

  async findInvitationsForUser(userId: number): Promise<TeamInvitation[]> {
    const res = await this.db.getReadConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT *
         FROM team_invitations
         WHERE invited_user_id = ?
         ORDER BY created_at DESC`,
        [userId],
      );

      return rows.map((row) => this.mapInvitation(row));
    } catch (err) {
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TeamRepository", "findInvitationsForUser failed", errorDetail);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async createInvitation(
    teamId: number,
    invitedUserId: number,
    invitedByUserId: number,
  ): Promise<TeamInvitation> {
    const res = await this.db.getWriteConnection();
    if (!res) return new TeamInvitation();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO team_invitations
         (team_id, invited_user_id, invited_by_user_id, status)
         VALUES (?, ?, ?, ?)`,
        [teamId, invitedUserId, invitedByUserId, TeamInvitationStatus.PENDING],
      );

      if (result.insertId === 0) {
        return new TeamInvitation();
      }

      return new TeamInvitation(
        result.insertId,
        teamId,
        invitedUserId,
        invitedByUserId,
        TeamInvitationStatus.PENDING,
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
      this.logger.error("TeamRepository", "createInvitation failed", errorDetail);
      return new TeamInvitation();
    } finally {
      res.conn.release();
    }
  }

  async updateInvitationStatus(
    invitationId: number,
    status: TeamInvitationStatus,
  ): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE team_invitations
         SET status = ?, responded_at = CURRENT_TIMESTAMP
         WHERE id = ? AND status = ?`,
        [status, invitationId, TeamInvitationStatus.PENDING],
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
      this.logger.error("TeamRepository", "updateInvitationStatus failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async acceptInvitation(
    invitationId: number,
    teamId: number,
    invitedUserId: number,
  ): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      await res.conn.beginTransaction();

      const [invitationUpdate] = await res.conn.execute<ResultSetHeader>(
        `UPDATE team_invitations
         SET status = ?, responded_at = CURRENT_TIMESTAMP
         WHERE id = ?
           AND team_id = ?
           AND invited_user_id = ?
           AND status = ?`,
        [
          TeamInvitationStatus.ACCEPTED,
          invitationId,
          teamId,
          invitedUserId,
          TeamInvitationStatus.PENDING,
        ],
      );

      if (invitationUpdate.affectedRows === 0) {
        await res.conn.rollback();
        return false;
      }

      await res.conn.execute<ResultSetHeader>(
        `INSERT INTO team_members (team_id, user_id, role)
         VALUES (?, ?, 'member')`,
        [teamId, invitedUserId],
      );

      await res.conn.commit();
      return true;
    } catch (err) {
      await res.conn.rollback().catch(() => undefined);
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TeamRepository", "acceptInvitation failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async transferCaptain(teamId: number, newCaptainId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      await res.conn.beginTransaction();

      const [memberUpdate] = await res.conn.execute<ResultSetHeader>(
        `UPDATE team_members
         SET role = 'captain'
         WHERE team_id = ? AND user_id = ?`,
        [teamId, newCaptainId],
      );

      if (memberUpdate.affectedRows === 0) {
        await res.conn.rollback();
        return false;
      }

      await res.conn.execute<ResultSetHeader>(
        `UPDATE team_members
         SET role = 'member'
         WHERE team_id = ? AND user_id <> ?`,
        [teamId, newCaptainId],
      );

      const [teamUpdate] = await res.conn.execute<ResultSetHeader>(
        `UPDATE teams
         SET captain_id = ?
         WHERE id = ?`,
        [newCaptainId, teamId],
      );

      if (teamUpdate.affectedRows === 0) {
        await res.conn.rollback();
        return false;
      }

      await res.conn.commit();
      return true;
    } catch (err) {
      await res.conn.rollback().catch(() => undefined);
      const errorDetail =
        err instanceof Error ||
        typeof err === "object" ||
        typeof err === "string" ||
        typeof err === "number" ||
        typeof err === "boolean"
          ? err
          : null;
      this.logger.error("TeamRepository", "transferCaptain failed", errorDetail);
      return false;
    } finally {
      res.conn.release();
    }
  }
}
