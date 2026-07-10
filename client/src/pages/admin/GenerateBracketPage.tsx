import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "../../components/layout/Header";
import { MatchStatus } from "../../enums/MatchStatus";
import { TournamentFormat } from "../../enums/TournamentFormat";
import { TournamentStatus } from "../../enums/TournamentStatus";
import type { MatchDto } from "../../models/match/MatchTypes/MatchDto";
import type { TournamentDto } from "../../models/tournament/TournamentTypes/TournamentDto";

import tournamentIcon from "../../assets/img/tournament.png";
import { getImageSource } from "../../helpers/images/base64Image";
import type { IMatchAPIService } from "../../api_services/matches/IMatchAPIService";
import type { ITournamentAPIService } from "../../api_services/tournaments/ITournamentAPIService";

const statusLabel: Record<TournamentStatus, string> = {
  [TournamentStatus.DRAFT]: "Nacrt",
  [TournamentStatus.REGISTRATION_OPEN]: "Aktivne prijave",
  [TournamentStatus.REGISTRATION_CLOSED]: "Prijave zatvorene",
  [TournamentStatus.IN_PROGRESS]: "U toku",
  [TournamentStatus.COMPLETED]: "Završen",
  [TournamentStatus.CANCELLED]: "Otkazan",
};

const formatLabel: Record<TournamentFormat, string> = {
  [TournamentFormat.SINGLE_ELIMINATION]: "Single Elimination",
  [TournamentFormat.DOUBLE_ELIMINATION]: "Double Elimination",
  [TournamentFormat.ROUND_ROBIN]: "Round Robin",
};

const isPowerOfTwo = (value: number): boolean => {
  return value > 1 && (value & (value - 1)) === 0;
};

const canCreateInitialBracket = (tournament: TournamentDto): boolean => {
  return (
    tournament.format === TournamentFormat.SINGLE_ELIMINATION &&
    (tournament.status === TournamentStatus.REGISTRATION_OPEN ||
      tournament.status === TournamentStatus.REGISTRATION_CLOSED) &&
    tournament.currentTeams === tournament.maxTeams &&
    isPowerOfTwo(tournament.currentTeams)
  );
};

const canCreateNextRound = (matches: MatchDto[]): boolean => {
  if (matches.length === 0) return false;

  const lastRound = Math.max(...matches.map((match) => match.round));
  const lastRoundMatches = matches.filter((match) => match.round === lastRound);

  if (lastRoundMatches.length <= 1) return false;

  return lastRoundMatches.every(
    (match) =>
      match.status === MatchStatus.COMPLETED && match.winnerTeamId !== null,
  );
};

type GenerateBracketPageProps = {
  matchApi: IMatchAPIService;
  tournamentApi: ITournamentAPIService;
};

