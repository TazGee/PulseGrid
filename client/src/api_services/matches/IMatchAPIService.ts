import type { ApiResponse } from "../users/IUsersAPIService";

import type { MatchDto } from "../../models/match/MatchTypes/MatchDto";
import type { MatchPlayerDto } from "../../models/match/MatchTypes/MatchPlayerDto";
import type { CreateMatchDto } from "../../models/match/MatchTypes/CreateMatchDto";
import type { MatchStatus } from "../../enums/MatchStatus";

export interface IMatchAPIService {
  getById(id: number): Promise<ApiResponse<MatchDto>>;
  getByTournament(tournamentId: number): Promise<ApiResponse<MatchDto[]>>;
  getByTeam(teamId: number): Promise<ApiResponse<MatchDto[]>>;
  create(dto: CreateMatchDto): Promise<ApiResponse<MatchDto>>;
  updateResult(
    matchId: number,
    team1Score: number,
    team2Score: number,
    winnerTeamId: number,
  ): Promise<ApiResponse<void>>;
  updateStatus(matchId: number, status: MatchStatus): Promise<ApiResponse<void>>;
  getPlayers(matchId: number): Promise<ApiResponse<MatchPlayerDto[]>>;
  addPlayer(
    matchId: number,
    teamId: number,
    userId: number,
    performanceNotes: string | null,
  ): Promise<ApiResponse<void>>;
  updatePlayerNotes(
    matchId: number,
    userId: number,
    performanceNotes: string | null,
  ): Promise<ApiResponse<void>>;
  removePlayer(matchId: number, userId: number): Promise<ApiResponse<void>>;
  generateBracket(tournamentId: number): Promise<ApiResponse<void>>;
}
