import { Request, Response, Router } from "express";
import { ITournamentService } from "../../Domain/services/tournaments/ITournamentService";
import { IAuditService } from "../../Domain/services/audit/IAuditService";
import { CreateTournamentDto } from "../../Domain/DTOs/tournaments/CreateTournamentDto";
import { TournamentFormat } from "../../Domain/enums/TournamentFormat";
import { TournamentStatus } from "../../Domain/enums/TournamentStatus";
import { RegistrationStatus } from "../../Domain/enums/RegistrationStatus";
import { UserRole } from "../../Domain/enums/UserRole";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { auditAction } from "../../Middlewares/audit/AuditMiddleware";
import { validateCreateTournament } from "../validators/tournament/validateCreateTournament";
import { validateUpdateTournament } from "../validators/tournament/validateUpdateTournament";
import { validateTournamentId } from "../validators/tournament/validateTournamentId";

export class TournamentController {
  private readonly router = Router();

  public constructor(
    private readonly tournamentService: ITournamentService,
    private readonly auditService: IAuditService,
  ) {
    this.router.get("/tournaments", this.getAll.bind(this));
    this.router.get("/tournaments/:id", this.getById.bind(this));

    this.router.get(
      "/tournaments/:id/registrations",
      this.getRegistrations.bind(this),
    );

    this.router.post(
      "/tournaments",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "CREATE_TOURNAMENT",
        entityType: "tournament",
        getDescription: (req) => `Admin created tournament ${req.body?.name ?? ""}`,
      }),
      this.create.bind(this),
    );

    this.router.put(
      "/tournaments/:id",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_TOURNAMENT",
        entityType: "tournament",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) => `Admin updated tournament with id ${req.params.id}`,
      }),
      this.update.bind(this),
    );

    this.router.delete(
      "/tournaments/:id",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "DELETE_TOURNAMENT",
        entityType: "tournament",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) => `Admin deleted tournament with id ${req.params.id}`,
      }),
      this.delete.bind(this),
    );

    this.router.patch(
      "/tournaments/:id/status",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_TOURNAMENT_STATUS",
        entityType: "tournament",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Admin changed tournament ${req.params.id} status to ${req.body?.status ?? ""}`,
      }),
      this.updateStatus.bind(this),
    );

    this.router.post(
      "/tournaments/:id/register",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "REGISTER_TEAM_FOR_TOURNAMENT",
        entityType: "tournament_registration",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Team ${req.body?.teamId ?? ""} registered for tournament ${req.params.id}`,
      }),
      this.registerTeam.bind(this),
    );

    this.router.post(
      "/tournaments/:id/registrations",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "REGISTER_TEAM_FOR_TOURNAMENT",
        entityType: "tournament_registration",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Team ${req.body?.teamId ?? ""} registered for tournament ${req.params.id}`,
      }),
      this.registerTeam.bind(this),
    );

    this.router.delete(
      "/tournaments/:id/register/:teamId",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UNREGISTER_TEAM_FROM_TOURNAMENT",
        entityType: "tournament_registration",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Team ${req.params.teamId} unregistered from tournament ${req.params.id}`,
      }),
      this.unregisterTeam.bind(this),
    );

    this.router.delete(
      "/tournaments/:id/registrations/:teamId",
      authenticate,
      authorize(UserRole.GAMER, UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UNREGISTER_TEAM_FROM_TOURNAMENT",
        entityType: "tournament_registration",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Team ${req.params.teamId} unregistered from tournament ${req.params.id}`,
      }),
      this.unregisterTeam.bind(this),
    );

    this.router.patch(
      "/tournaments/:id/registrations/:teamId",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_REGISTRATION_STATUS",
        entityType: "tournament_registration",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Admin changed registration status for team ${req.params.teamId} on tournament ${req.params.id}`,
      }),
      this.updateRegistrationStatus.bind(this),
    );

    this.router.patch(
      "/tournaments/:id/registrations/:teamId/status",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_REGISTRATION_STATUS",
        entityType: "tournament_registration",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Admin changed registration status for team ${req.params.teamId} on tournament ${req.params.id}`,
      }),
      this.updateRegistrationStatus.bind(this),
    );

    this.router.patch(
      "/tournaments/:id/registrations/:teamId/seed",
      authenticate,
      authorize(UserRole.ADMIN),
      auditAction(this.auditService, {
        action: "UPDATE_REGISTRATION_SEED",
        entityType: "tournament_registration",
        getEntityId: (req) => Number(req.params.id),
        getDescription: (req) =>
          `Admin changed seed for team ${req.params.teamId} on tournament ${req.params.id}`,
      }),
      this.updateSeed.bind(this),
    );
  }

  private parseId(value: Error | object | string | number | boolean | null | undefined): number {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : 0;
  }

  private parseOptionalQuery(value: Error | object | string | number | boolean | null | undefined): string | undefined {
    const parsed = String(value ?? "").trim();

    if (parsed === "" || parsed.toLowerCase() === "all") {
      return undefined;
    }

    return parsed;
  }

  private isAdmin(req: Request): boolean {
    return req.user?.role === UserRole.ADMIN;
  }

  private parseTournamentBody(req: Request): {
    name: string;
    gameId: number;
    format: TournamentFormat;
    status: TournamentStatus;
    maxTeams: number;
    startDate: string;
    registrationDeadline: string;
    prizePool: number;
  } {
    const body = (req.body ?? {}) as {
      name?: string;
      gameId?: number | string;
      format?: TournamentFormat;
      status?: TournamentStatus;
      maxTeams?: number | string;
      startDate?: string;
      registrationDeadline?: string;
      prizePool?: number | string;
    };

    return {
      name: body.name ?? "",
      gameId: Number(body.gameId),
      format: body.format ?? TournamentFormat.SINGLE_ELIMINATION,
      status: body.status ?? TournamentStatus.REGISTRATION_OPEN,
      maxTeams: Number(body.maxTeams),
      startDate: body.startDate ?? "",
      registrationDeadline: body.registrationDeadline ?? "",
      prizePool: Number(body.prizePool ?? 0),
    };
  }

  private makeCreateDto(
    body: ReturnType<TournamentController["parseTournamentBody"]>,
  ): CreateTournamentDto {
    return new CreateTournamentDto(
      body.gameId,
      body.name.trim(),
      body.format,
      body.status,
      body.maxTeams,
      new Date(body.startDate),
      new Date(body.registrationDeadline),
      body.prizePool,
    );
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    const status = this.parseOptionalQuery(req.query.status);
    const format = this.parseOptionalQuery(req.query.format);
    const gameIdQuery = this.parseOptionalQuery(req.query.gameId);
    const parsedGameId = gameIdQuery ? this.parseId(gameIdQuery) : undefined;
    const gameId = parsedGameId ?? undefined;

    if (
      status &&
      !Object.values(TournamentStatus).includes(status as TournamentStatus)
    ) {
      res.status(400).json({
        success: false,
        message: "Status turnira nije validan",
      });
      return;
    }

    if (
      format &&
      !Object.values(TournamentFormat).includes(format as TournamentFormat)
    ) {
      res.status(400).json({
        success: false,
        message: "Format turnira nije validan",
      });
      return;
    }

    if (gameIdQuery && !gameId) {
      res.status(400).json({
        success: false,
        message: "Game id nije validan",
      });
      return;
    }

    const tournaments = await this.tournamentService.getAll(
      status as TournamentStatus | undefined,
      gameId,
      format as TournamentFormat | undefined,
    );

    res.status(200).json({
      success: true,
      data: tournaments,
    });
  }

  private async getById(req: Request, res: Response): Promise<void> {
    const validation = validateTournamentId(String(req.params.id));

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const tournament = await this.tournamentService.getById(Number(req.params.id));

    if (tournament.id === 0) {
      res.status(404).json({
        success: false,
        message: "Tournament not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: tournament,
    });
  }

  private async create(req: Request, res: Response): Promise<void> {
    const body = this.parseTournamentBody(req);

    const validation = validateCreateTournament(
      body.name,
      body.gameId,
      body.format,
      body.maxTeams,
      body.startDate,
      body.registrationDeadline,
      body.prizePool,
    );

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const created = await this.tournamentService.create(
      this.makeCreateDto(body),
      req.user!.id,
    );

    if (created.id === 0) {
      res.status(500).json({
        success: false,
        message: "Failed to create tournament. Game may not exist.",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Tournament created",
      data: created,
    });
  }

  private async update(req: Request, res: Response): Promise<void> {
    const idValidation = validateTournamentId(String(req.params.id));

    if (!idValidation.valid) {
      res.status(400).json({
        success: false,
        message: idValidation.message,
      });
      return;
    }

    const body = this.parseTournamentBody(req);

    const bodyValidation = validateUpdateTournament(
      body.name,
      body.gameId,
      body.format,
      body.maxTeams,
      body.startDate,
      body.registrationDeadline,
      body.prizePool,
    );

    if (!bodyValidation.valid) {
      res.status(400).json({
        success: false,
        message: bodyValidation.message,
      });
      return;
    }

    const ok = await this.tournamentService.update(
      Number(req.params.id),
      this.makeCreateDto(body),
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Tournament not found, update failed, or tournament is already in progress/completed",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Tournament updated",
    });
  }

  private async delete(req: Request, res: Response): Promise<void> {
    const validation = validateTournamentId(String(req.params.id));

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const ok = await this.tournamentService.delete(Number(req.params.id));

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Tournament not found, delete failed, or tournament is already in progress/completed",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Tournament deleted",
    });
  }

  private async updateStatus(req: Request, res: Response): Promise<void> {
    const validation = validateTournamentId(String(req.params.id));

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const body = (req.body ?? {}) as {
      status?: string;
    };

    const status = body.status ?? "";

    if (!Object.values(TournamentStatus).includes(status as TournamentStatus)) {
      res.status(400).json({
        success: false,
        message: "Status turnira nije validan",
      });
      return;
    }

    const ok = await this.tournamentService.updateStatus(
      Number(req.params.id),
      status as TournamentStatus,
    );

    if (!ok) {
      res.status(404).json({
        success: false,
        message: "Tournament not found or status update failed",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Tournament status updated",
    });
  }

  private async getRegistrations(req: Request, res: Response): Promise<void> {
    const validation = validateTournamentId(String(req.params.id));

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const registrations = await this.tournamentService.getRegistrations(
      Number(req.params.id),
    );

    res.status(200).json({
      success: true,
      data: registrations,
    });
  }

  private async registerTeam(req: Request, res: Response): Promise<void> {
    const tournamentValidation = validateTournamentId(String(req.params.id));

    if (!tournamentValidation.valid) {
      res.status(400).json({
        success: false,
        message: tournamentValidation.message,
      });
      return;
    }

    const body = (req.body ?? {}) as {
      teamId?: number | string;
    };

    const teamId = this.parseId(body.teamId);

    if (!teamId) {
      res.status(400).json({
        success: false,
        message: "Team id nije validan",
      });
      return;
    }

    const ok = await this.tournamentService.registerTeam(
      Number(req.params.id),
      teamId,
      req.user!.id,
      this.isAdmin(req),
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Team not registered. Check tournament status, deadline, max teams, team ownership, minimum team members, or duplicate registration.",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Team registered for tournament",
    });
  }

  private async unregisterTeam(req: Request, res: Response): Promise<void> {
    const tournamentId = this.parseId(req.params.id);
    const teamId = this.parseId(req.params.teamId);

    if (!tournamentId || !teamId) {
      res.status(400).json({
        success: false,
        message: "Invalid tournament id or team id",
      });
      return;
    }

    const ok = await this.tournamentService.unregisterTeam(
      tournamentId,
      teamId,
      req.user!.id,
      this.isAdmin(req),
    );

    if (!ok) {
      res.status(400).json({
        success: false,
        message:
          "Team not unregistered. Check tournament status, team ownership, or whether the team is registered.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Team unregistered from tournament",
    });
  }

  private async updateRegistrationStatus(
    req: Request,
    res: Response,
  ): Promise<void> {
    const tournamentId = this.parseId(req.params.id);
    const teamId = this.parseId(req.params.teamId);

    if (!tournamentId || !teamId) {
      res.status(400).json({
        success: false,
        message: "Invalid tournament id or team id",
      });
      return;
    }

    const body = (req.body ?? {}) as {
      status?: string;
    };

    const status = body.status ?? "";

    if (!Object.values(RegistrationStatus).includes(status as RegistrationStatus)) {
      res.status(400).json({
        success: false,
        message: "Status prijave nije validan",
      });
      return;
    }

    const ok = await this.tournamentService.updateRegistrationStatus(
      tournamentId,
      teamId,
      status as RegistrationStatus,
    );

    if (!ok) {
      res.status(404).json({
        success: false,
        message: "Registration not found or update failed",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Registration status updated",
    });
  }

  private async updateSeed(req: Request, res: Response): Promise<void> {
    const tournamentId = this.parseId(req.params.id);
    const teamId = this.parseId(req.params.teamId);

    if (!tournamentId || !teamId) {
      res.status(400).json({
        success: false,
        message: "Invalid tournament id or team id",
      });
      return;
    }

    const body = (req.body ?? {}) as {
      seed?: number | string;
    };

    const seed = Number(body.seed);

    if (!Number.isInteger(seed) || seed <= 0) {
      res.status(400).json({
        success: false,
        message: "Seed mora biti pozitivan ceo broj",
      });
      return;
    }

    const ok = await this.tournamentService.updateSeed(tournamentId, teamId, seed);

    if (!ok) {
      res.status(404).json({
        success: false,
        message: "Registration not found or seed update failed",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Seed updated",
    });
  }

  public getRouter(): Router {
    return this.router;
  }
}