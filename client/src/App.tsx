import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/protected_route/ProtectedRoute";

import LoginPage    from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import NotFoundPage from "./pages/not_found/NotFoundPage";
import LandingPage from "./pages/landing/LandingPage";
import GamesPage from "./pages/games/GamesPage";
import TournamentsPage from "./pages/tournaments/TournamentsPage";
import AboutPage from "./pages/about/AboutPage";

import UserDashboard from "./pages/user/UserDashboard";

import AdminDashboard from "./pages/admin/AdminDashboard";
import UsersPage from "./pages/admin/UsersPage";
import GamesCatalogPage from "./pages/admin/GamesCatalogPage";
import EditProfilePage from "./pages/user/EditProfilePage";
import MyTeamsPage from "./pages/user/MyTeamsPage";
import MyMatchesPage from "./pages/user/MyMatchesPage";
import WatchlistPage from "./pages/user/WatchlistPage";
import EditTeamPage from "./pages/user/EditTeamPage";
import TournamentRegistrationPage from "./pages/user/TournamentRegistrationPage";
import ManageTournamentsPage from "./pages/admin/ManageTournamentsPage";
import RegistrationManagerPage from "./pages/admin/RegistrationManagerPage";
import MatchResultInputPage from "./pages/admin/MatchResultInputPage";
import GenerateBracketPage from "./pages/admin/GenerateBracketPage";
import HealthPage from "./pages/admin/HealthPage";
import AuditLogPage from "./pages/admin/AuditLogPage";
import CreateTournamentPage from "./pages/admin/CreateTournamentPage";
import EditTournamentPage from "./pages/admin/EditTournamentPage";
import CreateGamePage from "./pages/admin/CreateGamePage";
import CreateTeamPage from "./pages/user/CreateTeamPage";
import TournamentBracketPage from "./pages/user/TournamentBracketPage";
import PublicTeamProfilePage from "./pages/teams/PublicTeamProfilePage";
import InvitationsPage from "./pages/invitations/InvitationsPage";
import MatchDetailsPage from "./pages/matches/MatchDetailsPage";


import { auditApi as auditApiImplementation } from "./api_services/audit/AuditAPIService";
import { authApi as authApiImplementation } from "./api_services/auth/AuthAPIService";
import { gameApi as gameApiImplementation } from "./api_services/games/GameAPIService";
import { healthApi as healthApiImplementation } from "./api_services/health/HealthAPIService";
import { matchApi as matchApiImplementation } from "./api_services/matches/MatchAPIService";
import { teamApi as teamApiImplementation } from "./api_services/teams/TeamAPIService";
import { tournamentApi as tournamentApiImplementation } from "./api_services/tournaments/TournamentAPIService";
import { usersApi as usersApiImplementation } from "./api_services/users/UsersAPIService";
import { watchlistApi as watchlistApiImplementation } from "./api_services/watchlist/WatchlistAPIService";
import { ApiServicesProvider, type ApiServices } from "./api_services/ApiServicesContext";

const apiServices: ApiServices = {
  auditApi: auditApiImplementation,
  authApi: authApiImplementation,
  gameApi: gameApiImplementation,
  healthApi: healthApiImplementation,
  matchApi: matchApiImplementation,
  teamApi: teamApiImplementation,
  tournamentApi: tournamentApiImplementation,
  usersApi: usersApiImplementation,
  watchlistApi: watchlistApiImplementation,
};

