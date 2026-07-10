import { Match } from "../../models/Match";
import { MatchPlayer } from "../../models/MatchPlayer";
import { MatchStatus } from "../../enums/MatchStatus";

export interface IMatchRepository {
  findById(id: number): Promise<Match>;
  findByTournament(tournamentId: number): Promise<Match[]>;
  findByTeam(teamId: number): Promise<Match[]>;

  create(match: Match): Promise<Match>;

  updateResult(
    matchId: number,
    team1Score: number,
    team2Score: number,
    winnerTeamId: number,
  ): Promise<boolean>;

  updateStatus(matchId: number, status: MatchStatus): Promise<boolean>;
  delete(matchId: number): Promise<boolean>;

  findPlayers(matchId: number): Promise<MatchPlayer[]>;
  addPlayer(player: MatchPlayer): Promise<boolean>;
  removePlayer(matchId: number, userId: number): Promise<boolean>;

  updatePerformanceNotes(
    matchId: number,
    userId: number,
    notes: string | null,
  ): Promise<boolean>;
}