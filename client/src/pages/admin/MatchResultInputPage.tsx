import { useEffect, useMemo, useState } from "react";
import Header from "../../components/layout/Header";
import type { TournamentDto } from "../../models/tournament/TournamentTypes/TournamentDto";
import type { MatchDto } from "../../models/match/MatchTypes/MatchDto";
import { MatchStatus } from "../../enums/MatchStatus";
import type { MatchStatus as MatchStatusType } from "../../enums/MatchStatus";
import defaultTeamPicture from "../../assets/img/teams.png";
import { getImageSource } from "../../helpers/images/base64Image";
import type { IMatchAPIService } from "../../api_services/matches/IMatchAPIService";
import type { ITournamentAPIService } from "../../api_services/tournaments/ITournamentAPIService";

type ScoreState = Record<number, { team1Score: string; team2Score: string }>;

const statusLabel: Record<MatchStatusType, string> = {
  [MatchStatus.SCHEDULED]: "Zakazan",
  [MatchStatus.ONGOING]: "U toku",
  [MatchStatus.COMPLETED]: "Završen",
};

const inputStyle: React.CSSProperties = {
  width: "4.5vw",
  minWidth: "70px",
  height: "2vw",
  minHeight: "34px",
  margin: 0,
  textAlign: "center",
};

const cardStyle: React.CSSProperties = {
  width: "95%",
  height: "13vw",
  minHeight: "13vw",
  padding: "1vw 1.2vw",
  alignItems: "center",
  gap: "1vw",
};

const middleStyle: React.CSSProperties = {
  width: "24vw",
  minWidth: "310px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.45vw",
  flexShrink: 0,
};

const teamStyle: React.CSSProperties = {
  width: "24vw",
  minWidth: "240px",
  display: "flex",
  alignItems: "center",
  gap: "1vw",
};

type MatchResultInputPageProps = {
  matchApi: IMatchAPIService;
  tournamentApi: ITournamentAPIService;
};

