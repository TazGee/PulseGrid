import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "../../components/layout/Header";
import type { GameDto } from "../../models/game/GameTypes/GameDto";
import { TournamentFormat } from "../../enums/TournamentFormat";
import { TournamentStatus } from "../../enums/TournamentStatus";
import type { IGameAPIService } from "../../api_services/games/IGameAPIService";
import type { ITournamentAPIService } from "../../api_services/tournaments/ITournamentAPIService";

const formatLabel: Record<TournamentFormat, string> = {
  [TournamentFormat.SINGLE_ELIMINATION]: "Single Elimination",
};

const statusLabel: Record<TournamentStatus, string> = {
  [TournamentStatus.DRAFT]:               "Nacrt",
  [TournamentStatus.REGISTRATION_OPEN]:   "Aktivne prijave",
  [TournamentStatus.REGISTRATION_CLOSED]: "Prijave zatvorene",
  [TournamentStatus.IN_PROGRESS]:         "U toku",
  [TournamentStatus.COMPLETED]:           "Završen",
  [TournamentStatus.CANCELLED]:           "Otkazan",
};

const toDatetimeLocal = (date: Date | string) => {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

type EditTournamentPageProps = {
  gameApi: IGameAPIService;
  tournamentApi: ITournamentAPIService;
};

export default function EditTournamentPage({ gameApi, tournamentApi }: EditTournamentPageProps) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const tournamentId: number = (location.state as { tournamentId: number })?.tournamentId;

  const [games, setGames]                               = useState<GameDto[]>([]);
  const [name, setName]                                 = useState("");
  const [gameId, setGameId]                             = useState<number>(0);
  const [format, setFormat]                             = useState<TournamentFormat>(TournamentFormat.SINGLE_ELIMINATION);
  const [status, setStatus]                             = useState<TournamentStatus>(TournamentStatus.DRAFT);
  const [maxTeams, setMaxTeams]                         = useState<number>(0);
  const [prizePool, setPrizePool]                       = useState<number>(0);
  const [registrationDeadline, setRegistrationDeadline] = useState("");
  const [startDate, setStartDate]                       = useState("");
  const [message, setMessage]                           = useState("");
  const [loading, setLoading]                           = useState(true);

  useEffect(() => {
    if (!tournamentId) {
      navigate("/admin/manage_tournaments");
      return;
    }

    Promise.all([
      gameApi.getAll(),
      tournamentApi.getById(tournamentId),
    ]).then(([gamesRes, tournamentRes]) => {
      if (gamesRes.success && gamesRes.data) {
        setGames(gamesRes.data);
      }

      if (tournamentRes.success && tournamentRes.data) {
        const t = tournamentRes.data;
        setName(t.name);
        setGameId(t.gameId);
        setFormat(t.format);
        setStatus(t.status);
        setMaxTeams(t.maxTeams);
        setPrizePool(t.prizePool);
        setRegistrationDeadline(toDatetimeLocal(t.registrationDeadline));
        setStartDate(toDatetimeLocal(t.startDate));
      } else {
        setMessage(tournamentRes.message ?? "Greška pri učitavanju turnira");
      }
    }).finally(() => setLoading(false));
  }, [tournamentId, navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res = await tournamentApi.update(tournamentId, {
      name:                 name.trim(),
      gameId:               Number(gameId),
      format,
      status,
      maxTeams:             Number(maxTeams),
      prizePool:            Number(prizePool),
      registrationDeadline: new Date(registrationDeadline),
      startDate:            new Date(startDate),
    });

    if (res.success) {
      navigate("/admin/manage_tournaments");
    } else {
      setMessage(res.message ?? "Greška pri izmeni turnira");
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <main>
          <div className="team-card" style={{ width: "30%" }}>
            <p style={{ textAlign: "center" }}>Učitavanje...</p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />

      <main>
        <div className="team-card" style={{ width: "30%" }}>
          <form id="izmena-profila" onSubmit={handleSubmit}>
            <h2 style={{ textAlign: "center", fontSize: "32px" }}>
              Uredjivanje turnira
            </h2>

            <br />

            <div className="uredjivanje-profila-lista">
              <div className="uredjivanje-profila-polje">
                <p>Naziv turnira</p>
                <input
                  type="text"
                  className="input-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <p>Igra</p>
                <select
                  className="select-field izmena"
                  value={gameId}
                  onChange={(e) => setGameId(Number(e.target.value))}
                  required
                >
                  {games.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>

                <p>Format turnira</p>
                <select
                  className="select-field izmena"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as TournamentFormat)}
                  required
                >
                  {Object.values(TournamentFormat).map((f) => (
                    <option key={f} value={f}>{formatLabel[f]}</option>
                  ))}
                </select>

                <p>Status turnira</p>
                <select
                  className="select-field izmena"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TournamentStatus)}
                  required
                >
                  {Object.values(TournamentStatus).map((s) => (
                    <option key={s} value={s}>{statusLabel[s]}</option>
                  ))}
                </select>

                <p>Maksimalan broj timova</p>
                <input
                  type="number"
                  className="input-field"
                  value={maxTeams}
                  onChange={(e) => setMaxTeams(Number(e.target.value))}
                  min={2}
                  required
                />

                <p>Nagradni fond ($)</p>
                <input
                  type="number"
                  className="input-field"
                  value={prizePool}
                  onChange={(e) => setPrizePool(Number(e.target.value))}
                  min={0}
                  required
                />

                <p>Rok za prijavu</p>
                <input
                  type="datetime-local"
                  className="input-field"
                  value={registrationDeadline}
                  onChange={(e) => setRegistrationDeadline(e.target.value)}
                  required
                />

                <p>Datum početka</p>
                <input
                  type="datetime-local"
                  className="input-field"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>

              <br />
            </div>

            <br />
            <br />

            {message && (
              <p style={{ textAlign: "center", marginBottom: "20px", color: "red" }}>
                {message}
              </p>
            )}

            <input type="submit" className="input-button" value="Izmeni" />
          </form>
        </div>
      </main>
    </>
  );
}