import { Tournament } from "../../models/Tournament";
import { TournamentRegistration } from "../../models/TournamentRegistration";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { TournamentFormat } from "../../enums/TournamentFormat";
import { RegistrationStatus } from "../../enums/RegistrationStatus";

export interface ITournamentRepository {
  findAll(
    status?: TournamentStatus,
    gameId?: number,
    format?: TournamentFormat,
  ): Promise<Tournament[]>;

  findById(id: number): Promise<Tournament>;
  create(tournament: Tournament): Promise<Tournament>;
  update(tournament: Tournament): Promise<boolean>;
  delete(id: number): Promise<boolean>;
  updateStatus(id: number, status: TournamentStatus): Promise<boolean>;

  findRegistrations(tournamentId: number): Promise<TournamentRegistration[]>;
  findRegistrationsByTeam(teamId: number): Promise<TournamentRegistration[]>;
  register(registration: TournamentRegistration): Promise<boolean>;
  unregister(teamId: number, tournamentId: number): Promise<boolean>;

  updateRegistrationStatus(
    teamId: number,
    tournamentId: number,
    status: RegistrationStatus,
  ): Promise<boolean>;

  updateSeed(
    teamId: number,
    tournamentId: number,
    seed: number,
  ): Promise<boolean>;

  isRegistered(teamId: number, tournamentId: number): Promise<boolean>;
  countRegistrations(tournamentId: number): Promise<number>;
}