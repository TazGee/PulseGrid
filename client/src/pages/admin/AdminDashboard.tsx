import { useMemo } from "react";
import Header from "../../components/layout/Header";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { useNavigate } from "react-router-dom";
import { DashboardActionCard } from "../../components/cards/DashboardActionCard";
import {
  DashboardPreviewCarousel,
  type DashboardPreviewSlide,
} from "../../components/dashboard/DashboardPreviewCarousel";
import {
  GamesCatalogPreview,
  GenerateBracketPreview,
  InvitationsPreview,
  ManageTournamentsPreview,
  MatchResultsPreview,
  MyMatchesPreview,
  MyTeamsPreview,
  RegistrationsPreview,
  WatchlistPreview,
} from "../../components/dashboard/DashboardPreviews";
import { useDashboardPreviewData } from "../../hooks/dashboard/useDashboardPreviewData";
import type { IGameAPIService } from "../../api_services/games/IGameAPIService";
import type { IMatchAPIService } from "../../api_services/matches/IMatchAPIService";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";
import type { ITournamentAPIService } from "../../api_services/tournaments/ITournamentAPIService";
import type { IWatchlistAPIService } from "../../api_services/watchlist/IWatchlistAPIService";

import admin from "../../assets/img/admin.png";
import lout from "../../assets/img/logout.png";
import teams from "../../assets/img/teams.png";
import health from "../../assets/img/health.png";
import log from "../../assets/img/log.png";
import application from "../../assets/img/application.png";
import joystick from "../../assets/img/joystick.png";
import tournament from "../../assets/img/tournament.png";
import watchlist from "../../assets/img/watchlist.png";
import crown from "../../assets/img/crown.png";

type AdminDashboardProps = {
  teamApi: ITeamAPIService;
  matchApi: IMatchAPIService;
  watchlistApi: IWatchlistAPIService;
  tournamentApi: ITournamentAPIService;
  gameApi: IGameAPIService;
};

