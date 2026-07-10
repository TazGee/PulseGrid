import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Header from "../../components/layout/Header";
import type { TournamentDto } from "../../models/tournament/TournamentTypes/TournamentDto";
import type { MatchDto } from "../../models/match/MatchTypes/MatchDto";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { MatchStatus } from "../../enums/MatchStatus";

import joystickImg from "../../assets/img/joystick.png";
import teamsImg from "../../assets/img/teams.png";
import moneyImg from "../../assets/img/money.png";
import statusImg from "../../assets/img/status.png";
import calendarImg from "../../assets/img/calendar.png";
import tournamentImg from "../../assets/img/tournament.png";
import { getImageSource } from "../../helpers/images/base64Image";

import { useAuth } from "../../hooks/auth/useAuthHook";
import type { IMatchAPIService } from "../../api_services/matches/IMatchAPIService";
import type { ITournamentAPIService } from "../../api_services/tournaments/ITournamentAPIService";
import type { IWatchlistAPIService } from "../../api_services/watchlist/IWatchlistAPIService";

const statusLabel: Record<TournamentStatus, string> = {
  [TournamentStatus.DRAFT]: "Nacrt",
  [TournamentStatus.REGISTRATION_OPEN]: "Aktivne prijave",
  [TournamentStatus.REGISTRATION_CLOSED]: "Prijave zatvorene",
  [TournamentStatus.IN_PROGRESS]: "U toku",
  [TournamentStatus.COMPLETED]: "Završen",
  [TournamentStatus.CANCELLED]: "Otkazan",
};

const formatLabel: Record<string, string> = {
  single_elimination: "Single Elimination",
  double_elimination: "Double Elimination",
  round_robin: "Round Robin",
};

function getRoundName(roundIndex: number, totalRounds: number): string {
  const remaining = totalRounds - roundIndex;

  if (remaining === 1) return "Finale";
  if (remaining === 2) return "Polufinale";
  if (remaining === 3) return "Četvrtfinale";
  if (remaining === 4) return "Osmina finala";

  return `Runda ${roundIndex + 1}`;
}

type TournamentBracketPageProps = {
  matchApi: IMatchAPIService;
  tournamentApi: ITournamentAPIService;
  watchlistApi: IWatchlistAPIService;
};

