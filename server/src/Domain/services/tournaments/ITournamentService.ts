import { CreateTournamentDto } from "../../DTOs/tournaments/CreateTournamentDto";
import { TournamentDto } from "../../DTOs/tournaments/TournamentDto";
import { TournamentRegistrationDto } from "../../DTOs/tournaments/TournamentRegistrationDto";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { TournamentFormat } from "../../enums/TournamentFormat";
import { RegistrationStatus } from "../../enums/RegistrationStatus";

export interface ITournamentService {
  getAll(
    status?: TournamentStatus,
    gameId?: number,
    format?: TournamentFormat,
  ): Promise<TournamentDto[]>;

  getById(id: number): Promise<TournamentDto>;
  create(dto: CreateTournamentDto, createdBy: number): Promise<TournamentDto>;
  update(id: number, dto: CreateTournamentDto): Promise<boolean>;
  delete(id: number): Promise<boolean>;
  updateStatus(id: number, status: TournamentStatus): Promise<boolean>;

  getRegistrations(tournamentId: number): Promise<TournamentRegistrationDto[]>;

  registerTeam(
    tournamentId: number,
    teamId: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean>;

  unregisterTeam(
    tournamentId: number,
    teamId: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean>;

  updateRegistrationStatus(
    tournamentId: number,
    teamId: number,
    status: RegistrationStatus,
  ): Promise<boolean>;

  updateSeed(
    tournamentId: number,
    teamId: number,
    seed: number,
  ): Promise<boolean>;
}