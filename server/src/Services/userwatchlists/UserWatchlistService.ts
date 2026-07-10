import { UserWatchlistDto } from "../../Domain/DTOs/userwatchlists/UserWatchlistDto";
import { UserWatchlistResultDto } from "../../Domain/DTOs/userwatchlists/UserWatchlistResultDto";
import { TournamentStatus } from "../../Domain/enums/TournamentStatus";
import { UserWatchlist } from "../../Domain/models/UserWatchlist";
import { UserWatchlistResult } from "../../Domain/models/UserWatchlistResult";
import { IGameRepository } from "../../Domain/repositories/games/IGameRepository";
import { ITournamentRepository } from "../../Domain/repositories/tournaments/ITournamentRepository";
import { IUserWatchlistRepository } from "../../Domain/repositories/userwatchlists/IUserWatchlistRepository";
import { IUserWatchlistService } from "../../Domain/services/userwatchlists/IUserWatchlistService";

export class UserWatchlistService implements IUserWatchlistService {
  public constructor(
    private readonly watchlistRepo: IUserWatchlistRepository,
    private readonly tournamentRepo: ITournamentRepository,
    private readonly gameRepo: IGameRepository,
  ) {}

  private isActiveTournamentStatus(status: TournamentStatus): boolean {
    return (
      status === TournamentStatus.REGISTRATION_OPEN ||
      status === TournamentStatus.REGISTRATION_CLOSED ||
      status === TournamentStatus.IN_PROGRESS
    );
  }

  private normalizeLimit(limit: number | undefined): number {
    if (!Number.isInteger(limit) || !limit || limit <= 0) {
      return 20;
    }

    return Math.min(limit, 100);
  }

  private toResultDto(result: UserWatchlistResult): UserWatchlistResultDto {
    return new UserWatchlistResultDto(
      result.tournamentId,
      result.tournamentName,
      result.gameName,
      result.gameLogo,
      result.matchId,
      result.round,
      result.status,
      result.team1Id,
      result.team1Name,
      result.team1Logo,
      result.team1Score,
      result.team2Id,
      result.team2Name,
      result.team2Logo,
      result.team2Score,
      result.winnerTeamId,
      result.winnerTeamName,
      result.winnerTeamLogo,
      result.scheduledAt,
      result.resultEnteredAt,
    );
  }

  private async toDto(
    entry: UserWatchlist,
    latestResult: UserWatchlistResultDto = new UserWatchlistResultDto(),
  ): Promise<UserWatchlistDto> {
    const tournament = await this.tournamentRepo.findById(entry.tournamentId);

    if (tournament.id === 0) {
      return new UserWatchlistDto();
    }

    const game = await this.gameRepo.findById(tournament.gameId);

    return new UserWatchlistDto(
      tournament.id,
      tournament.name,
      game.id === 0 ? "" : game.name,
      game.id === 0 ? null : game.logo,
      tournament.status,
      entry.addedAt,
      latestResult,
    );
  }

  async getMyWatchlist(userId: number): Promise<UserWatchlistDto[]> {
    if (!Number.isInteger(userId) || userId <= 0) {
      return [];
    }

    const [entries, latestResults] = await Promise.all([
      this.watchlistRepo.findByUserId(userId),
      this.watchlistRepo.findLatestResultPerTournamentByUserId(userId),
    ]);

    const latestResultByTournamentId = new Map<number, UserWatchlistResultDto>();

    latestResults.forEach((result) => {
      latestResultByTournamentId.set(result.tournamentId, this.toResultDto(result));
    });

    const dtos = await Promise.all(
      entries.map((entry) =>
        this.toDto(
          entry,
          latestResultByTournamentId.get(entry.tournamentId) ?? new UserWatchlistResultDto(),
        ),
      ),
    );

    return dtos.filter((dto) => dto.tournamentId !== 0);
  }

  async getMyWatchlistResults(
    userId: number,
    limit?: number,
  ): Promise<UserWatchlistResultDto[]> {
    if (!Number.isInteger(userId) || userId <= 0) {
      return [];
    }

    const results = await this.watchlistRepo.findLatestResultsByUserId(
      userId,
      this.normalizeLimit(limit),
    );

    return results.map((result) => this.toResultDto(result));
  }

  async isWatching(userId: number, tournamentId: number): Promise<boolean> {
    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(tournamentId) ||
      tournamentId <= 0
    ) {
      return false;
    }

    return this.watchlistRepo.isWatching(userId, tournamentId);
  }

  async watchTournament(userId: number, tournamentId: number): Promise<boolean> {
    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(tournamentId) ||
      tournamentId <= 0
    ) {
      return false;
    }

    const tournament = await this.tournamentRepo.findById(tournamentId);

    if (tournament.id === 0) {
      return false;
    }

    if (!this.isActiveTournamentStatus(tournament.status)) {
      return false;
    }

    const alreadyWatching = await this.watchlistRepo.isWatching(userId, tournamentId);

    if (alreadyWatching) {
      return false;
    }

    return this.watchlistRepo.add(new UserWatchlist(userId, tournamentId));
  }

  async unwatchTournament(userId: number, tournamentId: number): Promise<boolean> {
    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(tournamentId) ||
      tournamentId <= 0
    ) {
      return false;
    }

    const alreadyWatching = await this.watchlistRepo.isWatching(userId, tournamentId);

    if (!alreadyWatching) {
      return false;
    }

    return this.watchlistRepo.remove(userId, tournamentId);
  }
}