import { Request, Response, Router } from "express";
import { IMatchService } from "../../Domain/services/matches/IMatchService";
import { IAuditService } from "../../Domain/services/audit/IAuditService";
import { CreateMatchDto } from "../../Domain/DTOs/matches/CreateMatchDto";
import { MatchStatus } from "../../Domain/enums/MatchStatus";
import { UserRole } from "../../Domain/enums/UserRole";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { auditAction } from "../../Middlewares/audit/AuditMiddleware";
import {
  validateCreateMatch,
  validateMatchResult,
} from "../validators/match/validateMatch";

export class MatchController {
  private readonly router = Router();

  public constructor(
    private readonly matchService: IMatchService,
    private readonly auditService: IAuditService,
  ) {
    this.router.get("/matches/tournament/:tournamentId", this.getByTournament.bind(this));
    this.router.get("/matches/:id", this.getById.bind(this));
    this.router.get("/tournaments/:id/matches", this.getByTournament.bind(this));
    this.router.get("/teams/:id/matches", this.getByTeam.bind(this));

    this.router.get(
      "/matches/:id/players",
      this.getPlayers.bind(this),
    );

    this.router.post(
      "/matches/:id/players",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "ADD_MATCH_PLAYER",
        entityType: "match_player",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Captain added player ${req.body?.userId ?? ""} to match ${req.params.id}`,
      }),
      this.addPlayer.bind(this),
    );

    this.router.put(
      "/matches/:id/players/:userId",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_MATCH_PLAYER_NOTES",
        entityType: "match_player",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Captain updated notes for player ${req.params.userId} in match ${req.params.id}`,
      }),
      this.updatePlayerNotes.bind(this),
    );

    this.router.patch(
      "/matches/:id/players/:userId",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_MATCH_PLAYER_NOTES",
        entityType: "match_player",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Captain updated notes for player ${req.params.userId} in match ${req.params.id}`,
      }),
      this.updatePlayerNotes.bind(this),
    );

    this.router.delete(
      "/matches/:id/players/:userId",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "REMOVE_MATCH_PLAYER",
        entityType: "match_player",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Captain removed player ${req.params.userId} from match ${req.params.id}`,
      }),
      this.removePlayer.bind(this),
    );

    this.router.post(
      "/matches",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "CREATE_MATCH",
        entityType: "match",
        getDescription: (req) =>
          `Admin created match for tournament ${req.body?.tournamentId ?? ""}`,
      }),
      this.create.bind(this),
    );

    this.router.post(
      "/tournaments/:id/generate-bracket",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "GENERATE_BRACKET",
        entityType: "tournament",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Admin generated bracket for tournament ${req.params.id}`,
      }),
      this.generateBracket.bind(this),
    );

    this.router.post(
      "/tournaments/:id/matches/generate",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "GENERATE_BRACKET",
        entityType: "tournament",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Admin generated bracket for tournament ${req.params.id}`,
      }),
      this.generateBracket.bind(this),
    );

    this.router.patch(
      "/matches/:id/result",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_MATCH_RESULT",
        entityType: "match",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) => `Admin updated result for match ${req.params.id}`,
      }),
      this.updateResult.bind(this),
    );

    this.router.patch(
      "/matches/:id/status",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_MATCH_STATUS",
        entityType: "match",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Admin changed match ${req.params.id} status to ${req.body?.status ?? ""}`,
      }),
      this.updateStatus.bind(this),
    );

    this.router.delete(
      "/matches/:id",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "DELETE_MATCH",
        entityType: "match",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) => `Admin deleted match ${req.params.id}`,
      }),
      this.delete.bind(this),
    );
  }

  private parseId(value: Error | object | string | number | boolean | null | undefined): number {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : 0;
  }

  private parseNotes(value: Error | object | string | number | boolean | null | undefined): string {
    if (typeof value !== "string") {
      return "";
    }

    return value.trim();
  }

  private async getById(req: Request, res: Response): Promise<void> {
    const id = this.parseId(req.params.id);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Match id nije validan",
      });
      return;
    }

    const match = await this.matchService.getById(id);

    if (match.id === 0) {
      res.status(404).json({
        success: false,
        message: "Match not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: match,
    });
  }

  private async getByTournament(req: Request, res: Response): Promise<void> {
    const tournamentId = this.parseId(req.params.tournamentId ?? req.params.id);

    if (!tournamentId) {
      res.status(400).json({
        success: false,
        message: "Tournament id nije validan",
      });
      return;
    }

    const matches = await this.matchService.getByTournament(tournamentId);

    res.status(200).json({
      success: true,
      data: matches,
    });
  }

  private async getByTeam(req: Request, res: Response): Promise<void> {
    const teamId = this.parseId(req.params.id);

    if (!teamId) {
      res.status(400).json({
        success: false,
        message: "Team id nije validan",
      });
      return;
    }

    const matches = await this.matchService.getByTeam(teamId);

    res.status(200).json({
      success: true,
      data: matches,
    });
  }

  private async getPlayers(req: Request, res: Response): Promise<void> {
    const matchId = this.parseId(req.params.id);

    if (!matchId) {
      res.status(400).json({
        success: false,
        message: "Match id nije validan",
      });
      return;
    }

    const players = await this.matchService.getPlayers(matchId);

    res.status(200).json({
      success: true,
      data: players,
    });
  }

  private async addPlayer(req: Request, res: Response): Promise<void> {
    const matchId = this.parseId(req.params.id);

    if (!matchId) {
      res.status(400).json({
        success: false,
        message: "Match id nije validan",
      });
      return;
    }

    const body = (req.body ?? {}) as {
      teamId?: number | string;
      userId?: number | string;
      performanceNotes?: string | null;
    };

    const teamId = this.parseId(body.teamId);
    const userId = this.parseId(body.userId);
    const performanceNotes = this.parseNotes(body.performanceNotes);

    if (!teamId || !userId) {
      res.status(400).json({
        success: false,
        message: "Team id i user id su obavezni",
      });
      return;
    }

    if (performanceNotes !== null && performanceNotes.length > 1000) {
      res.status(400).json({
        success: false,
        message: "Performance notes ne sme biti duzi od 1000 karaktera",
      });
      return;
    }

    const ok = await this.matchService.addPlayer(
      matchId,
      teamId,
      userId,
      performanceNotes,
      req.user!.id,
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Player nije dodat u match. Proveri da li je korisnik clan tima, da li je tim u tom mecu, da li si kapiten ili je mec vec zavrsen.",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Player added to match",
    });
  }

  private async updatePlayerNotes(req: Request, res: Response): Promise<void> {
    const matchId = this.parseId(req.params.id);
    const userId = this.parseId(req.params.userId);

    if (!matchId || !userId) {
      res.status(400).json({
        success: false,
        message: "Match id ili user id nije validan",
      });
      return;
    }

    const body = (req.body ?? {}) as {
      performanceNotes?: string | null;
    };

    const performanceNotes = this.parseNotes(body.performanceNotes);

    if (performanceNotes !== null && performanceNotes.length > 1000) {
      res.status(400).json({
        success: false,
        message: "Performance notes ne sme biti duzi od 1000 karaktera",
      });
      return;
    }

    const ok = await this.matchService.updatePlayerNotes(
      matchId,
      userId,
      performanceNotes,
      req.user!.id,
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Notes nisu izmenjene. Proveri da li igrac nastupa u mecu, da li si kapiten ili je mec vec zavrsen.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Match player notes updated",
    });
  }

  private async removePlayer(req: Request, res: Response): Promise<void> {
    const matchId = this.parseId(req.params.id);
    const userId = this.parseId(req.params.userId);

    if (!matchId || !userId) {
      res.status(400).json({
        success: false,
        message: "Match id ili user id nije validan",
      });
      return;
    }

    const ok = await this.matchService.removePlayer(
      matchId,
      userId,
      req.user!.id,
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Player nije uklonjen iz meca. Proveri da li igrac nastupa u mecu, da li si kapiten ili je mec vec zavrsen.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Player removed from match",
    });
  }

  private async create(req: Request, res: Response): Promise<void> {
    const body = (req.body ?? {}) as {
      tournamentId?: number | string;
      team1Id?: number | string;
      team2Id?: number | string;
      round?: number | string;
      scheduledAt?: string | null;
    };

    const tournamentId = Number(body.tournamentId);
    const team1Id = Number(body.team1Id);
    const team2Id = Number(body.team2Id);
    const round = Number(body.round ?? 1);

    const validation = validateCreateMatch(tournamentId, team1Id, team2Id, round);

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;

    if (body.scheduledAt && Number.isNaN(scheduledAt?.getTime())) {
      res.status(400).json({
        success: false,
        message: "Datum meca nije validan",
      });
      return;
    }

    const created = await this.matchService.create(
      new CreateMatchDto(tournamentId, team1Id, team2Id, round, scheduledAt),
    );

    if (created.id === 0) {
      res.status(400).json({
        success: false,
        message: "Match not created. Check tournament and teams.",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Match created",
      data: created,
    });
  }

  private async generateBracket(req: Request, res: Response): Promise<void> {
    const tournamentId = this.parseId(req.params.id);

    if (!tournamentId) {
      res.status(400).json({
        success: false,
        message: "Tournament id nije validan",
      });
      return;
    }

    const ok = await this.matchService.generateBracket(tournamentId);

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Bracket nije generisan. Proveri status turnira, format, da li su timovi confirmed, da li je broj confirmed timova stepen broja 2 i da li vec postoje mecevi.",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Bracket generated",
    });
  }

  private async updateResult(req: Request, res: Response): Promise<void> {
    const matchId = this.parseId(req.params.id);

    if (!matchId) {
      res.status(400).json({
        success: false,
        message: "Match id nije validan",
      });
      return;
    }

    const body = (req.body ?? {}) as {
      team1Score?: number | string;
      team2Score?: number | string;
    };

    const team1Score = Number(body.team1Score);
    const team2Score = Number(body.team2Score);

    const validation = validateMatchResult(team1Score, team2Score);

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const ok = await this.matchService.updateResult(
      matchId,
      team1Score,
      team2Score,
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Result not updated. Match may not exist, may be completed, or scores are invalid.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Match result updated",
    });
  }

  private async updateStatus(req: Request, res: Response): Promise<void> {
    const matchId = this.parseId(req.params.id);

    if (!matchId) {
      res.status(400).json({
        success: false,
        message: "Match id nije validan",
      });
      return;
    }

    const body = (req.body ?? {}) as {
      status?: string;
    };

    const status = body.status ?? "";

    if (!Object.values(MatchStatus).includes(status as MatchStatus)) {
      res.status(400).json({
        success: false,
        message: "Status meca nije validan",
      });
      return;
    }

    const ok = await this.matchService.updateStatus(
      matchId,
      status as MatchStatus,
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message: "Match status not updated",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Match status updated",
    });
  }

  private async delete(req: Request, res: Response): Promise<void> {
    const matchId = this.parseId(req.params.id);

    if (!matchId) {
      res.status(400).json({
        success: false,
        message: "Match id nije validan",
      });
      return;
    }

    const ok = await this.matchService.delete(matchId);

    if (!ok) {
      res.status(404).json({
        success: false,
        message: "Match not found or delete failed",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Match deleted",
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}