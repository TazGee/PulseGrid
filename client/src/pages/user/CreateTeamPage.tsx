import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import defaultTeamPicture from "../../assets/img/teams.png";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";
import { getImageSource, readImageFileAsBase64 } from "../../helpers/images/base64Image";

type CreateTeamPageProps = {
  teamApi: ITeamAPIService;
};

export default function CreateTeamPage({ teamApi }: CreateTeamPageProps) {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState<string | null>(null);
  const [message, setMessage] = useState("");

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const res = await teamApi.create({
      name: name.trim(),
      tag: tag.trim().toUpperCase(),
      description: description.trim() || null,
      logo,
    });

    if (res.success) {
      navigate("/my_teams");
    } else {
      setMessage(res.message ?? "Greška pri kreiranju tima");
    }
  };

  return (
    <>
      <Header />
      <main>
        <div className="team-card" style={{ width: "30%" }}>
          <h2 style={{ textAlign: "center", fontSize: "32px" }}>
            Kreiranje tima
          </h2>
          <br />
          <form id="izmena-tima" onSubmit={handleSubmit}>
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
                  <p style={{ color: "red", marginBottom: "10px", textAlign: "center" }}>
                    {message}
                  </p>
                )}

                <input type="submit" className="input-button" value="Kreiraj tim" />
                <br />
              </div>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