export default function TournamentBracketPage({ matchApi, tournamentApi, watchlistApi }: TournamentBracketPageProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const params = useParams();
  const stateTournamentId = (location.state as { tournamentId?: number } | null)?.tournamentId;
  const tournamentId = stateTournamentId ?? Number(params.id);

  const [tournament, setTournament] = useState<TournamentDto | null>(null);
  const [matches, setMatches] = useState<MatchDto[]>([]);
  const [loading, setLoading] = useState(!!tournamentId);
  const [error, setError] = useState(
    tournamentId ? "" : "Turnir nije pronađen.",
  );

  const { user } = useAuth();
  const [watching, setWatching] = useState(false);
  const [watchMessage, setWatchMessage] = useState("");

  useEffect(() => {
    if (!tournamentId) return;

    Promise.all([
      tournamentApi.getById(tournamentId),
      matchApi.getByTournament(tournamentId),
    ])
      .then(([tRes, mRes]) => {
        if (tRes.success && tRes.data) {
          setTournament(tRes.data);
        } else {
          setError(tRes.message ?? "Greška pri učitavanju turnira");
        }

        if (mRes.success && mRes.data) {
          setMatches(mRes.data);
        }
      })
      .finally(() => setLoading(false));

    if (user && tournamentId) {
      watchlistApi.getMyWatchlist().then((res) => {
        if (res.success && res.data) {
          setWatching(res.data.some((item) => item.tournamentId === tournamentId));
        }
      });
    }

  }, [tournamentId]);

  const rounds = (() => {
    if (!matches.length) return [];

    const maxRound = Math.max(...matches.map((match) => match.round));
    const result: MatchDto[][] = [];

    for (let round = 1; round <= maxRound; round += 1) {
      result.push(matches.filter((match) => match.round === round));
    }

    return result;
  })();

  const toggleWatchlist = async () => {
    if (!user || !tournamentId) return;

    setWatchMessage("");

    const res = watching
      ? await watchlistApi.remove(tournamentId)
      : await watchlistApi.add(tournamentId);

    if (!res.success) {
      setWatchMessage(res.message ?? "Greška pri izmeni watchlist-e.");
      return;
    }

    setWatching(!watching);
  };

  const totalRounds =
    tournament?.maxTeams && tournament.maxTeams > 1
      ? Math.ceil(Math.log2(tournament.maxTeams))
      : rounds.length;

  return (
    <>
      <Header />

      <main className="lista-main">
        <div className="lista-panel bracket-panel">
          {error && (
            <p style={{ color: "red", padding: "1rem" }}>{error}</p>
          )}

          {loading && (
            <p style={{ padding: "1rem" }}>Učitavanje...</p>
          )}

          {!loading && tournament && (
            <>
              <div className="row-space-between">
                <div className="team-card" style={{ width: "100%" }}>
                  <h2 style={{ margin: "auto" }}>
                    {tournament.name}
                  </h2>

                  <br />

                  <div className="row">
                    <div className="team-panel">
                      <div className="lista-igraca-informacije">
                        <div className="infocard">
                          <img
                            className="slika-igraca"
                            src={getImageSource(tournament.gameLogo, joystickImg)}
                            alt=""
                          />

                          <h3
                            style={{
                              textAlign: "center",
                              margin: "auto",
                            }}
                          >
                            {tournament.gameName}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div className="team-panel">
                      <div className="lista-igraca-informacije">
                        <div className="infocard">
                          <img
                            className="slika-igraca"
                            src={teamsImg}
                            alt=""
                          />

                          <h3
                            style={{
                              textAlign: "center",
                              margin: "auto",
                            }}
                          >
                            {tournament.maxTeams}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div className="team-panel">
                      <div className="lista-igraca-informacije">
                        <div className="infocard">
                          <img
                            className="slika-igraca"
                            src={moneyImg}
                            alt=""
                          />

                          <h3
                            style={{
                              textAlign: "center",
                              margin: "auto",
                            }}
                          >
                            $
                            {tournament.prizePool.toLocaleString("en-US")}
                          </h3>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="team-panel">
                      <div className="lista-igraca-informacije">
                        <div className="infocard">
                          <img
                            className="slika-igraca"
                            src={statusImg}
                            alt=""
                          />

                          <h3
                            style={{
                              textAlign: "center",
                              margin: "auto",
                            }}
                          >
                            {statusLabel[tournament.status]}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div className="team-panel">
                      <div className="lista-igraca-informacije">
                        <div className="infocard">
                          <img
                            className="slika-igraca"
                            src={calendarImg}
                            alt=""
                          />

                          <h3
                            style={{
                              textAlign: "center",
                              margin: "auto",
                            }}
                          >
                            {new Date(
                              tournament.startDate,
                            ).toLocaleString("sr-RS")}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div className="team-panel">
                      <div className="lista-igraca-informacije">
                        <div className="infocard">
                          <img
                            className="slika-igraca"
                            src={tournamentImg}
                            alt=""
                          />

                          <h3
                            style={{
                              textAlign: "center",
                              margin: "auto",
                            }}
                          >
                            {formatLabel[tournament.format] ??
                              tournament.format}
                          </h3>
                        </div>
                      </div>
                    </div>
                  </div>
                    
                </div>
              </div>
              {user && (
                <button
                  type="button"
                  className="turnir-obrisi izmeni"
                  onClick={() => void toggleWatchlist()}
                  style={{margin: "1vw"}}
                >
                  {watching ? "Otprati turnir" : "Prati turnir"}
                </button>
              )}

              {watchMessage && (
                <p style={{ color: "red", textAlign: "center" }}>{watchMessage}</p>
              )}
              <br />

              <div className="team-card" style={{ width: "100%" }}>
                <h2 style={{ margin: "auto" }}>Bracket</h2>

                <br />

                {rounds.length === 0 && (
                  <p
                    style={{
                      textAlign: "center",
                      color: "rgb(150,150,150)",
                    }}
                  >
                    Mečevi još nisu generisani.
                  </p>
                )}

                <div id="bracket">
                  {rounds.map((round, roundIndex) => {
                    const spacing =
                      Math.pow(2, roundIndex) * 2.5;

                    return (
                      <div
                        className="bracket-round"
                        key={roundIndex}
                        style={{
                          gap: `${spacing}vw`,
                        }}
                      >
                        <h3 className="bracket-round-title">
                          {getRoundName(
                            roundIndex,
                            totalRounds,
                          )}
                        </h3>

                        {round.map((match) => {
                          const team1Won =
                            match.winnerTeamId ===
                            match.team1Id;

                          const team2Won =
                            match.winnerTeamId ===
                            match.team2Id;

                          const isCompleted =
                            match.status ===
                            MatchStatus.COMPLETED;

                          return (
                            <div
                              className="bracket-match"
                              key={match.id}
                            >
                              <div
                                className={`bracket-team${
                                  team1Won
                                    ? " bracket-winner"
                                    : ""
                                }`}
                                onClick={() => {
                                  if (match.team1Id) {
                                    navigate(
                                      `/team/${match.team1Id}`,
                                    );
                                  }
                                }}
                                style={{
                                  cursor: match.team1Id
                                    ? "pointer"
                                    : "default",
                                }}
                              >
                                <img
                                  className="bracket-team-logo"
                                  src={getImageSource(match.team1Logo, teamsImg)}
                                  alt=""
                                />

                                <span className="bracket-team-name">
                                  {match.team1Name ||
                                    "TBD"}
                                </span>

                                <span
                                  className="bracket-team-score"
                                  style={{
                                    color:
                                      isCompleted && team1Won
                                        ? "var(--accent2)"
                                        : "var(--muted)",
                                  }}
                                >
                                  {isCompleted &&
                                  match.team1Score !== null
                                    ? match.team1Score
                                    : ""}
                                </span>
                              </div>

                              <div
                                className={`bracket-team${
                                  team2Won
                                    ? " bracket-winner"
                                    : ""
                                }`}
                                onClick={() => {
                                  if (match.team2Id) {
                                    navigate(
                                      `/team/${match.team2Id}`,
                                    );
                                  }
                                }}
                                style={{
                                  cursor: match.team2Id
                                    ? "pointer"
                                    : "default",
                                }}
                              >
                                <img
                                  className="bracket-team-logo"
                                  src={getImageSource(match.team2Logo, teamsImg)}
                                  alt=""
                                />

                                <span className="bracket-team-name">
                                  {match.team2Name ||
                                    "TBD"}
                                </span>

                                <span
                                  className="bracket-team-score"
                                  style={{
                                    color:
                                      isCompleted && team2Won
                                        ? "var(--accent2)"
                                        : "var(--muted)",
                                  }}
                                >
                                  {isCompleted &&
                                  match.team2Score !== null
                                    ? match.team2Score
                                    : ""}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}