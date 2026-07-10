import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "../../components/layout/Header";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { TeamDto } from "../../models/team/TeamTypes/TeamDto";
import type { TeamMemberDto } from "../../models/team/TeamTypes/TeamMemberDto";
import defaultProfilePicture from "../../assets/img/person.png";
import defaultTeamPicture from "../../assets/img/teams.png";
import crownImg from "../../assets/img/crown.png";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";
import { getImageSource, readImageFileAsBase64 } from "../../helpers/images/base64Image";

type EditTeamPageProps = {
  teamApi: ITeamAPIService;
};

export default function EditTeamPage({ teamApi }: EditTeamPageProps) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user }  = useAuth();

  const teamId: number = (location.state as { teamId: number })?.teamId;

  const [team, setTeam]               = useState<TeamDto | null>(null);
  const [name, setName]               = useState("");
  const [tag, setTag]                 = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState<string | null>(null);
  const [message, setMessage]         = useState("");
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    if (!teamId) {
      navigate("/my_teams");
      return;
    }

    teamApi
      .getById(teamId)
      .then((res) => {
        if (res.success && res.data) {
          const t = res.data;
          setTeam(t);
          setName(t.name);
          setTag(t.tag);
          setDescription(t.description ?? "");
          setLogo(t.logo ?? null);
        } else {
          setMessage(res.message ?? "Greška pri učitavanju tima");
        }
      })
      .catch(() => setMessage("Greška pri učitavanju tima"))
      .finally(() => setLoading(false));
  }, [teamId, navigate]);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    const result = await readImageFileAsBase64(file);

    if (!result.success) {
      setMessage(result.message);
      e.target.value = "";
      return;
    }

    setLogo(result.image);
    setMessage("");
  };

  const isCaptain = user?.id === team?.captainId;

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res = await teamApi.update(teamId, {
      name:        name.trim(),
      tag:         tag.trim().toUpperCase(),
      description: description.trim() || null,
      logo,
    });

    if (res.success) {
      setTeam((prev) =>
        prev
          ? {
              ...prev,
              name: name.trim(),
              tag: tag.trim().toUpperCase(),
              description: description.trim() || null,
              logo,
            }
          : prev,
      );
      setMessage("Tim je uspešno izmenjen");
      return;
    }

    setMessage(res.message ?? "Greška pri izmeni tima");
  };

  const handleLeave = async () => {
    const res = await teamApi.leave(teamId);
    if (res.success) {
      navigate("/my_teams");
    } else {
      setMessage(res.message ?? "Greška pri napuštanju tima");
    }
  };

  const handleKick = async (member: TeamMemberDto) => {
    const res = await teamApi.removeMember(teamId, member.userId);
    if (res.success) {
      setTeam((prev) =>
        prev ? { ...prev, members: prev.members.filter((m) => m.userId !== member.userId) } : prev
      );
    } else {
      setMessage(res.message ?? "Greška pri izbacivanju igrača");
    }
  };

  const handleTransferCaptain = async (member: TeamMemberDto) => {
    const res = await teamApi.transferCaptain(teamId, member.userId);
    if (res.success) {
      setTeam((prev) =>
        prev
          ? {
              ...prev,
              captainId: member.userId,
              members: prev.members.map((m) => ({
                ...m,
                role: m.userId === member.userId ? "captain" : m.userId === user?.id ? "member" : m.role,
              })),
            }
          : prev
      );
      setMessage("Kapiten je uspešno promenjen");
    } else {
      setMessage(res.message ?? "Greška pri transferu kapitenstva");
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <main>
          <div className="team-card" style={{ width: "80%" }}>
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
        <div className="team-card" style={{ width: "80%" }}>
          <h2 style={{ textAlign: "center", fontSize: "32px" }}>
            Uređivanje tima
          </h2>
          <br />
          <div className="row">
            <div className="team-panel">
              <h3 style={{ textAlign: "center" }}>Lista igrača</h3>
              <div className="lista-igraca-informacije">
                {team?.members.map((member) => {
                  const isCurrentUser = member.userId === user?.id;
                  const memberIsCaptain = member.userId === team.captainId;

                  return (
                    <div className="igrac" key={member.userId}>
                      <img
                        className="slika-igraca"
                        src={getImageSource(member.profilePicture, defaultProfilePicture)}
                        alt={member.username}
                      />
                      <p className="ime-igraca">
                        {member.username}
                        {memberIsCaptain && (
                          <span style={{ color: "rgb(221, 202, 0)", marginLeft: "0.4rem" }}>
                            (Kapiten)
                          </span>
                        )}
                      </p>

                      {isCurrentUser && (
                        <button
                          className="team-igrac"
                          onClick={handleLeave}
                        >
                          Napusti tim
                        </button>
                      )}

                      {!isCurrentUser && isCaptain && (
                        <div className="row">
                          {!memberIsCaptain && (
                            <button
                              className="team-igrac unapredi"
                              onClick={() => handleTransferCaptain(member)}
                            >
                              Unapredi
                            </button>
                          )}
                          <button
                            className="team-igrac"
                            onClick={() => handleKick(member)}
                          >
                            Izbaci
                          </button>
                        </div>
                      )}

                      {!isCurrentUser && !isCaptain && (
                         <img className="slika-igraca" src={crownImg} alt=""></img>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {isCaptain ? (
              <div className="team-panel">
                <form id="izmena-tima" onSubmit={handleUpdate}>
                  <h3 style={{ textAlign: "center" }}>Informacije</h3>
                  <div className="lista-igraca-informacije">
                    <div className="uredjivanje-profila-polje">
                      <p>Naziv tima</p>
                      <input
                        type="text"
                        className="input-field"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />

                      <p>Tag tima (max 5 karaktera)</p>
                      <input
                        type="text"
                        className="input-field"
                        value={tag}
                        onChange={(e) => setTag(e.target.value)}
                        maxLength={5}
                        required
                      />

                      <p>Opis tima</p>
                      <input
                        type="text"
                        className="input-field"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>

                    <br />

                    <div className="uredjivanje-profila-polje">
                      <img
                        src={getImageSource(logo, defaultTeamPicture)}
                        className="edit-team-izmena-slike"
                        alt="Logo tima"
                      />
                      <br />
                      <input
                        title="Izaberite logo tima"
                        className="choose-file"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleLogoChange}
                      />
                      <br />

                      {message && (
                        <p style={{ textAlign: "center", marginBottom: "10px" }}>
                          {message}
                        </p>
                      )}

                      <input type="submit" className="input-button" value="Izmeni" />
                      <br />
                    </div>
                  </div>
                </form>
              </div>
            ) : (
              <div className="team-panel">
                <form id="izmena-tima" onSubmit={handleUpdate}>
                  <h3 style={{ textAlign: "center" }}>Informacije</h3>
                  <div className="lista-igraca-informacije">
                    <div className="uredjivanje-profila-polje">
                      <p>Naziv tima</p>
                      <input
                        type="text"
                        className="input-field ugasen"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        readOnly
                      />

                      <p>Tag tima (max 5 karaktera)</p>
                      <input
                        type="text"
                        className="input-field ugasen"
                        value={tag}
                        onChange={(e) => setTag(e.target.value)}
                        maxLength={5}
                        required
                        readOnly
                      />

                      <p>Opis tima</p>
                      <input
                        type="text"
                        className="input-field ugasen"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        readOnly 
                      />
                    </div>

                    <br />

                    <div className="uredjivanje-profila-polje">
                      <img
                        src={getImageSource(logo, defaultTeamPicture)}
                        className="edit-team-izmena-slike"
                        alt="Logo tima"
                      />
                      <br />
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}