export default function MatchResultInputPage({ matchApi, tournamentApi }: MatchResultInputPageProps) {
  const [tournaments, setTournaments] = useState<TournamentDto[]>([]);
  const [matches, setMatches] = useState<MatchDto[]>([]);
  const [selectedTournamentId, setSelectedTournamentId] = useState<number>(0);
  const [roundFilter, setRoundFilter] = useState<number | "all">("all");
  const [statusFilter, setStatusFilter] = useState<MatchStatusType | "all">("all");
  const [teamFilter, setTeamFilter] = useState("");
  const [scores, setScores] = useState<ScoreState>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [savingMatchId, setSavingMatchId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const buildScoreState = (loadedMatches: MatchDto[]): ScoreState => {
    return Object.fromEntries(
      loadedMatches.map((match) => [
        match.id,
        {
          team1Score: match.team1Score?.toString() ?? "",
          team2Score: match.team2Score?.toString() ?? "",
        },
      ]),
    );
  };

  const loadMatches = async (tournamentId: number): Promise<void> => {
    const res = await matchApi.getByTournament(tournamentId);

    if (res.success && res.data) {
      setMatches(res.data);
      setScores(buildScoreState(res.data));
      setError("");
      return;
    }

    setMatches([]);
    setScores({});
    setError(res.message ?? "Greška pri učitavanju mečeva.");
  };

  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async (): Promise<void> => {
      const res = await tournamentApi.getAll();

      if (!isMounted) return;

      if (!res.success || !res.data) {
        setError(res.message ?? "Greška pri učitavanju turnira.");
        setLoading(false);
        return;
      }

      setTournaments(res.data);

      const firstTournamentId = res.data[0]?.id ?? 0;
      setSelectedTournamentId(firstTournamentId);

      if (firstTournamentId !== 0) {
        await loadMatches(firstTournamentId);
      }

      if (!isMounted) return;

      setLoading(false);
    };

    void loadInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  const rounds = useMemo(() => {
    return Array.from(new Set(matches.map((match) => match.round))).sort((a, b) => a - b);
  }, [matches]);

  const teams = useMemo(() => {
    const names = matches
      .flatMap((match) => [match.team1Name, match.team2Name])
      .filter((name): name is string => Boolean(name));

    return Array.from(new Set(names)).sort();
  }, [matches]);

  const filteredMatches = useMemo(() => {
    return matches.filter((match) => {
      const roundOk = roundFilter === "all" || match.round === roundFilter;
      const statusOk = statusFilter === "all" || match.status === statusFilter;
      const teamOk =
        teamFilter === "" ||
        match.team1Name === teamFilter ||
        match.team2Name === teamFilter;

      return roundOk && statusOk && teamOk;
    });
  }, [matches, roundFilter, statusFilter, teamFilter]);

  const handleTournamentChange = async (
    e: React.ChangeEvent<HTMLSelectElement>,
  ): Promise<void> => {
    const tournamentId = Number(e.target.value);

    setSelectedTournamentId(tournamentId);
    setRoundFilter("all");
    setStatusFilter("all");
    setTeamFilter("");
    setMessage("");
    setError("");

    if (tournamentId === 0) {
      setMatches([]);
      setScores({});
      return;
    }

    await loadMatches(tournamentId);
  };

  const setScore = (
    matchId: number,
    field: "team1Score" | "team2Score",
    value: string,
  ): void => {
    setScores((current) => ({
      ...current,
      [matchId]: {
        team1Score: current[matchId]?.team1Score ?? "",
        team2Score: current[matchId]?.team2Score ?? "",
        [field]: value,
      },
    }));
  };

  const getWinnerTeamId = (
    match: MatchDto,
    team1Score: number,
    team2Score: number,
  ): number | null => {
    if (team1Score > team2Score) return match.team1Id;
    if (team2Score > team1Score) return match.team2Id;
    return null;
  };

  const saveResult = async (match: MatchDto): Promise<void> => {
    const score = scores[match.id];
    const team1Score = Number(score?.team1Score);
    const team2Score = Number(score?.team2Score);

    if (!match.team1Id || !match.team2Id) {
      setError("Ne možeš uneti rezultat dok oba tima nisu poznata.");
      return;
    }

    if (
      !Number.isInteger(team1Score) ||
      !Number.isInteger(team2Score) ||
      team1Score < 0 ||
      team2Score < 0
    ) {
      setError("Rezultat mora biti ceo broj i ne sme biti negativan.");
      return;
    }

    if (team1Score === team2Score) {
      setError("Rezultat ne sme biti nerešen jer bracket mora imati pobednika.");
      return;
    }

    const winnerTeamId = getWinnerTeamId(match, team1Score, team2Score);

    if (!winnerTeamId) {
      setError("Pobednik nije validan.");
      return;
    }

    setSavingMatchId(match.id);
    setMessage("");
    setError("");

    const res = await matchApi.updateResult(
      match.id,
      team1Score,
      team2Score,
      winnerTeamId,
    );

    if (res.success) {
      setMessage("Rezultat je uspešno sačuvan i pobednik je prosleđen dalje.");
      await loadMatches(selectedTournamentId);
    } else {
      setError(res.message ?? "Greška pri čuvanju rezultata.");
    }

    setSavingMatchId(null);
  };

  const changeStatus = async (
    match: MatchDto,
    status: MatchStatusType,
  ): Promise<void> => {
    setSavingMatchId(match.id);
    setMessage("");
    setError("");

    const res = await matchApi.updateStatus(match.id, status);

    if (res.success) {
      setMessage("Status meča je izmenjen.");
      await loadMatches(selectedTournamentId);
    } else {
      setError(res.message ?? "Greška pri izmeni statusa.");
    }

    setSavingMatchId(null);
  };

  return (
    <>
      <Header />
      <main className="lista-main">
        <div className="lista-panel" style={{ width: "88vw", maxHeight: "82vh" }}>
          <h2>Unos rezultata mečeva</h2>
          <br />

          {loading && <p style={{ textAlign: "center" }}>Učitavanje...</p>}
          {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
          {message && (
            <p style={{ color: "rgb(9, 172, 47)", textAlign: "center" }}>
              {message}
            </p>
          )}

          {!loading && (
            <>
              <div
                className="row"
                style={{
                  gap: "1vw",
                  marginBottom: "1vw",
                  flexWrap: "wrap",
                  justifyContent: "center",
                }}
              >
                <select
                  className="select-field"
                  value={selectedTournamentId}
                  onChange={(e) => {
                    void handleTournamentChange(e);
                  }}
                >
                  <option value={0}>Izaberi turnir</option>
                  {tournaments.map((tournament) => (
                    <option key={tournament.id} value={tournament.id}>
                      {tournament.name}
                    </option>
                  ))}
                </select>

                <select
                  className="select-field"
                  value={roundFilter}
                  onChange={(e) => {
                    setRoundFilter(e.target.value === "all" ? "all" : Number(e.target.value));
                  }}
                >
                  <option value="all">Sve runde</option>
                  {rounds.map((round) => (
                    <option key={round} value={round}>
                      Runda {round}
                    </option>
                  ))}
                </select>

                <select
                  className="select-field"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as MatchStatusType | "all");
                  }}
                >
                  <option value="all">Svi statusi</option>
                  <option value={MatchStatus.SCHEDULED}>Zakazan</option>
                  <option value={MatchStatus.ONGOING}>U toku</option>
                  <option value={MatchStatus.COMPLETED}>Završen</option>
                </select>

                <select
                  className="select-field"
                  value={teamFilter}
                  onChange={(e) => {
                    setTeamFilter(e.target.value);
                  }}
                >
                  <option value="">Svi timovi</option>
                  {teams.map((team) => (
                    <option key={team} value={team}>
                      {team}
                    </option>
                  ))}
                </select>
              </div>

              {filteredMatches.length === 0 ? (
                <p style={{ textAlign: "center", color: "var(--muted)" }}>
                  Nema mečeva za izabrane filtere.
                </p>
              ) : (
                <div
                  className="lista-divova"
                  style={{
                    width: "100%",
                    overflowY: "auto",
                    overflowX: "hidden",
                    paddingBottom: "1vw",
                  }}
                >
                  {filteredMatches.map((match) => (
                    <div className="mecedit" key={match.id} style={cardStyle}>
                      <div className="team left" style={teamStyle}>
                        <img className="slika-igrice" src={getImageSource(match.team1Logo, defaultTeamPicture)} alt="" />
                        <h3 className="naziv-tima" style={{ wordBreak: "break-word" }}>
                          {match.team1Name || "TBD"}
                        </h3>
                      </div>

                      <div className="mec-info" style={middleStyle}>
                        <h3 id="naziv-turnira" style={{ fontSize: "1.3rem", margin: 0 }}>
                          Runda {match.round}
                        </h3>

                        <div
                          className="row"
                          style={{ justifyContent: "center", gap: "0.7vw", alignItems: "center" }}
                        >
                          <input
                            className="input-field"
                            style={inputStyle}
                            type="number"
                            min="0"
                            value={scores[match.id]?.team1Score ?? ""}
                            disabled={savingMatchId === match.id || match.status === MatchStatus.COMPLETED}
                            onChange={(e) => {
                              setScore(match.id, "team1Score", e.target.value);
                            }}
                          />
                          <span style={{ fontSize: "1.4rem", fontWeight: "bold" }}>:</span>
                          <input
                            className="input-field"
                            style={inputStyle}
                            type="number"
                            min="0"
                            value={scores[match.id]?.team2Score ?? ""}
                            disabled={savingMatchId === match.id || match.status === MatchStatus.COMPLETED}
                            onChange={(e) => {
                              setScore(match.id, "team2Score", e.target.value);
                            }}
                          />
                        </div>

                        <h4 className="igra-informacija" style={{ margin: 0 }}>
                          Status: <span style={{ color: "rgb(0, 119, 255)" }}>{statusLabel[match.status]}</span>
                        </h4>

                        <select
                          className="select-field"
                          style={{ width: "16vw", minWidth: "220px" }}
                          value={match.status}
                          disabled={savingMatchId === match.id || match.status === MatchStatus.COMPLETED}
                          onChange={(e) => {
                            void changeStatus(match, e.target.value as MatchStatusType);
                          }}
                        >
                          <option value={MatchStatus.SCHEDULED}>Zakazan</option>
                          <option value={MatchStatus.ONGOING}>U toku</option>
                          <option value={MatchStatus.COMPLETED}>Završen</option>
                        </select>

                        <input
                          type="button"
                          className="input-button"
                          style={{ width: "11vw", minWidth: "160px", marginTop: "0.25vw" }}
                          value={savingMatchId === match.id ? "Čuvanje..." : "Sačuvaj rezultat"}
                          disabled={
                            savingMatchId === match.id ||
                            !match.team1Id ||
                            !match.team2Id ||
                            match.status === MatchStatus.COMPLETED
                          }
                          onClick={() => {
                            void saveResult(match);
                          }}
                        />
                      </div>

                      <div className="team right" style={{ ...teamStyle, justifyContent: "flex-end" }}>
                        <h3 className="naziv-tima" style={{ wordBreak: "break-word", textAlign: "right" }}>
                          {match.team2Name || "TBD"}
                        </h3>
                        <img className="slika-igrice" src={getImageSource(match.team2Logo, defaultTeamPicture)} alt="" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
