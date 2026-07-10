import { ITournamentService } from "../../Domain/services/tournaments/ITournamentService";
import { ITournamentRepository } from "../../Domain/repositories/tournaments/ITournamentRepository";
import { IGameRepository } from "../../Domain/repositories/games/IGameRepository";
import {
  ITeamMembershipRepository,
  ITeamReaderRepository,
} from "../../Domain/repositories/teams/ITeamRepository";
import { CreateTournamentDto } from "../../Domain/DTOs/tournaments/CreateTournamentDto";
import { TournamentDto } from "../../Domain/DTOs/tournaments/TournamentDto";
import { TournamentRegistrationDto } from "../../Domain/DTOs/tournaments/TournamentRegistrationDto";
import { Tournament } from "../../Domain/models/Tournament";
import { TournamentRegistration } from "../../Domain/models/TournamentRegistration";
import { TournamentStatus } from "../../Domain/enums/TournamentStatus";
import { TournamentFormat } from "../../Domain/enums/TournamentFormat";
import { RegistrationStatus } from "../../Domain/enums/RegistrationStatus";

const MIN_TEAM_MEMBERS_FOR_TOURNAMENT = parseInt(
  process.env.MIN_TEAM_MEMBERS_FOR_TOURNAMENT ?? "1",
  10,
);

export class TournamentService implements ITournamentService {
  public constructor(
    private readonly tournamentRepo: ITournamentRepository,
    private readonly gameRepo: IGameRepository,
    private readonly teamReaderRepo: ITeamReaderRepository,
    private readonly teamMembershipRepo: ITeamMembershipRepository,
  ) {}

  private async toDto(tournament: Tournament): Promise<TournamentDto> {
    const game = await this.gameRepo.findById(tournament.gameId);
    const registeredTeams = await this.tournamentRepo.countRegistrations(tournament.id);

    return new TournamentDto(
      tournament.id,
      tournament.gameId,
      game.id === 0 ? "" : game.name,
      game.id === 0 ? null : game.logo,
      tournament.name,
      tournament.format,
      tournament.status,
      tournament.maxTeams,
      tournament.startDate,
      tournament.registrationDeadline,
      tournament.prizePool,
      registeredTeams,
      tournament.createdBy,
    );
  }

  private async toRegistrationDto(
    registration: TournamentRegistration,
  ): Promise<TournamentRegistrationDto> {
    const team = await this.teamReaderRepo.findById(registration.teamId);

    return new TournamentRegistrationDto(
      registration.teamId,
      team.id === 0 ? "" : team.name,
      team.id === 0 ? "" : team.tag,
      registration.tournamentId,
      registration.registeredAt,
      registration.status,
      registration.seed,
    );
  }

  async getAll(
    status?: TournamentStatus,
    gameId?: number,
    format?: TournamentFormat,
  ): Promise<TournamentDto[]> {
    const tournaments = await this.tournamentRepo.findAll(status, gameId, format);
    return Promise.all(tournaments.map((tournament) => this.toDto(tournament)));
  }

  async getById(id: number): Promise<TournamentDto> {
    const tournament = await this.tournamentRepo.findById(id);

    if (tournament.id === 0) {
      return new TournamentDto();
    }

    return this.toDto(tournament);
  }

  async create(dto: CreateTournamentDto, createdBy: number): Promise<TournamentDto> {
    const game = await this.gameRepo.findById(dto.gameId);

    if (game.id === 0) {
      return new TournamentDto();
    }

    const tournament = new Tournament(
      0,
      dto.gameId,
      dto.name.trim(),
      dto.format,
      dto.status,
      dto.maxTeams,
      dto.registrationDeadline,
      dto.prizePool,
      dto.startDate,
      createdBy,
    );

    const created = await this.tournamentRepo.create(tournament);

    if (created.id === 0) {
      return new TournamentDto();
    }

    return this.toDto(created);
  }

  async update(id: number, dto: CreateTournamentDto): Promise<boolean> {
    const existing = await this.tournamentRepo.findById(id);

    if (existing.id === 0) {
      return false;
    }

    if (
      existing.status === TournamentStatus.IN_PROGRESS ||
      existing.status === TournamentStatus.COMPLETED
    ) {
      return false;
    }

    const game = await this.gameRepo.findById(dto.gameId);

    if (game.id === 0) {
      return false;
    }

    const tournament = new Tournament(
      id,
      dto.gameId,
      dto.name.trim(),
      dto.format,
      existing.status,
      dto.maxTeams,
      dto.registrationDeadline,
      dto.prizePool,
      dto.startDate,
      existing.createdBy,
    );

    return this.tournamentRepo.update(tournament);
  }

