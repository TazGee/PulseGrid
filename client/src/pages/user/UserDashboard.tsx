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
  InvitationsPreview,
  MyMatchesPreview,
  MyTeamsPreview,
  WatchlistPreview,
} from "../../components/dashboard/DashboardPreviews";
import { useDashboardPreviewData } from "../../hooks/dashboard/useDashboardPreviewData";
import type { IMatchAPIService } from "../../api_services/matches/IMatchAPIService";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";
import type { IWatchlistAPIService } from "../../api_services/watchlist/IWatchlistAPIService";

import admin from "../../assets/img/admin.png";
import lout from "../../assets/img/logout.png";
import teams from "../../assets/img/teams.png";
import application from "../../assets/img/application.png";
import joystick from "../../assets/img/joystick.png";
import watchlist from "../../assets/img/watchlist.png";

type UserDashboardProps = {
  teamApi: ITeamAPIService;
  matchApi: IMatchAPIService;
  watchlistApi: IWatchlistAPIService;
};

export default function UserDashboard({
  teamApi,
  matchApi,
  watchlistApi,
}: UserDashboardProps) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const previewServices = useMemo(
    () => ({ teamApi, matchApi, watchlistApi }),
    [teamApi, matchApi, watchlistApi],
  );

  const { rows } = useDashboardPreviewData(
    previewServices,
    user?.id ?? null,
    false,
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
              description="Odjavite se sa naloga. Za ponovno korišćenje korisničkih opcija biće potrebna nova prijava."
              buttonText="Izlogujte se"
              onClick={() => {
                logout();
                navigate("/landing_page");
              }}
            />
          </div>

          <h1 className="dashboard-section-title">- TURNIRI I IGRE -</h1>

          <DashboardPreviewCarousel slides={tournamentAndGameSlides} />
        </div>
      </main>
    </>
  );
}
