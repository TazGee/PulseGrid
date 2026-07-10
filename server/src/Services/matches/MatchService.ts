import { IMatchService } from "../../Domain/services/matches/IMatchService";
import { IMatchRepository } from "../../Domain/repositories/matches/IMatchRepository";
import { ITournamentRepository } from "../../Domain/repositories/tournaments/ITournamentRepository";
import {
  ITeamMembershipRepository,
  ITeamReaderRepository,
} from "../../Domain/repositories/teams/ITeamRepository";
import { CreateMatchDto } from "../../Domain/DTOs/matches/CreateMatchDto";
import { MatchDto } from "../../Domain/DTOs/matches/MatchDto";
import { MatchPlayerDto } from "../../Domain/DTOs/matches/MatchPlayerDto";
import { Match } from "../../Domain/models/Match";
import { MatchPlayer } from "../../Domain/models/MatchPlayer";
import { MatchStatus } from "../../Domain/enums/MatchStatus";
import { TournamentStatus } from "../../Domain/enums/TournamentStatus";
import { RegistrationStatus } from "../../Domain/enums/RegistrationStatus";
import { TournamentFormat } from "../../Domain/enums/TournamentFormat";

export class MatchService implements IMatchService {
  public constructor(
    private readonly matchRepo: IMatchRepository,
    private readonly tournamentRepo: ITournamentRepository,
    private readonly teamReaderRepo: ITeamReaderRepository,
    private readonly teamMembershipRepo: ITeamMembershipRepository,
  ) {}

  private async getTeamInfo(
    teamId: number | null,
  ): Promise<{ name: string; logo: string | null }> {
    if (!teamId) {
      return { name: "", logo: null };
    }

    const team = await this.teamReaderRepo.findById(teamId);

    if (team.id === 0) {
      return { name: "", logo: null };
    }

    return { name: team.name, logo: team.logo };
  }

  private async toDto(match: Match): Promise<MatchDto> {
    const team1 = await this.getTeamInfo(match.team1Id);
    const team2 = await this.getTeamInfo(match.team2Id);
    const winnerTeam = await this.getTeamInfo(match.winnerTeamId);

    return new MatchDto(
      match.id,
      match.tournamentId,
      match.team1Id,
      team1.name,
      team1.logo,
      match.team2Id,
      team2.name,
      team2.logo,
      match.winnerTeamId,
      winnerTeam.name,
      winnerTeam.logo,
      match.team1Score,
      match.team2Score,
      match.round,
      match.status,
      match.scheduledAt,
    );
  }

  private async toPlayerDto(player: MatchPlayer): Promise<MatchPlayerDto> {
    const members = await this.teamReaderRepo.findMembers(player.teamId);
    const member = members.find((m) => m.userId === player.userId);

    return new MatchPlayerDto(
      player.userId,
      member?.username ?? "",
      member?.name ?? "",
      member?.profilePicture ?? null,
      player.teamId,
      player.performanceNotes,
    );
  }

  private isPowerOfTwo(value: number): boolean {
    return value > 1 && (value & (value - 1)) === 0;
  }

  private normalizeNotes(notes: string | null): string {
    if (notes === null) return "";

    return notes.trim();
  }

  private isMatchTeam(match: Match, teamId: number): boolean {
    return match.team1Id === teamId || match.team2Id === teamId;
  }

  async getById(id: number): Promise<MatchDto> {
    const match = await this.matchRepo.findById(id);

    if (match.id === 0) {
      return new MatchDto();
    }

    return this.toDto(match);
  }

  async getByTournament(tournamentId: number): Promise<MatchDto[]> {
    const tournament = await this.tournamentRepo.findById(tournamentId);

    if (tournament.id === 0) {
      return [];
    }

    const matches = await this.matchRepo.findByTournament(tournamentId);
    return Promise.all(matches.map((match) => this.toDto(match)));
  }

  async getByTeam(teamId: number): Promise<MatchDto[]> {
    const team = await this.teamReaderRepo.findById(teamId);

    if (team.id === 0) {
      return [];
    }

    const matches = await this.matchRepo.findByTeam(teamId);
    return Promise.all(matches.map((match) => this.toDto(match)));
  }

  async getPlayers(matchId: number): Promise<MatchPlayerDto[]> {
    const match = await this.matchRepo.findById(matchId);

    if (match.id === 0) {
      return [];
    }

    const players = await this.matchRepo.findPlayers(matchId);

    return Promise.all(players.map((player) => this.toPlayerDto(player)));
  }

