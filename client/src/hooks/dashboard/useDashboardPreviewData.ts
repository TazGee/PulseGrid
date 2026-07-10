import { useEffect, useState } from "react";

import type { IGameAPIService } from "../../api_services/games/IGameAPIService";
import type { IMatchAPIService } from "../../api_services/matches/IMatchAPIService";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";
import type { ITournamentAPIService } from "../../api_services/tournaments/ITournamentAPIService";
import type { IWatchlistAPIService } from "../../api_services/watchlist/IWatchlistAPIService";
import { MatchStatus } from "../../enums/MatchStatus";
import type { MatchStatus as MatchStatusType } from "../../enums/MatchStatus";
import { RegistrationStatus } from "../../enums/RegistrationStatus";
import type { RegistrationStatus as RegistrationStatusType } from "../../enums/RegistrationStatus";
import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";
import type { TeamInvitationStatus as TeamInvitationStatusType } from "../../enums/TeamInvitationStatus";
import { TournamentStatus } from "../../enums/TournamentStatus";
import type { TournamentStatus as TournamentStatusType } from "../../enums/TournamentStatus";
import type { MatchDto } from "../../models/match/MatchTypes/MatchDto";
import type { TeamDto } from "../../models/team/TeamTypes/TeamDto";
import type { TournamentDto } from "../../models/tournament/TournamentTypes/TournamentDto";
import type { DashboardPreviewRows } from "../../types/dashboard/DashboardPreviewRow";

import applicationImage from "../../assets/img/application.png";
import joystickImage from "../../assets/img/joystick.png";
import teamImage from "../../assets/img/teams.png";
import tournamentImage from "../../assets/img/tournament.png";
import watchlistImage from "../../assets/img/watchlist.png";
import crownImage from "../../assets/img/crown.png";
import { getImageSource } from "../../helpers/images/base64Image";

const EMPTY_ROWS: DashboardPreviewRows = {
  myTeams: [],
  invitations: [],
  myMatches: [],
  watchlist: [],
  tournaments: [],
  registrations: [],
  bracket: [],
  games: [],
  matchResults: [],
};

const matchStatusLabel: Record<MatchStatusType, string> = {
  [MatchStatus.SCHEDULED]: "Zakazan",
  [MatchStatus.ONGOING]: "U toku",
  [MatchStatus.COMPLETED]: "Završen",
};

const registrationStatusLabel: Record<RegistrationStatusType, string> = {
  [RegistrationStatus.PENDING]: "Na čekanju",
  [RegistrationStatus.CONFIRMED]: "Potvrđena",
  [RegistrationStatus.DISQUALIFIED]: "Diskvalifikovana",
};

const invitationStatusLabel: Record<TeamInvitationStatusType, string> = {
  [TeamInvitationStatus.PENDING]: "Na čekanju",
  [TeamInvitationStatus.ACCEPTED]: "Prihvaćena",
  [TeamInvitationStatus.DECLINED]: "Odbijena",
};

const tournamentStatusLabel: Record<TournamentStatusType, string> = {
  [TournamentStatus.DRAFT]: "Nacrt",
  [TournamentStatus.REGISTRATION_OPEN]: "Prijave otvorene",
  [TournamentStatus.REGISTRATION_CLOSED]: "Prijave zatvorene",
  [TournamentStatus.IN_PROGRESS]: "U toku",
  [TournamentStatus.COMPLETED]: "Završen",
  [TournamentStatus.CANCELLED]: "Otkazan",
};

const takeFirst = <T,>(items: T[], count: number): T[] => items.slice(0, count);

const getScoreLabel = (match: MatchDto): string => {
  if (match.team1Score === null || match.team2Score === null) {
    return matchStatusLabel[match.status];
  }

  return `${match.team1Score} : ${match.team2Score}`;
};

const getUniqueMatches = (matchLists: MatchDto[][]): MatchDto[] => {
  return Array.from(
    new Map(matchLists.flat().map((match) => [match.id, match])).values(),
  ).sort((first, second) => {
    if (first.status !== second.status) {
      return first.status.localeCompare(second.status);
    }

    return first.round - second.round;
  });
};

const getTeamRoleLabel = (team: TeamDto, userId: number | null): string => {
  if (userId !== null && team.captainId === userId) {
    return "Kapiten";
  }

  return "Član";
};

export type DashboardPreviewDataServices = {
  teamApi: ITeamAPIService;
  matchApi: IMatchAPIService;
  watchlistApi: IWatchlistAPIService;
  tournamentApi?: ITournamentAPIService;
  gameApi?: IGameAPIService;
};

export type UseDashboardPreviewDataResult = {
  rows: DashboardPreviewRows;
  loading: boolean;
};

