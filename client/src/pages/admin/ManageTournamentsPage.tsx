import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import type { TournamentDto } from "../../models/tournament/TournamentTypes/TournamentDto";
import { TournamentStatus } from "../../enums/TournamentStatus";
import { TournamentFormat } from "../../enums/TournamentFormat";
import joystick from "../../assets/img/joystick.png";
import { getImageSource } from "../../helpers/images/base64Image";
import type { ITournamentAPIService } from "../../api_services/tournaments/ITournamentAPIService";

const statusLabel: Record<TournamentStatus, string> = {
  [TournamentStatus.DRAFT]: "Nacrt",
  [TournamentStatus.REGISTRATION_OPEN]: "Aktivne prijave",
  [TournamentStatus.REGISTRATION_CLOSED]: "Prijave zatvorene",
  [TournamentStatus.IN_PROGRESS]: "U toku",
  [TournamentStatus.COMPLETED]: "Završen",
  [TournamentStatus.CANCELLED]: "Otkazan",
};

const statusColor: Record<TournamentStatus, string> = {
  [TournamentStatus.DRAFT]: "rgb(180, 180, 180)",
  [TournamentStatus.REGISTRATION_OPEN]: "rgb(9, 172, 47)",
  [TournamentStatus.REGISTRATION_CLOSED]: "rgb(221, 202, 0)",
  [TournamentStatus.IN_PROGRESS]: "rgb(189, 225, 255)",
  [TournamentStatus.COMPLETED]: "rgb(150, 150, 150)",
  [TournamentStatus.CANCELLED]: "rgb(200, 60, 60)",
};

const formatLabel: Record<TournamentFormat, string> = {
  [TournamentFormat.SINGLE_ELIMINATION]: "Single Elimination",
  [TournamentFormat.DOUBLE_ELIMINATION]: "Double Elimination",
  [TournamentFormat.ROUND_ROBIN]: "Round Robin",
};

type ManageTournamentsPageProps = {
  tournamentApi: ITournamentAPIService;
};

export default function ManageTournamentsPage({ tournamentApi }: ManageTournamentsPageProps) {
  const navigate = useNavigate();

  const [tournaments, setTournaments] = useState<TournamentDto[]>([]);
  const [error, setError] = useState("");

  const [filterGame, setFilterGame] = useState("svi");
  const [filterStatus, setFilterStatus] = useState("svi");
  const [filterFormat, setFilterFormat] = useState("svi");

  const handleDeleteTournament = async (id: number) => { 
    const confirmed = confirm("Da li ste sigurni da želite da obrišete turnir?");
    
    if (!confirmed) {
      return;
    }

    const response = await tournamentApi.delete(id);

    if (!response.success) {
      alert(response.message);
      return;
    }

    setTournaments((prev) =>
      prev.filter((t) => t.id !== id),
    );
  };

  useEffect(() => {
    tournamentApi
      .getAll()
      .then((res) => {
        if (res.success) {
          setTournaments(res.data ?? []);
        } else {
          setError(res.message ?? "Greška pri učitavanju turnira");
        }
      })
      .catch(() => setError("Greška pri učitavanju turnira"));
  }, []);

  const uniqueGames = useMemo(
    () => [...new Set(tournaments.map((t) => t.gameName))],
    [tournaments],
  );

  const filtered = useMemo(() => {
    return tournaments
      .filter((t) => filterGame === "svi" || t.gameName === filterGame)
      .filter((t) => filterStatus === "svi" || t.status === filterStatus)
      .filter((t) => filterFormat === "svi" || t.format === filterFormat);
  }, [filterGame, filterStatus, filterFormat, tournaments]);

  return (
    <>
      <Header />
      <main className="lista-main">
        <div className="lista-panel" style={{ width: "80%" }}>
          <h2>Lista turnira</h2>
          <div className="filtriranje-turnira">
            Filtriranje turnira
            <div className="filter-field">
              <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>
                Igra:
              </h3>
              <select
                name="igre"
                id="izbor-igre"
                className="select-field"
                value={filterGame}
                onChange={(e) => setFilterGame(e.target.value)}
              >
                <option value="svi">Sve</option>
                {uniqueGames.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>
                Status turnira:
              </h3>
              <select
                name="status"
                id="izbor-statusa"
                className="select-field"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="svi">Svi</option>
                {Object.values(TournamentStatus).map((s) => (
                  <option key={s} value={s}>
                    {statusLabel[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>
                Format turnira:
              </h3>
              <select
                name="format"
                id="izbor-formata"
                className="select-field"
                value={filterFormat}
                onChange={(e) => setFilterFormat(e.target.value)}
              >
                <option value="svi">Svi</option>
                {Object.values(TournamentFormat).map((f) => (
                  <option key={f} value={f}>
                    {formatLabel[f]}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <button
                className="turnir-obrisi izmeni"
                style={{ height: "1.6vw" }}
                onClick={() => navigate("/admin/create_tournament")}
              >
                + Dodaj turnir
              </button>
            </div>
          </div>

          <div className="lista-divova">
            {error && (
              <p style={{ color: "red", padding: "1rem" }}>{error}</p>
            )}

            {!error && filtered.length === 0 && (
              <p style={{ padding: "1rem" }}>Nema turnira za prikaz.</p>
            )}

            {filtered.map((t) => (
              <div className="turnir" key={t.id}>
                <img className="slika-igrice" src={getImageSource(t.gameLogo, joystick)} alt="" />
                <div className="turnir-info">
                  <h3 id="naziv-turnira">{t.name}</h3>
                  <div className="turnir-details">
                    <h4 className="turnir-informacija" id="turnir-naziv-igre">
                      Naziv igre
                      <br />
                      <span style={{ color: "rgb(221, 202, 0)" }}>
                        {t.gameName}
                      </span>
                    </h4>
                    <h4
                      className="turnir-informacija"
                      id="turnir-format-igre"
                    >
                      Format
                      <br />
                      <span style={{ color: "rgb(189, 225, 255)" }}>
                        {formatLabel[t.format] ?? t.format}
                      </span>
                    </h4>
                    <h4
                      className="turnir-informacija"
                      id="turnir-maks-broj-timova-igre"
                    >
                      Maksimalan broj timova
                      <br />
                      <span style={{ color: "rgb(189, 225, 255)" }}>
                        {t.maxTeams}
                      </span>
                    </h4>
                    <h4
                      className="turnir-informacija"
                      id="turnir-rok-za-prijavu"
                    >
                      Rok za prijavu
                      <br />
                      <span style={{ color: "rgb(189, 225, 255)" }}>
                        {new Date(t.registrationDeadline).toLocaleDateString(
                          "sr-RS",
                        )}
                      </span>
                    </h4>
                    <h4
                      className="turnir-informacija"
                      id="turnir-nagradni-fond"
                    >
                      Nagradni fond
                      <br />
                      <span style={{ color: "rgb(9, 172, 47)" }}>
                        ${t.prizePool.toLocaleString("en-US")}
                      </span>
                    </h4>
                    <h4 className="turnir-informacija" id="turnir-status">
                      Status
                      <br />
                      <span style={{ color: statusColor[t.status] }}>
                        {statusLabel[t.status] ?? t.status}
                      </span>
                    </h4>
                  </div>
                </div>
                <button
                  className="turnir-obrisi izmeni"
                  onClick={() =>
                    navigate("/admin/edit_tournament", {
                      state: { tournamentId: t.id },
                    })
                  }
                >
                  Izmeni
                </button>
                <button
                  className="turnir-obrisi"
                  onClick={() => handleDeleteTournament(t.id)}>
                  Obriši
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}