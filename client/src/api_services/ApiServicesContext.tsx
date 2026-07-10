import { createContext, useContext, type ReactNode } from "react";

import type { IAuditAPIService } from "./audit/IAuditAPIService";
import { auditApi } from "./audit/AuditAPIService";
import type { IAuthAPIService } from "./auth/IAuthAPIService";
import { authApi } from "./auth/AuthAPIService";
import type { IGameAPIService } from "./games/IGameAPIService";
import { gameApi } from "./games/GameAPIService";
import type { IHealthAPIService } from "./health/IHealthAPIService";
import { healthApi } from "./health/HealthAPIService";
import type { IMatchAPIService } from "./matches/IMatchAPIService";
import { matchApi } from "./matches/MatchAPIService";
import type { ITeamAPIService } from "./teams/ITeamAPIService";
import { teamApi } from "./teams/TeamAPIService";
import type { ITournamentAPIService } from "./tournaments/ITournamentAPIService";
import { tournamentApi } from "./tournaments/TournamentAPIService";
import type { IUsersAPIService } from "./users/IUsersAPIService";
import { usersApi } from "./users/UsersAPIService";
import type { IWatchlistAPIService } from "./watchlist/IWatchlistAPIService";
import { watchlistApi } from "./watchlist/WatchlistAPIService";

export type ApiServices = {
  auditApi: IAuditAPIService;
  authApi: IAuthAPIService;
  gameApi: IGameAPIService;
  healthApi: IHealthAPIService;
  matchApi: IMatchAPIService;
  teamApi: ITeamAPIService;
  tournamentApi: ITournamentAPIService;
  usersApi: IUsersAPIService;
  watchlistApi: IWatchlistAPIService;
};

const defaultApiServices: ApiServices = {
  auditApi,
  authApi,
  gameApi,
  healthApi,
  matchApi,
  teamApi,
  tournamentApi,
  usersApi,
  watchlistApi,
};

const ApiServicesContext = createContext<ApiServices>(defaultApiServices);

type ApiServicesProviderProps = {
  services: ApiServices;
  children: ReactNode;
};

export function ApiServicesProvider({ services, children }: ApiServicesProviderProps) {
  return (
    <ApiServicesContext.Provider value={services}>
      {children}
    </ApiServicesContext.Provider>
  );
}

export function useApiServices(): ApiServices {
  return useContext(ApiServicesContext);
}
