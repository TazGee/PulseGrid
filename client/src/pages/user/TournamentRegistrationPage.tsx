import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { TournamentDto } from "../../models/tournament/TournamentTypes/TournamentDto";
import type { TeamDto } from "../../models/team/TeamTypes/TeamDto";
import type { TeamMemberDto } from "../../models/team/TeamTypes/TeamMemberDto";
import defaultPhoto from "../../assets/img/person.png";
import teamsImg     from "../../assets/img/teams.png";
import joystickImg  from "../../assets/img/joystick.png";
import moneyImg     from "../../assets/img/money.png";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";
import type { ITournamentAPIService } from "../../api_services/tournaments/ITournamentAPIService";
import { getImageSource } from "../../helpers/images/base64Image";

type TournamentRegistrationPageProps = {
  teamApi: ITeamAPIService;
  tournamentApi: ITournamentAPIService;
};

export default function TournamentRegistrationPage({ teamApi, tournamentApi }: TournamentRegistrationPageProps) {
  const location   = useLocation();
  const navigate   = useNavigate();
  const { user }   = useAuth();

  const tournamentId: number = (location.state as { tournamentId: number })?.tournamentId;

  const [tournament, setTournament]         = useState<TournamentDto | null>(null);
  const [teams, setTeams]                   = useState<TeamDto[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [selectedMembers, setSelectedMembers] = useState<Set<number>>(new Set());
  const [message, setMessage]               = useState("");
  const [messageColor, setMessageColor]     = useState("red");
  const [loading, setLoading]               = useState(!!tournamentId);
  const [error, setError]                   = useState(tournamentId ? "" : "Turnir nije pronađen.");

  useEffect(() => {
    if (!tournamentId) return;

    Promise.all([
      tournamentApi.getById(tournamentId),
      teamApi.getMyTeams(),
    ]).then(([tRes, myTeamsRes]) => {
      if (tRes.success && tRes.data) {
        setTournament(tRes.data);
      } else {
        setError(tRes.message ?? "Greška pri učitavanju turnira");
      }

      if (myTeamsRes.success && myTeamsRes.data) {
        const captainTeams = myTeamsRes.data.filter(
          (t) => t.captainId === user?.id,
        );
        setTeams(captainTeams);
      }
    }).finally(() => setLoading(false));
  }, [tournamentId, user]);

  const selectedTeam: TeamDto | null =
    teams.find((t) => t.id === selectedTeamId) ?? null;

  const handleTeamSelect = (teamId: number) => {
    setSelectedTeamId(teamId);
    const team = teams.find((t) => t.id === teamId);
    if (team) {
      setSelectedMembers(new Set(team.members.map((m) => m.userId)));
    }
    setMessage("");
  };

  const toggleMember = (userId: number) => {
    setSelectedMembers((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!selectedTeamId) {
      setMessage("Izaberite tim za prijavu.");
      setMessageColor("red");
      return;
    }

    const res = await tournamentApi.registerTeam(tournamentId, selectedTeamId);

    if (res.success) {
      setMessage("Tim je uspešno prijavljen na turnir!");
      setMessageColor("rgb(9, 172, 47)");
      setTimeout(() => navigate("/tournaments"), 1500);
    } else {
      setMessage(res.message ?? "Greška pri prijavi tima.");
      setMessageColor("red");
    }
  };

  return (
    <>
      <Header />
      <main>
        <div className="team-card" style={{ width: "60%" }}>
          <h2 style={{ textAlign: "center", fontSize: "32px" }}>
            Prijava na turnir
          </h2>
          <br />

          {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
          {loading && <p style={{ textAlign: "center" }}>Učitavanje...</p>}

          {!loading && tournament && (
            <>
              <div className="row" style={{ justifyContent: "center", gap: "1vw", marginBottom: "1.5vw" }}>
                <div className="team-panel">
                  <div className="lista-igraca-informacije">
                    <div className="infocard">
                      <img className="slika-igraca" src={getImageSource(tournament.gameLogo, joystickImg)} alt="" />
                      <h3 style={{ textAlign: "center", margin: "auto" }}>
                        {tournament.gameName}
                      </h3>
                    </div>
                  </div>
                </div>
                <div className="team-panel">
                  <div className="lista-igraca-informacije">
                    <div className="infocard">
                      <img className="slika-igraca" src={teamsImg} alt="" />
                      <h3 style={{ textAlign: "center", margin: "auto" }}>
                        {tournament.maxTeams} timova
                      </h3>
                    </div>
                  </div>
                </div>
                <div className="team-panel">
                  <div className="lista-igraca-informacije">
                    <div className="infocard">
                      <img className="slika-igraca" src={moneyImg} alt="" />
                      <h3 style={{ textAlign: "center", margin: "auto" }}>
                        ${tournament.prizePool.toLocaleString("en-US")}
                      </h3>
                    </div>
                  </div>
                </div>
              </div>

              <p style={{ textAlign: "center", marginBottom: "0.5vw" }}>
                Rok za prijavu:{" "}
                <span style={{ color: "rgb(221, 202, 0)" }}>
                  {new Date(tournament.registrationDeadline).toLocaleString("sr-RS")}
                </span>
              </p>

              <br />

              <p style={{ marginBottom: "0.4vw" }}>Izaberi tim:</p>
              <select
                className="select-field izmena"
                style={{ width: "100%", marginBottom: "1.5vw" }}
                value={selectedTeamId ?? ""}
                onChange={(e) => handleTeamSelect(Number(e.target.value))}
              >
                <option value="">— Izaberi tim —</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    [{t.tag}] {t.name}
                  </option>
                ))}
              </select>

              {teams.length === 0 && (
                <p style={{ color: "rgb(180,180,180)", textAlign: "center", marginBottom: "1vw" }}>
                  Nemate timova za prijavu. Samo kapiten može prijaviti tim.
                </p>
              )}

              {selectedTeam && (
                <>
                  <p style={{ marginBottom: "0.4vw" }}>
                    Igrači koji će biti prijavljeni:
                  </p>
                  <div className="lista-igraca-informacije" style={{ marginBottom: "1.5vw" }}>
                    {selectedTeam.members.map((member: TeamMemberDto) => (
                      <div
                        className="igrac"
                        key={member.userId}
                        style={{
                          cursor: "pointer",
                          opacity: selectedMembers.has(member.userId) ? 1 : 0.4,
                          transition: "opacity 0.2s",
                        }}
                        onClick={() => toggleMember(member.userId)}
                      >
                        <img
                          className="slika-igraca"
                          src={getImageSource(member.profilePicture, defaultPhoto)}
                          alt={member.username}
                        />
                        <p className="ime-igraca" style={{ margin: "auto 1vw" }}>
                          {member.username}
                          {member.userId === selectedTeam.captainId && (
                            <span style={{ color: "rgb(221, 202, 0)", marginLeft: "0.4rem" }}>
                              (Kapiten)
                            </span>
                          )}
                        </p>
                        <span style={{
                          color: selectedMembers.has(member.userId)
                            ? "rgb(9, 172, 47)"
                            : "rgb(180,180,180)",
                          marginLeft: "auto",
                          fontSize: "0.8rem",
                        }}>
                          {selectedMembers.has(member.userId) ? "Prijavljen" : "Nije prijavljen"}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {message && (
                <p style={{ textAlign: "center", color: messageColor, marginBottom: "1vw" }}>
                  {message}
                </p>
              )}

              <input
                type="button"
                className="input-button"
                value="Prijavi tim"
                onClick={handleSubmit}
                disabled={!selectedTeamId}
              />
            </>
          )}
        </div>
      </main>
    </>
  );
}