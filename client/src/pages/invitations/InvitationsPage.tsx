import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "../../components/layout/Header";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { TeamInvitationDto } from "../../models/team/TeamTypes/TeamInvitationDto";
import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";
import teamsImg from "../../assets/img/teams.png";
import { getImageSource } from "../../helpers/images/base64Image";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";

type InvitationsPageProps = {
  teamApi: ITeamAPIService;
};

export default function InvitationsPage({ teamApi }: InvitationsPageProps) {
  const location = useLocation();
  const { user } = useAuth();

  const [invitations, setInvitations] = useState<TeamInvitationDto[]>([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState("");
  const [messages, setMessages]       = useState<Record<number, string>>({});

  const [searchUsername, setSearchUsername] = useState("");
  const [searchTeamId, setSearchTeamId]     = useState<number | null>(null);
  const [sendMessage, setSendMessage]       = useState("");
  const [sendLoading, setSendLoading]       = useState(false);
  const [myTeams, setMyTeams]               = useState<{ id: number; name: string; tag: string; captainId: number }[]>([]);

  useEffect(() => {
    Promise.all([
      teamApi.getMyInvitations(),
      teamApi.getMyTeams(),
    ]).then(([invRes, teamsRes]) => {
      if (invRes.success) {
        setInvitations(invRes.data ?? []);
      } else {
        setError(invRes.message ?? "Greška pri učitavanju pozivnica");
      }

      if (teamsRes.success && teamsRes.data) {
        const captainTeams = teamsRes.data.filter((t) => t.captainId === user?.id);
        setMyTeams(captainTeams);
        if (captainTeams.length > 0) setSearchTeamId(captainTeams[0].id);
      }
    }).finally(() => setLoading(false));
  }, [location, user]);

  const handleRespond = async (inv: TeamInvitationDto, response: TeamInvitationStatus) => {
    const res = await teamApi.respondInvitation(inv.teamId, response);

    if (res.success) {
      setInvitations((prev) =>
        prev.map((i) =>
          i.invitationId === inv.invitationId ? { ...i, status: response } : i,
        ),
      );
      setMessages((prev) => ({
        ...prev,
        [inv.invitationId]: response === TeamInvitationStatus.ACCEPTED
          ? "Pozivnica prihvaćena!"
          : "Pozivnica odbijena.",
      }));
    } else {
      setMessages((prev) => ({
        ...prev,
        [inv.invitationId]: res.message ?? "Greška",
      }));
    }
  };

  const handleSendInvitation = async () => {
    if (!searchUsername.trim() || !searchTeamId) {
      setSendMessage("Unesite korisničko ime i izaberite tim.");
      return;
    }

    setSendLoading(true);
    const res = await teamApi.sendInvitation(searchTeamId, searchUsername.trim());
    setSendMessage(
      res.success
        ? `Pozivnica uspešno poslata korisniku "${searchUsername}".`
        : (res.message ?? "Greška pri slanju pozivnice"),
    );
    if (res.success) setSearchUsername("");
    setSendLoading(false);
  };

  const pending  = invitations.filter((i) => i.status === TeamInvitationStatus.PENDING);
  const resolved = invitations.filter((i) => i.status !== TeamInvitationStatus.PENDING);

  return (
    <>
      <Header />
      <main className="lista-main">
        <div className="lista-panel" style={{ width: "60%" }}>
          <h2>Pozivnice</h2>

          {myTeams.length > 0 && (
            <>
              <br />
              <h3 style={{ marginBottom: "0.5vw" }}>Pošalji pozivnicu</h3>
              <div className="filtriranje-turnira" style={{ marginBottom: "1vw" }}>
                <div className="filter-field">
                  <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>Tim:</h3>
                  <select
                    className="select-field"
                    value={searchTeamId ?? ""}
                    onChange={(e) => setSearchTeamId(Number(e.target.value))}
                  >
                    {myTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        [{t.tag}] {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="filter-field" style={{ flex: 1, margin: "0 0.5vw" }}>
                  <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>Korisničko ime:</h3>
                  <input
                    type="text"
                    className="input-field"
                    style={{ width: "100%", margin: 0 }}
                    placeholder="Unesite gamer tag..."
                    value={searchUsername}
                    onChange={(e) => setSearchUsername(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendInvitation()}
                  />
                </div>
                <div className="filter-field">
                  <button
                    className="turnir-obrisi izmeni"
                    style={{ height: "1.6vw" }}
                    onClick={handleSendInvitation}
                    disabled={sendLoading}
                  >
                    {sendLoading ? "Šaljem..." : "Pošalji"}
                  </button>
                </div>
              </div>

              {sendMessage && (
                <p style={{
                  textAlign: "center",
                  marginBottom: "0.8vw",
                  color: sendMessage.includes("uspešno") ? "rgb(9,172,47)" : "red",
                }}>
                  {sendMessage}
                </p>
              )}
            </>
          )}

          <br />

          {error && <p style={{ color: "red" }}>{error}</p>}
          {loading && <p>Učitavanje...</p>}

          {!loading && (
            <>
              <h3 style={{ marginBottom: "0.4vw" }}>
                Pristigle pozivnice
                {pending.length > 0 && (
                  <span style={{ color: "rgb(221,202,0)", marginLeft: "0.5rem" }}>
                    ({pending.length})
                  </span>
                )}
              </h3>

              <div className="lista-divova">
                {pending.length === 0 && (
                  <p style={{ color: "rgb(150,150,150)", padding: "0.5vw" }}>
                    Nema novih pozivnica.
                  </p>
                )}

                {pending.map((inv) => (
                  <div className="tim" key={inv.invitationId}>
                    <div className="team-icon" style={{height: "4vw"}}>
                      <img className="slika-igraca" src={getImageSource(inv.teamLogo, teamsImg)} alt="" />
                    </div>
                    <div className="turnir-info" style={{ alignItems: "flex-start" }}>
                      <h3 id="naziv-tima">
                        [{inv.teamTag}] {inv.teamName}
                      </h3>
                      <p style={{ color: "rgb(150,150,150)", fontSize: "0.75rem", margin: "0.2vw 0" }}>
                        Primljeno: {new Date(inv.createdAt).toLocaleString("sr-RS")}
                      </p>
                      {messages[inv.invitationId] && (
                        <p style={{ color: "rgb(9,172,47)", fontSize: "0.75rem", margin: "0.2vw 0" }}>
                          {messages[inv.invitationId]}
                        </p>
                      )}
                    </div>
                    <div className="row" style={{ gap: "0.5vw" }}>
                      <button
                        className="turnir-obrisi izmeni"
                        onClick={() => handleRespond(inv, TeamInvitationStatus.ACCEPTED)}
                      >
                        Prihvati
                      </button>
                      <button
                        className="turnir-obrisi izmeni"
                        onClick={() => handleRespond(inv, TeamInvitationStatus.DECLINED)}
                      >
                        Odbij
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {resolved.length > 0 && (
                <>
                  <br />
                  <h3 style={{ marginBottom: "0.4vw" }}>Prethodne pozivnice</h3>
                  <div className="lista-divova">
                    {resolved.map((inv) => (
                      <div
                        className="tim"
                        key={inv.invitationId}
                        style={{ opacity: 0.6 }}
                      >
                        <div className="team-icon" style={{height: "4.5vw"}}>
                          <img className="slika-igraca" src={getImageSource(inv.teamLogo, teamsImg)} alt="" />
                        </div>
                        <div className="turnir-info" style={{ alignItems: "flex-start" }}>
                          <h3 id="naziv-tima">
                            [{inv.teamTag}] {inv.teamName}
                          </h3>
                          <p style={{ color: "rgb(150,150,150)", fontSize: "0.75rem", margin: "0.2vw 0" }}>
                            Primljeno: {new Date(inv.createdAt).toLocaleString("sr-RS")}
                          </p>
                        </div>
                        <span style={{
                          marginRight: "0.5vw",
                          fontSize: "0.8rem",
                          color: inv.status === TeamInvitationStatus.ACCEPTED
                            ? "rgb(9,172,47)"
                            : "rgb(200,60,60)",
                        }}>
                          {inv.status === TeamInvitationStatus.ACCEPTED ? "Prihvaćeno" : "Odbijeno"}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}