export const useDashboardPreviewData = (
  services: DashboardPreviewDataServices,
  userId: number | null,
  includeAdminData: boolean,
): UseDashboardPreviewDataResult => {
  const [rows, setRows] = useState<DashboardPreviewRows>(EMPTY_ROWS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setLoading(true);

      const teamsResponse = await services.teamApi.getMyTeams();
      const teams = teamsResponse.success ? teamsResponse.data ?? [] : [];

      const matchLists = await Promise.all(
        teams.map(async (team) => {
          const response = await services.matchApi.getByTeam(team.id);
          return response.success ? response.data ?? [] : [];
        }),
      );

      const matches = getUniqueMatches(matchLists);

      const [invitationsResponse, watchlistResponse] = await Promise.all([
        services.teamApi.getMyInvitations(),
        services.watchlistApi.getMyWatchlist(),
      ]);

      const invitations = invitationsResponse.success
        ? invitationsResponse.data ?? []
        : [];

      const watchlist = watchlistResponse.success
        ? watchlistResponse.data ?? []
        : [];

      const nextRows: DashboardPreviewRows = {
        ...EMPTY_ROWS,
        myTeams: takeFirst(teams, 3).map((team) => ({
          id: String(team.id),
          imageSrc: getImageSource(team.logo, teamImage),
          title: `[${team.tag}] ${team.name}`,
          meta: `${team.members.length} članova`,
          status: getTeamRoleLabel(team, userId),
        })),
        invitations: takeFirst(invitations, 3).map((invitation) => ({
          id: String(invitation.invitationId),
          imageSrc: getImageSource(invitation.teamLogo, applicationImage),
          title: `[${invitation.teamTag}] ${invitation.teamName}`,
          meta: "Pozivnica za tim",
          status: invitationStatusLabel[invitation.status],
        })),
        myMatches: takeFirst(matches, 3).map((match) => ({
          id: String(match.id),
          imageSrc: getImageSource(match.team1Logo ?? match.team2Logo, joystickImage),
          title: `${match.team1Name} vs ${match.team2Name}`,
          meta: `Runda ${match.round}`,
          status: getScoreLabel(match),
        })),
        watchlist: takeFirst(watchlist, 3).map((item) => ({
          id: String(item.tournamentId),
          imageSrc: getImageSource(item.gameLogo, watchlistImage),
          title: item.tournamentName,
          meta: item.gameName,
          status: tournamentStatusLabel[item.status],
        })),
      };

      if (includeAdminData && services.tournamentApi && services.gameApi) {
        const [tournamentsResponse, gamesResponse] = await Promise.all([
          services.tournamentApi.getAll(),
          services.gameApi.getAll(),
        ]);

        const tournaments = tournamentsResponse.success
          ? tournamentsResponse.data ?? []
          : [];

        const games = gamesResponse.success ? gamesResponse.data ?? [] : [];

        nextRows.tournaments = takeFirst(tournaments, 3).map((tournament) => ({
          id: String(tournament.id),
          imageSrc: getImageSource(tournament.gameLogo, tournamentImage),
          title: tournament.name,
          meta: `${tournament.gameName} • ${tournament.currentTeams}/${tournament.maxTeams} timova`,
          status: tournamentStatusLabel[tournament.status],
        }));

        const selectedTournament = tournaments[0];

        if (selectedTournament) {
          const [registrationsResponse, bracketMatchesResponse] = await Promise.all([
            services.tournamentApi.getRegistrations(selectedTournament.id),
            services.matchApi.getByTournament(selectedTournament.id),
          ]);

          const registrations = registrationsResponse.success
            ? registrationsResponse.data ?? []
            : [];

          const bracketMatches = bracketMatchesResponse.success
            ? bracketMatchesResponse.data ?? []
            : [];

          nextRows.registrations = takeFirst(registrations, 3).map((registration) => ({
            id: `${registration.tournamentId}-${registration.teamId}`,
            imageSrc: tournamentImage,
            title: `[${registration.teamTag}] ${registration.teamName}`,
            meta: selectedTournament.name,
            status: registrationStatusLabel[registration.status],
          }));

          nextRows.bracket = takeFirst(bracketMatches, 3).map((match) => ({
            id: String(match.id),
            imageSrc: getImageSource(match.team1Logo ?? selectedTournament.gameLogo, tournamentImage),
            title: `${match.team1Name} vs ${match.team2Name}`,
            meta: `${selectedTournament.name} • Runda ${match.round}`,
            status: getScoreLabel(match),
          }));
        }

        nextRows.games = takeFirst(games, 3).map((game) => ({
          id: String(game.id),
          imageSrc: getImageSource(game.logo, joystickImage),
          title: game.name,
          meta: `${game.genre} • ${game.maxPlayersPerTeam} igrača po timu`,
          status: `${game.activeTournaments} turnira`,
        }));

        const matchResultLists = await Promise.all(
          takeFirst(tournaments, 3).map(async (tournament: TournamentDto) => {
            const response = await services.matchApi.getByTournament(tournament.id);
            return response.success
              ? (response.data ?? []).map((match) => ({ match, tournament }))
              : [];
          }),
        );

        nextRows.matchResults = takeFirst(matchResultLists.flat(), 3).map(
          ({ match, tournament }) => ({
            id: String(match.id),
            imageSrc: getImageSource(match.winnerTeamLogo ?? match.team1Logo ?? match.team2Logo, crownImage),
            title: `${match.team1Name} vs ${match.team2Name}`,
            meta: `${tournament.name} • Runda ${match.round}`,
            status: getScoreLabel(match),
          }),
        );
      }

      if (!isMounted) {
        return;
      }

      setRows(nextRows);
      setLoading(false);
    };

    void loadData();

    return () => {
      isMounted = false;
    };
  }, [includeAdminData, services, userId]);

  return { rows, loading };
};