  async create(dto: CreateMatchDto): Promise<MatchDto> {
    const tournament = await this.tournamentRepo.findById(dto.tournamentId);

    if (tournament.id === 0) {
      return new MatchDto();
    }

    if (
      dto.team1Id === null ||
      dto.team2Id === null ||
      dto.team1Id === dto.team2Id
    ) {
      return new MatchDto();
    }

    const team1 = await this.teamReaderRepo.findById(dto.team1Id);
    const team2 = await this.teamReaderRepo.findById(dto.team2Id);

    if (team1.id === 0 || team2.id === 0) {
      return new MatchDto();
    }

    const match = new Match(
      0,
      dto.tournamentId,
      dto.team1Id,
      dto.team2Id,
      null,
      null,
      null,
      dto.round,
      MatchStatus.SCHEDULED,
      dto.scheduledAt,
    );

    const created = await this.matchRepo.create(match);

    if (created.id === 0) {
      return new MatchDto();
    }

    return this.toDto(created);
  }

  async generateBracket(tournamentId: number): Promise<boolean> {
    const tournament = await this.tournamentRepo.findById(tournamentId);

    if (tournament.id === 0) {
      return false;
    }

    if (tournament.format !== TournamentFormat.SINGLE_ELIMINATION) {
      return false;
    }

    const existingMatches = await this.matchRepo.findByTournament(tournamentId);

    if (existingMatches.length > 0) {
      return this.generateNextRound(tournamentId, existingMatches);
    }

    if (
      tournament.status !== TournamentStatus.REGISTRATION_OPEN &&
      tournament.status !== TournamentStatus.REGISTRATION_CLOSED
    ) {
      return false;
    }

    const registrations = await this.tournamentRepo.findRegistrations(tournamentId);

    const activeRegistrations = registrations
      .filter((registration) => registration.status === RegistrationStatus.CONFIRMED)
      .sort((a, b) => {
        if (a.seed !== null && b.seed !== null) return a.seed - b.seed;
        if (a.seed !== null) return -1;
        if (b.seed !== null) return 1;
        return a.registeredAt.getTime() - b.registeredAt.getTime();
      });

    if (!this.isPowerOfTwo(activeRegistrations.length)) {
      return false;
    }

    if (activeRegistrations.length !== tournament.maxTeams) {
      return false;
    }

    const firstRoundMatches: Match[] = [];

    for (let i = 0; i < activeRegistrations.length / 2; i++) {
      firstRoundMatches.push(
        new Match(
          0,
          tournamentId,
          activeRegistrations[i].teamId,
          activeRegistrations[activeRegistrations.length - 1 - i].teamId,
          null,
          null,
          null,
          1,
          MatchStatus.SCHEDULED,
          tournament.startDate,
        ),
      );
    }

    for (const match of firstRoundMatches) {
      const created = await this.matchRepo.create(match);

      if (created.id === 0) {
        return false;
      }
    }

    await this.tournamentRepo.updateStatus(tournamentId, TournamentStatus.IN_PROGRESS);

    return true;
  }

  private async generateNextRound(
    tournamentId: number,
    matches: Match[],
  ): Promise<boolean> {
    const lastRound = Math.max(...matches.map((match) => match.round));
    const lastRoundMatches = matches
      .filter((match) => match.round === lastRound)
      .sort((a, b) => a.id - b.id);

    if (
      lastRoundMatches.length === 0 ||
      lastRoundMatches.some(
        (match) =>
          match.status !== MatchStatus.COMPLETED ||
          match.winnerTeamId === null,
      )
    ) {
      return false;
    }

    const winners = lastRoundMatches
      .map((match) => match.winnerTeamId)
      .filter((winnerTeamId): winnerTeamId is number => winnerTeamId !== null);

    if (winners.length === 1) {
      await this.tournamentRepo.updateStatus(tournamentId, TournamentStatus.COMPLETED);
      return true;
    }

    if (winners.length % 2 !== 0) {
      return false;
    }

    const nextRound = lastRound + 1;
    const nextRoundAlreadyExists = matches.some(
      (match) => match.round === nextRound,
    );

    if (nextRoundAlreadyExists) {
      return false;
    }

    for (let i = 0; i < winners.length; i += 2) {
      const created = await this.matchRepo.create(
        new Match(
          0,
          tournamentId,
          winners[i],
          winners[i + 1],
          null,
          null,
          null,
          nextRound,
          MatchStatus.SCHEDULED,
          null,
        ),
      );

      if (created.id === 0) {
        return false;
      }
    }

    await this.tournamentRepo.updateStatus(tournamentId, TournamentStatus.IN_PROGRESS);

    return true;
  }

  async addPlayer(
    matchId: number,
    teamId: number,
    userId: number,
    performanceNotes: string | null,
    currentUserId: number,
  ): Promise<boolean> {
    const match = await this.matchRepo.findById(matchId);

    if (match.id === 0 || match.status === MatchStatus.COMPLETED) {
      return false;
    }

    if (!this.isMatchTeam(match, teamId)) {
      return false;
    }

    const currentUserIsCaptain = await this.teamMembershipRepo.isCaptain(
      teamId,
      currentUserId,
    );

    if (!currentUserIsCaptain) {
      return false;
    }

    const playerIsMember = await this.teamMembershipRepo.isMember(teamId, userId);

    if (!playerIsMember) {
      return false;
    }

    const selectedPlayers = await this.matchRepo.findPlayers(matchId);

    const alreadySelected = selectedPlayers.some(
      (player) => player.userId === userId,
    );

    if (alreadySelected) {
      return false;
    }

    const normalizedNotes = this.normalizeNotes(performanceNotes);

    if (normalizedNotes.length > 1000) {
      return false;
    }

    return this.matchRepo.addPlayer(
      new MatchPlayer(
        userId,
        matchId,
        teamId,
        normalizedNotes.length === 0 ? null : normalizedNotes,
      ),
    );
  }

