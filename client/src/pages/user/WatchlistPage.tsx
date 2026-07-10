import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../components/layout/Header";
import type { UserWatchlistDto } from "../../models/userwatchlist/UserWatchlistTypes/UserWatchlistDto";
import type { UserWatchlistResultDto } from "../../models/userwatchlist/UserWatchlistTypes/UserWatchlistResultDto";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { MatchStatus } from "../../enums/MatchStatus";

import tournamentImg from "../../assets/img/tournament.png";
import teamsImg from "../../assets/img/teams.png";
import { getImageSource } from "../../helpers/images/base64Image";
import type { IWatchlistAPIService } from "../../api_services/watchlist/IWatchlistAPIService";

const statusLabel: Record<TournamentStatus, string> = {
  [TournamentStatus.DRAFT]: "Nacrt",
  [TournamentStatus.REGISTRATION_OPEN]: "Prijave otvorene",
  [TournamentStatus.REGISTRATION_CLOSED]: "Prijave zatvorene",
  [TournamentStatus.IN_PROGRESS]: "U toku",
  [TournamentStatus.COMPLETED]: "Završen",
  [TournamentStatus.CANCELLED]: "Otkazan",
};

const matchStatusLabel: Record<MatchStatus, string> = {
  [MatchStatus.SCHEDULED]: "Zakazan",
  [MatchStatus.ONGOING]: "U toku",
  [MatchStatus.COMPLETED]: "Završen",
};

const formatDate = (value: Date | string | null): string => {
  if (!value) return "Nema datuma";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Nema datuma";

  return date.toLocaleString("sr-RS");
};

const formatScore = (result: UserWatchlistResultDto | null): string => {
  if (!result) return "Nema rezultata";

  if (result.team1Score === null || result.team2Score === null) {
    return matchStatusLabel[result.status];
  }

  return `${result.team1Score} - ${result.team2Score}`;
};

type WatchlistPageProps = {
  watchlistApi: IWatchlistAPIService;
};