export default function App() {
  const {
    auditApi,
    authApi,
    gameApi,
    healthApi,
    matchApi,
    teamApi,
    tournamentApi,
    usersApi,
    watchlistApi,
  } = apiServices;

  return (
    <ApiServicesProvider services={apiServices}>
      <Routes>
      <Route path="/login"            element={<LoginPage authApi={authApi} />} />
      <Route path="/register"         element={<RegisterPage authApi={authApi} />} />
      <Route path="/landing_page"     element={<LandingPage />} />
      <Route path="/games"            element={<GamesPage gameApi={gameApi} />} />
      <Route path="/tournaments"      element={<TournamentsPage tournamentApi={tournamentApi} />} />
      <Route path="/about"            element={<AboutPage />} />
      <Route path="/team/:id"         element={<PublicTeamProfilePage teamApi={teamApi} matchApi={matchApi} />} />
      <Route path="/tournaments/:id"  element={<TournamentBracketPage tournamentApi={tournamentApi} matchApi={matchApi} watchlistApi={watchlistApi} />} />
      <Route path="/matches/:id"      element={<MatchDetailsPage matchApi={matchApi} teamApi={teamApi} />} />

      <Route path="/dashboard"                element={<ProtectedRoute requiredRole="gamer"><UserDashboard teamApi={teamApi} matchApi={matchApi} watchlistApi={watchlistApi} /></ProtectedRoute>} />
      <Route path="/edit_profile"             element={<ProtectedRoute requiredRole="gamer"><EditProfilePage usersApi={usersApi} /></ProtectedRoute>} />
      <Route path="/my_teams"                 element={<ProtectedRoute requiredRole="gamer"><MyTeamsPage teamApi={teamApi} /></ProtectedRoute>} />
      <Route path="/my_matches"               element={<ProtectedRoute requiredRole="gamer"><MyMatchesPage matchApi={matchApi} teamApi={teamApi} /></ProtectedRoute>} />
      <Route path="/watchlist"                element={<ProtectedRoute requiredRole="gamer"><WatchlistPage watchlistApi={watchlistApi} /></ProtectedRoute>} />
      <Route path="/create_team"              element={<ProtectedRoute requiredRole="gamer"><CreateTeamPage teamApi={teamApi} /></ProtectedRoute>} />
      <Route path="/edit_team"                element={<ProtectedRoute requiredRole="gamer"><EditTeamPage teamApi={teamApi} /></ProtectedRoute>} />
      <Route path="/tournament_registration"  element={<ProtectedRoute requiredRole="gamer"><TournamentRegistrationPage tournamentApi={tournamentApi} teamApi={teamApi} /></ProtectedRoute>} />
      <Route path="/invitations"              element={<ProtectedRoute requiredRole="gamer"><InvitationsPage teamApi={teamApi} /></ProtectedRoute>} />

      <Route path="/admin"                          element={<ProtectedRoute requiredRole="admin"><AdminDashboard teamApi={teamApi} matchApi={matchApi} watchlistApi={watchlistApi} tournamentApi={tournamentApi} gameApi={gameApi} /></ProtectedRoute>} />
      <Route path="/admin/users"                    element={<ProtectedRoute requiredRole="admin"><UsersPage usersApi={usersApi} /></ProtectedRoute>} />
      <Route path="/admin/create_tournament"        element={<ProtectedRoute requiredRole="admin"><CreateTournamentPage tournamentApi={tournamentApi} gameApi={gameApi} /></ProtectedRoute>} />
      <Route path="/admin/edit_tournament"          element={<ProtectedRoute requiredRole="admin"><EditTournamentPage tournamentApi={tournamentApi} gameApi={gameApi} /></ProtectedRoute>} />
      <Route path="/admin/manage_tournaments"       element={<ProtectedRoute requiredRole="admin"><ManageTournamentsPage tournamentApi={tournamentApi} /></ProtectedRoute>} />
      <Route path="/admin/tournament_registrations" element={<ProtectedRoute requiredRole="admin"><RegistrationManagerPage tournamentApi={tournamentApi} /></ProtectedRoute>} />
      <Route path="/admin/match_results"            element={<ProtectedRoute requiredRole="admin"><MatchResultInputPage tournamentApi={tournamentApi} matchApi={matchApi} /></ProtectedRoute>} />
      <Route path="/admin/generate_bracket"         element={<ProtectedRoute requiredRole="admin"><GenerateBracketPage tournamentApi={tournamentApi} matchApi={matchApi} /></ProtectedRoute>} />
      <Route path="/admin/create_game"              element={<ProtectedRoute requiredRole="admin"><CreateGamePage gameApi={gameApi} /></ProtectedRoute>} />
      <Route path="/admin/edit_games"               element={<ProtectedRoute requiredRole="admin"><GamesCatalogPage gameApi={gameApi} /></ProtectedRoute>} />
      <Route path="/admin/health"                   element={<ProtectedRoute requiredRole="admin"><HealthPage healthApi={healthApi} /></ProtectedRoute>} />
      <Route path="/admin/audit"                    element={<ProtectedRoute requiredRole="admin"><AuditLogPage auditApi={auditApi} usersApi={usersApi} /></ProtectedRoute>} />

      <Route path="/"    element={<Navigate to="/landing_page" replace />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*"    element={<Navigate to="/404" replace />} />
      </Routes>
    </ApiServicesProvider>
  );
}