  async updatePlayerNotes(
    matchId: number,
    userId: number,
    performanceNotes: string | null,
    currentUserId: number,
  ): Promise<boolean> {
    const match = await this.matchRepo.findById(matchId);

    if (match.id === 0 || match.status === MatchStatus.COMPLETED) {
      return false;
    }

    const players = await this.matchRepo.findPlayers(matchId);
    const player = players.find((p) => p.userId === userId);

    if (!player) {
      return false;
    }

    const currentUserIsCaptain = await this.teamMembershipRepo.isCaptain(
      player.teamId,
      currentUserId,
    );

    if (!currentUserIsCaptain) {
      return false;
    }

    const normalizedNotes = this.normalizeNotes(performanceNotes);

    if (normalizedNotes.length > 1000) {
      return false;
    }

    return this.matchRepo.updatePerformanceNotes(
      matchId,
      userId,
      normalizedNotes.length === 0 ? null : normalizedNotes,
    );
  }

  async removePlayer(
    matchId: number,
    userId: number,
    currentUserId: number,
  ): Promise<boolean> {
    const match = await this.matchRepo.findById(matchId);

    if (match.id === 0 || match.status === MatchStatus.COMPLETED) {
      return false;
    }

    const players = await this.matchRepo.findPlayers(matchId);
    const player = players.find((p) => p.userId === userId);

    if (!player) {
      return false;
    }

    const currentUserIsCaptain = await this.teamMembershipRepo.isCaptain(
      player.teamId,
      currentUserId,
    );

    if (!currentUserIsCaptain) {
      return false;
    }

    return this.matchRepo.removePlayer(matchId, userId);
  }

  async updateResult(
    matchId: number,
    team1Score: number,
    team2Score: number,
  ): Promise<boolean> {
    const match = await this.matchRepo.findById(matchId);

    if (match.id === 0 || match.team1Id === null || match.team2Id === null) {
      return false;
    }

    if (
      !Number.isInteger(team1Score) ||
      !Number.isInteger(team2Score) ||
      team1Score < 0 ||
      team2Score < 0 ||
      team1Score === team2Score
    ) {
      return false;
    }

    const winnerTeamId = team1Score > team2Score ? match.team1Id : match.team2Id;

    const updated = await this.matchRepo.updateResult(
      matchId,
      team1Score,
      team2Score,
      winnerTeamId,
    );

    if (!updated) {
      return false;
    }

    await this.advanceTournamentIfRoundCompleted(match.tournamentId, match.round);

    return true;
  }

  private async advanceTournamentIfRoundCompleted(
    tournamentId: number,
    completedRound: number,
  ): Promise<void> {
    const matches = await this.matchRepo.findByTournament(tournamentId);

    const roundMatches = matches.filter(
      (match) => match.round === completedRound,
    );

    if (
      roundMatches.length === 0 ||
      roundMatches.some(
        (match) =>
          match.status !== MatchStatus.COMPLETED ||
          match.winnerTeamId === null,
      )
    ) {
      return;
    }

    const winners = roundMatches
      .sort((a, b) => a.id - b.id)
      .map((match) => match.winnerTeamId)
      .filter((winnerTeamId): winnerTeamId is number => winnerTeamId !== null);

    if (winners.length === 1) {
      await this.tournamentRepo.updateStatus(tournamentId, TournamentStatus.COMPLETED);
      return;
    }

    const nextRound = completedRound + 1;

    const nextRoundAlreadyExists = matches.some(
      (match) => match.round === nextRound,
    );

    if (nextRoundAlreadyExists) {
      return;
    }

    for (let i = 0; i < winners.length; i += 2) {
      if (winners[i + 1] === undefined) {
        return;
      }

      await this.matchRepo.create(
        new Match(
          0,
          tournamentId,
          winners[i],
          winners[i + 1],
          null,
          null,
          null,
          nextRound,
          MatchStatus.SCHEDULED,
          null,
        ),
      );
    }
  }

  async updateStatus(matchId: number, status: MatchStatus): Promise<boolean> {
    const match = await this.matchRepo.findById(matchId);

    if (match.id === 0 || match.status === MatchStatus.COMPLETED) {
      return false;
    }

    return this.matchRepo.updateStatus(matchId, status);
  }

  async delete(matchId: number): Promise<boolean> {
    const match = await this.matchRepo.findById(matchId);

    if (match.id === 0) {
      return false;
    }

    return this.matchRepo.delete(matchId);
  }
}