export default function AdminDashboard({
  teamApi,
  matchApi,
  watchlistApi,
  tournamentApi,
  gameApi,
}: AdminDashboardProps) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const previewServices = useMemo(
    () => ({ teamApi, matchApi, watchlistApi, tournamentApi, gameApi }),
    [teamApi, matchApi, watchlistApi, tournamentApi, gameApi],
  );

  const { rows } = useDashboardPreviewData(
    previewServices,
    user?.id ?? null,
    true,
  );

  const tournamentAndGameSlides: DashboardPreviewSlide[] = [
    {
      title: "Moji timovi",
      iconSrc: teams,
      description:
        "Brzi pregled vaših stvarnih timova, njihovih logoa, broja članova i vaše uloge u timu.",
      buttonText: "Otvori stranicu…",
      onOpen: () => navigate("/my_teams"),
      preview: <MyTeamsPreview rows={rows.myTeams} />,
    },
    {
      title: "Pozivnice",
      iconSrc: application,
      description:
        "Pregled trenutnih pozivnica za timove, sa nazivom tima, logoom tima i statusom pozivnice.",
      buttonText: "Otvori stranicu…",
      onOpen: () => navigate("/invitations"),
      preview: <InvitationsPreview rows={rows.invitations} />,
    },
    {
      title: "Moji mečevi",
      iconSrc: joystick,
      description:
        "Skraćeni prikaz stvarnih mečeva za vaše timove, sa rundom, logoom tima i trenutnim rezultatom ili statusom.",
      buttonText: "Otvori stranicu…",
      onOpen: () => navigate("/my_matches"),
      preview: <MyMatchesPreview rows={rows.myMatches} />,
    },
    {
      title: "Watchlist",
      iconSrc: watchlist,
      description:
        "Pregled turnira koje pratite, zajedno sa slikom igre, nazivom igre i statusom turnira.",
      buttonText: "Otvori stranicu…",
      onOpen: () => navigate("/watchlist"),
      preview: <WatchlistPreview rows={rows.watchlist} />,
    },
  ];

  const managementSlides: DashboardPreviewSlide[] = [
    {
      title: "Upravljanje turnirima",
      iconSrc: tournament,
      description:
        "Preview stvarnih turnira iz sistema, sa slikom igre, brojem prijavljenih timova i trenutnim statusom.",
      buttonText: "Otvori stranicu…",
      onOpen: () => navigate("/admin/manage_tournaments"),
      preview: <ManageTournamentsPreview rows={rows.tournaments} />,
    },
    {
      title: "Upravljanje prijavama",
      iconSrc: application,
      description:
        "Pregled stvarnih prijava za prvi dostupni turnir, zajedno sa statusom svake prijave.",
      buttonText: "Otvori stranicu…",
      onOpen: () => navigate("/admin/tournament_registrations"),
      preview: <RegistrationsPreview rows={rows.registrations} />,
    },
    {
      title: "Generisanje bracket-a",
      iconSrc: tournament,
      description:
        "Preview stvarnih mečeva iz bracket-a prvog dostupnog turnira, sa logoom tima i rezultatom ili statusom.",
      buttonText: "Otvori stranicu…",
      onOpen: () => navigate("/admin/generate_bracket"),
      preview: <GenerateBracketPreview rows={rows.bracket} />,
    },
    {
      title: "Katalog igara",
      iconSrc: joystick,
      description:
        "Pregled stvarnih igara iz kataloga, sa slikom igre, žanrom i brojem aktivnih turnira.",
      buttonText: "Otvori stranicu…",
      onOpen: () => navigate("/admin/edit_games"),
      preview: <GamesCatalogPreview rows={rows.games} />,
    },
    {
      title: "Upravljanje rezultatima mečeva",
      iconSrc: crown,
      description:
        "Skraćeni prikaz stvarnih mečeva za unos i pregled rezultata kroz administratorski panel.",
      buttonText: "Otvori stranicu…",
      onOpen: () => navigate("/admin/match_results"),
      preview: <MatchResultsPreview rows={rows.matchResults} />,
    },
  ];

  return (
    <>
      <Header />
      <main className="dashboard-main">
        <div className="dashboard-page-container">
          <h1 className="dashboard-section-title">- OPŠTE -</h1>

          <div className="dashboard-grid-container dashboard-general-grid">
            <DashboardActionCard
              imageSrc={admin}
              title="Izmenite profil"
              description="Promenite osnovne podatke profila, korisničko ime, ime i prezime, email i profilnu sliku."
              buttonText="Izmenite profil"
              onClick={() => navigate("/edit_profile")}
            />

            <DashboardActionCard
              imageSrc={lout}
              title="Izlogujte se"
              description="Odjavite se sa naloga. Za ponovno korišćenje administratorskih opcija biće potrebna nova prijava."
              buttonText="Izlogujte se"
              onClick={() => {
                logout();
                navigate("/landing_page");
              }}
            />
          </div>

          <h1 className="dashboard-section-title">- TURNIRI I IGRE -</h1>

          <DashboardPreviewCarousel slides={tournamentAndGameSlides} />

          <h1 className="dashboard-section-title">- UPRAVLJANJE -</h1>

          <DashboardPreviewCarousel slides={managementSlides} />

          <h1 className="dashboard-section-title">- JOŠ ADMIN OPCIJA -</h1>

          <div className="dashboard-grid-container dashboard-admin-bottom-grid">
            <DashboardActionCard
              imageSrc={teams}
              title="Svi korisnici"
              description="Pregled svih korisnika sistema i izmena njihovih uloga kada je to potrebno."
              buttonText="Pogledajte listu korisnika"
              onClick={() => navigate("/admin/users")}
            />

            <DashboardActionCard
              imageSrc={health}
              title="Health dashboard"
              description="Praćenje health statusa i opterećenosti baze podataka u realnom vremenu."
              buttonText="Otvorite health dashboard"
              onClick={() => navigate("/admin/health")}
            />

            <DashboardActionCard
              imageSrc={log}
              title="Audit log"
              description="Pregled zabeleženih akcija korisnika i administratorskih aktivnosti u aplikaciji."
              buttonText="Pregled audit loga"
              onClick={() => navigate("/admin/audit")}
            />
          </div>
        </div>
      </main>
    </>
  );
}
