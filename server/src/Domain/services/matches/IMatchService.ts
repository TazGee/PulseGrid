import { CreateMatchDto } from "../../DTOs/matches/CreateMatchDto";
import { MatchDto } from "../../DTOs/matches/MatchDto";
import { MatchPlayerDto } from "../../DTOs/matches/MatchPlayerDto";
import { MatchStatus } from "../../enums/MatchStatus";

export interface IMatchService {
  getById(id: number): Promise<MatchDto>;
  getByTournament(tournamentId: number): Promise<MatchDto[]>;
  getByTeam(teamId: number): Promise<MatchDto[]>;
  getPlayers(matchId: number): Promise<MatchPlayerDto[]>;

  create(dto: CreateMatchDto): Promise<MatchDto>;
  generateBracket(tournamentId: number): Promise<boolean>;

  addPlayer(
    matchId: number,
    teamId: number,
    userId: number,
    performanceNotes: string,
    currentUserId: number,
  ): Promise<boolean>;

  updatePlayerNotes(
    matchId: number,
    userId: number,
    performanceNotes: string,
    currentUserId: number,
  ): Promise<boolean>;

  removePlayer(
    matchId: number,
    userId: number,
    currentUserId: number,
  ): Promise<boolean>;

  updateResult(
    matchId: number,
    team1Score: number,
    team2Score: number,
  ): Promise<boolean>;

  updateStatus(matchId: number, status: MatchStatus): Promise<boolean>;
  delete(matchId: number): Promise<boolean>;
}