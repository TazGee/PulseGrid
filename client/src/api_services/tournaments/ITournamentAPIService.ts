import type { ApiResponse } from "../../types/api/ApiResponse";
import type { TournamentDto } from "../../models/tournament/TournamentTypes/TournamentDto";
import type { CreateTournamentDto } from "../../models/tournament/TournamentTypes/CreateTournamentDto";
import type { TournamentRegistrationDto } from "../../models/tournament/TournamentTypes/TournamentRegistrationDto";
import type { RegistrationStatus } from "../../enums/RegistrationStatus";

export interface ITournamentAPIService {
  getAll(): Promise<ApiResponse<TournamentDto[]>>;
  getById(id: number): Promise<ApiResponse<TournamentDto>>;
  create(data: CreateTournamentDto): Promise<ApiResponse<TournamentDto>>;
  update(id: number, data: CreateTournamentDto): Promise<ApiResponse<void>>;
  delete(id: number): Promise<ApiResponse<void>>;
  getRegistrations(id: number): Promise<ApiResponse<TournamentRegistrationDto[]>>;
  registerTeam(tournamentId: number, teamId: number): Promise<ApiResponse<void>>;
  unregisterTeam(tournamentId: number, teamId: number): Promise<ApiResponse<void>>;
  updateRegistrationStatus(tournamentId: number, teamId: number, status: RegistrationStatus): Promise<ApiResponse<void>>;
  updateRegistrationSeed(tournamentId: number, teamId: number, seed: number | null): Promise<ApiResponse<void>>;
  generateBracket(tournamentId: number): Promise<ApiResponse<void>>;
}