export default function WatchlistPage({ watchlistApi }: WatchlistPageProps) {
  const navigate = useNavigate();

  const [watchlist, setWatchlist] = useState<UserWatchlistDto[]>([]);
  const [latestResults, setLatestResults] = useState<UserWatchlistResultDto[]>([]);
  const [statusFilter, setStatusFilter] = useState("svi");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [removingTournamentId, setRemovingTournamentId] = useState<number | null>(null);

  const loadWatchlist = async (): Promise<void> => {
    setLoading(true);
    setMessage("");

    const [watchlistResponse, resultsResponse] = await Promise.all([
      watchlistApi.getMyWatchlist(),
      watchlistApi.getMyWatchlistResults(30),
    ]);

    if (watchlistResponse.success) {
      setWatchlist(watchlistResponse.data ?? []);
    } else {
      setMessage(watchlistResponse.message ?? "Greška pri učitavanju watchlist-e.");
    }

    if (resultsResponse.success) {
      setLatestResults(resultsResponse.data ?? []);
    }

    setLoading(false);
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadWatchlist();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const filteredWatchlist = useMemo(() => {
    return watchlist.filter(
      (item) => statusFilter === "svi" || item.status === statusFilter,
    );
  }, [statusFilter, watchlist]);

  const removeFromWatchlist = async (tournamentId: number): Promise<void> => {
    setRemovingTournamentId(tournamentId);
    setMessage("");

    const response = await watchlistApi.remove(tournamentId);

    if (!response.success) {
      setMessage(response.message ?? "Turnir nije uklonjen sa watchlist-e.");
      setRemovingTournamentId(null);
      return;
    }

    setWatchlist((previous) =>
      previous.filter((item) => item.tournamentId !== tournamentId),
    );
    setLatestResults((previous) =>
      previous.filter((item) => item.tournamentId !== tournamentId),
    );
    setRemovingTournamentId(null);
  };

  return (
    <>
      <Header />
      <main className="lista-main">
        <div className="lista-panel" style={{ width: "80%" }}>
          <h2>Watchlist</h2>

          <div className="filtriranje-turnira">
            Praćeni turniri
            <div className="filter-field">
              <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>
                Status:
              </h3>
              <select
                className="select-field"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="svi">Svi</option>
                {Object.values(TournamentStatus).map((status) => (
                  <option key={status} value={status}>
                    {statusLabel[status]}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <button
                className="turnir-obrisi izmeni"
                style={{ height: "1.6vw" }}
                onClick={() => {
                  void loadWatchlist();
                }}
              >
                Osveži
              </button>
            </div>
          </div>

          {message && (
            <p style={{ color: "red", textAlign: "center", padding: "0.6vw" }}>
              {message}
            </p>
          )}

          {loading && <p style={{ padding: "1vw" }}>Učitavanje...</p>}

          {!loading && filteredWatchlist.length === 0 && (
            <p style={{ padding: "1vw", textAlign: "center" }}>
              Nema turnira na watchlist-i.
            </p>
          )}

          <div className="lista-divova">
            {filteredWatchlist.map((item) => (
              <div className="turnir" key={item.tournamentId}>
                <img className="slika-igrice" src={getImageSource(item.gameLogo, tournamentImg)} alt="" />

                <div className="turnir-info">
                  <h3 id="naziv-turnira">{item.tournamentName}</h3>
                  <div className="turnir-details">
                    <h4 className="turnir-informacija">
                      Igra
                      <br />
                      <span style={{ color: "rgb(221, 202, 0)" }}>
                        {item.gameName}
                      </span>
                    </h4>

                    <h4 className="turnir-informacija">
                      Status
                      <br />
                      <span style={{ color: "rgb(189, 225, 255)" }}>
                        {statusLabel[item.status]}
                      </span>
                    </h4>

                    <h4 className="turnir-informacija">
                      Poslednji rezultat
                      <br />
                      <span style={{ color: "var(--accent2)" }}>
                        {formatScore(item.latestResult)}
                      </span>
                    </h4>

                    <h4 className="turnir-informacija">
                      Dodato
                      <br />
                      <span style={{ color: "rgb(189, 225, 255)" }}>
                        {formatDate(item.addedAt)}
                      </span>
                    </h4>
                  </div>
                </div>

                <button
                  className="turnir-obrisi izmeni"
                  onClick={() => navigate(`/tournaments/${item.tournamentId}`)}
                >
                  Pogledaj
                </button>

                <button
                  className="turnir-obrisi"
                  disabled={removingTournamentId === item.tournamentId}
                  style={{ opacity: removingTournamentId === item.tournamentId ? 0.6 : 1 }}
                  onClick={() => {
                    void removeFromWatchlist(item.tournamentId);
                  }}
                >
                  Otprati
                </button>
              </div>
            ))}
          </div>

          <br />
          <h2>Najnoviji rezultati</h2>
          <br />

          <div className="lista-divova">
            {!loading && latestResults.length === 0 && (
              <p style={{ padding: "1vw", textAlign: "center" }}>
                Još nema završenih mečeva za praćene turnire.
              </p>
            )}

            {latestResults.map((result) => (
              <div
                className="watchlist-match-card"
                key={result.matchId}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/matches/${result.matchId}`)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigate(`/matches/${result.matchId}`);
                  }
                }}
              >
                <div className="my-match-team my-match-team-left">
                  <img
                    className="my-match-team-logo"
                    src={getImageSource(result.team1Logo, teamsImg)}
                    alt=""
                  />
                  <h3 className="my-match-team-name">{result.team1Name || "TBD"}</h3>
                </div>

                <div className="my-match-info">
                  <h3 className="my-match-score">
                    {formatScore(result)}
                  </h3>
                  <p className="my-match-meta">
                    {result.tournamentName}
                  </p>
                  <p className="my-match-meta">
                    Runda <span>{result.round}</span> · {formatDate(result.resultEnteredAt)}
                  </p>
                </div>

                <div className="my-match-team my-match-team-right">
                  <h3 className="my-match-team-name">{result.team2Name || "TBD"}</h3>
                  <img
                    className="my-match-team-logo"
                    src={getImageSource(result.team2Logo, teamsImg)}
                    alt=""
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