export default function GenerateBracketPage({ matchApi, tournamentApi }: GenerateBracketPageProps) {
  const navigate = useNavigate();

  const [tournaments, setTournaments] = useState<TournamentDto[]>([]);
  const [matchesByTournament, setMatchesByTournament] = useState<Record<number, MatchDto[]>>({});
  const [selectedStatus, setSelectedStatus] = useState("svi");
  const [selectedFormat, setSelectedFormat] = useState("svi");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [generatingTournamentId, setGeneratingTournamentId] = useState<number | null>(null);

  const loadMatchesForTournament = async (tournamentId: number): Promise<MatchDto[]> => {
    const response = await matchApi.getByTournament(tournamentId);
    const matches = response.success ? response.data ?? [] : [];

    setMatchesByTournament((previous) => ({
      ...previous,
      [tournamentId]: matches,
    }));

    return matches;
  };

  const loadTournaments = async (): Promise<void> => {
    setIsLoading(true);
    setMessage("");

    const response = await tournamentApi.getAll();

    if (!response.success) {
      setMessage(response.message ?? "Greška pri učitavanju turnira.");
      setIsLoading(false);
      return;
    }

    const loadedTournaments = response.data ?? [];
    setTournaments(loadedTournaments);

    const matchEntries = await Promise.all(
      loadedTournaments.map(async (tournament) => {
        const matches = await matchApi.getByTournament(tournament.id);
        return [tournament.id, matches.success ? matches.data ?? [] : []] as const;
      }),
    );

    setMatchesByTournament(Object.fromEntries(matchEntries));
    setIsLoading(false);
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadTournaments();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const filteredTournaments = useMemo(() => {
    return tournaments
      .filter((tournament) => selectedStatus === "svi" || tournament.status === selectedStatus)
      .filter((tournament) => selectedFormat === "svi" || tournament.format === selectedFormat);
  }, [selectedFormat, selectedStatus, tournaments]);

  const handleGenerateBracket = async (tournament: TournamentDto): Promise<void> => {
    const existingMatches = matchesByTournament[tournament.id] ?? [];
    const hasMatches = existingMatches.length > 0;
    const canGenerate = hasMatches
      ? canCreateNextRound(existingMatches)
      : canCreateInitialBracket(tournament);

    if (!canGenerate) {
      setMessage(
        hasMatches
          ? "Sledeća runda može da se generiše kada su svi mečevi poslednje runde završeni."
          : "Bracket može da se generiše kada je single elimination turnir popunjen potvrđenim timovima.",
      );
      return;
    }

    const confirmed = confirm(
      hasMatches
        ? `Da li želite da generišete sledeću rundu za turnir ${tournament.name}?`
        : `Da li želite da generišete početni bracket za turnir ${tournament.name}?`,
    );

    if (!confirmed) {
      return;
    }

    setGeneratingTournamentId(tournament.id);
    setMessage("");

    const response = await matchApi.generateBracket(tournament.id);

    if (!response.success) {
      setMessage(response.message ?? "Bracket nije generisan.");
      setGeneratingTournamentId(null);
      return;
    }

    await loadMatchesForTournament(tournament.id);

    setTournaments((previous) =>
      previous.map((item) =>
        item.id === tournament.id
          ? { ...item, status: TournamentStatus.IN_PROGRESS }
          : item,
      ),
    );

    setMessage(hasMatches ? "Sledeća runda je generisana." : "Bracket je uspešno generisan.");
    setGeneratingTournamentId(null);
  };

  return (
    <>
      <Header />

      <main className="lista-main">
        <div className="lista-panel" style={{ width: "85%" }}>
          <h2>Generisanje bracket mečeva</h2>

          <div className="filtriranje-turnira">
            Filteri
            <div className="filter-field">
              <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>
                Status:
              </h3>
              <select
                className="select-field"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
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
              <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>
                Format:
              </h3>
              <select
                className="select-field"
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
              >
                <option value="svi">Svi</option>
                {Object.values(TournamentFormat).map((format) => (
                  <option key={format} value={format}>
                    {formatLabel[format]}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <button
                className="turnir-obrisi izmeni"
                style={{ height: "1.6vw" }}
                onClick={() => {
                  void loadTournaments();
                }}
              >
                Osveži
              </button>
            </div>
          </div>

          {message && (
            <p style={{ color: "rgb(221, 202, 0)", textAlign: "center" }}>
              {message}
            </p>
          )}

          {isLoading && <p>Učitavanje turnira...</p>}

          <div className="lista-divova">
            {!isLoading && filteredTournaments.length === 0 && (
              <p>Nema turnira za prikaz.</p>
            )}

            {filteredTournaments.map((tournament) => {
              const generatedMatches = matchesByTournament[tournament.id] ?? [];
              const hasMatches = generatedMatches.length > 0;
              const nextRoundReady = canCreateNextRound(generatedMatches);
              const initialReady = canCreateInitialBracket(tournament);
              const buttonEnabled = hasMatches ? nextRoundReady : initialReady;
              const buttonText = hasMatches ? "Generiši sledeću rundu" : "Generiši bracket";

              return (
                <div className="turnir" key={tournament.id}>
                  <img className="slika-igrice" src={getImageSource(tournament.gameLogo, tournamentIcon)} alt={tournament.gameName} />

                  <div className="turnir-info">
                    <h3 id="naziv-turnira">{tournament.name}</h3>
                    <div className="turnir-details">
                      <h4 className="turnir-informacija">
                        Igra
                        <br />
                        <span style={{ color: "rgb(221, 202, 0)" }}>
                          {tournament.gameName}
                        </span>
                      </h4>

                      <h4 className="turnir-informacija">
                        Format
                        <br />
                        <span style={{ color: "rgb(189, 225, 255)" }}>
                          {formatLabel[tournament.format]}
                        </span>
                      </h4>

                      <h4 className="turnir-informacija">
                        Timovi
                        <br />
                        <span style={{ color: initialReady || hasMatches ? "rgb(9, 172, 47)" : "rgb(200, 60, 60)" }}>
                          {tournament.currentTeams}/{tournament.maxTeams}
                        </span>
                      </h4>

                      <h4 className="turnir-informacija">
                        Status
                        <br />
                        <span style={{ color: "rgb(189, 225, 255)" }}>
                          {statusLabel[tournament.status]}
                        </span>
                      </h4>

                      <h4 className="turnir-informacija">
                        Mečevi
                        <br />
                        <span style={{ color: hasMatches ? "rgb(9, 172, 47)" : "rgb(221, 202, 0)" }}>
                          {hasMatches ? generatedMatches.length : "Nisu generisani"}
                        </span>
                      </h4>
                    </div>
                  </div>

                  <button
                    className="turnir-obrisi izmeni"
                    disabled={!buttonEnabled || generatingTournamentId === tournament.id}
                    style={{
                      opacity: !buttonEnabled ? 0.45 : 1,
                      cursor: !buttonEnabled ? "not-allowed" : "pointer",
                    }}
                    onClick={() => {
                      void handleGenerateBracket(tournament);
                    }}
                  >
                    {generatingTournamentId === tournament.id
                      ? "Generisanje..."
                      : buttonText}
                  </button>

                  <button
                    className="turnir-obrisi izmeni"
                    onClick={() => navigate("/tournament_bracket", { state: { tournamentId: tournament.id } })}
                  >
                    Pogledaj
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </>
  );
}
