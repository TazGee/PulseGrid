import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "../../components/layout/Header";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { TeamDto } from "../../models/team/TeamTypes/TeamDto";
import defaultTeamPicture from "../../assets/img/teams.png";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";
import { getImageSource } from "../../helpers/images/base64Image";

type MyTeamsPageProps = {
  teamApi: ITeamAPIService;
};

export default function MyTeamsPage({ teamApi }: MyTeamsPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [teams, setTeams]     = useState<TeamDto[]>([]);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    teamApi
      .getMyTeams()
      .then((res) => {
        if (res.success) {
          setTeams(res.data ?? []);
        } else {
          setError(res.message ?? "Greška pri učitavanju timova");
        }
      })
      .catch(() => setError("Greška pri učitavanju timova"))
      .finally(() => setLoading(false));
  }, [location]);

  return (
    <>
      <Header />
      <main className="lista-main">
        <div className="lista-panel" style={{ width: "40%", height: "auto" }}>
          <div className="filtriranje-turnira" style={{ 'width': '90%' }}>
            <div className="filter-field">
                <h2>
                    Vaši timovi
                </h2>
            </div>
            <div className="filter-field">
                <button
                  className="turnir-obrisi izmeni"
                  onClick={() => navigate("/create_team")}
                >
                  + Napravi tim
                </button>
            </div>
        </div>

          <div className="lista-divova">
            {error && (
              <p style={{ color: "red", padding: "1rem" }}>{error}</p>
            )}

            {loading && (
              <p style={{ padding: "1rem" }}>Učitavanje...</p>
            )}

            {!loading && !error && teams.length === 0 && (
              <p style={{ padding: "1rem" }}>Niste član nijednog tima.</p>
            )}

            {!loading && teams.map((team) => (
              <div className="tim" key={team.id}>
                <div className="team-icon" style={{height: "3.8vw"}}>
                  <img className="slika-tima" src={getImageSource(team.logo, defaultTeamPicture)} alt="" />
                </div>
                <div className="turnir-info">
                  <h3 id="naziv-turnira">{team.name}</h3>
                  <p style={{ color: "rgb(180, 180, 180)", fontSize: "0.8rem" }}>
                    [{team.tag}] · {team.members.length}{" "}
                    {team.members.length === 1 ? "član" : "članova"}
                    {team.captainId === user?.id && (
                      <span style={{ color: "rgb(221, 202, 0)", marginLeft: "0.5rem" }}>
                        · Kapiten
                      </span>
                    )}
                  </p>
                </div>
                <button
                  className="turnir-obrisi izmeni"
                  onClick={() =>
                    navigate("/edit_team", {
                      state: { teamId: team.id },
                    })
                  }
                >
                  Detaljnije
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}