  async delete(id: number): Promise<boolean> {
    const existing = await this.tournamentRepo.findById(id);

    if (existing.id === 0) {
      return false;
    }

    if (
      existing.status === TournamentStatus.IN_PROGRESS ||
      existing.status === TournamentStatus.COMPLETED
    ) {
      return false;
    }

    return this.tournamentRepo.delete(id);
  }

  async updateStatus(id: number, status: TournamentStatus): Promise<boolean> {
    const existing = await this.tournamentRepo.findById(id);

    if (existing.id === 0) {
      return false;
    }

    return this.tournamentRepo.updateStatus(id, status);
  }

  async getRegistrations(tournamentId: number): Promise<TournamentRegistrationDto[]> {
    const tournament = await this.tournamentRepo.findById(tournamentId);

    if (tournament.id === 0) {
      return [];
    }

    const registrations = await this.tournamentRepo.findRegistrations(tournamentId);
    return Promise.all(
      registrations.map((registration) => this.toRegistrationDto(registration)),
    );
  }

  async registerTeam(
    tournamentId: number,
    teamId: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean> {
    const tournament = await this.tournamentRepo.findById(tournamentId);

    if (tournament.id === 0 || teamId <= 0) {
      return false;
    }

    if (tournament.status !== TournamentStatus.REGISTRATION_OPEN) {
      return false;
    }

    if (new Date() > tournament.registrationDeadline) {
      return false;
    }

    const team = await this.teamReaderRepo.findById(teamId);

    if (team.id === 0) {
      return false;
    }

    if (!isAdmin && !(await this.teamMembershipRepo.isCaptain(teamId, currentUserId))) {
      return false;
    }

    const teamMembers = await this.teamReaderRepo.findMembers(teamId);

    if (teamMembers.length < MIN_TEAM_MEMBERS_FOR_TOURNAMENT) {
      return false;
    }

    const alreadyRegistered = await this.tournamentRepo.isRegistered(
      teamId,
      tournamentId,
    );

    if (alreadyRegistered) {
      return false;
    }

    const registeredTeams = await this.tournamentRepo.countRegistrations(tournamentId);

    if (registeredTeams >= tournament.maxTeams) {
      return false;
    }

    const registration = new TournamentRegistration(
      teamId,
      tournamentId,
      new Date(),
      RegistrationStatus.PENDING,
      null,
    );

    return this.tournamentRepo.register(registration);
  }

  async unregisterTeam(
    tournamentId: number,
    teamId: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean> {
    const tournament = await this.tournamentRepo.findById(tournamentId);

    if (tournament.id === 0 || teamId <= 0) {
      return false;
    }

    if (
      tournament.status === TournamentStatus.IN_PROGRESS ||
      tournament.status === TournamentStatus.COMPLETED ||
      tournament.status === TournamentStatus.CANCELLED
    ) {
      return false;
    }

    const team = await this.teamReaderRepo.findById(teamId);

    if (team.id === 0) {
      return false;
    }

    if (!isAdmin && !(await this.teamMembershipRepo.isCaptain(teamId, currentUserId))) {
      return false;
    }

    const registered = await this.tournamentRepo.isRegistered(teamId, tournamentId);

    if (!registered) {
      return false;
    }

    return this.tournamentRepo.unregister(teamId, tournamentId);
  }

  async updateRegistrationStatus(
    tournamentId: number,
    teamId: number,
    status: RegistrationStatus,
  ): Promise<boolean> {
    const registered = await this.tournamentRepo.isRegistered(teamId, tournamentId);

    if (!registered) {
      return false;
    }

    return this.tournamentRepo.updateRegistrationStatus(teamId, tournamentId, status);
  }

  async updateSeed(
    tournamentId: number,
    teamId: number,
    seed: number,
  ): Promise<boolean> {
    const registered = await this.tournamentRepo.isRegistered(teamId, tournamentId);

    if (!registered) {
      return false;
    }

    if (seed !== null && (seed <= 0 || !Number.isInteger(seed))) {
      return false;
    }

    return this.tournamentRepo.updateSeed(teamId, tournamentId, seed);
  }
}