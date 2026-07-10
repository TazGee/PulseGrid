import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import defaultGamePicture from "../../assets/img/joystick.png";
import type { IGameAPIService } from "../../api_services/games/IGameAPIService";
import { getImageSource, readImageFileAsBase64 } from "../../helpers/images/base64Image";

type CreateGamePageProps = {
  gameApi: IGameAPIService;
};

export default function CreateGamePage({ gameApi }: CreateGamePageProps) {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [genre, setGenre] = useState("");
  const [maxPlayers, setMaxPlayers] = useState<number>(0);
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

    const res = await gameApi.create({
      name: name.trim(),
      genre: genre.trim(),
      maxPlayers: Number(maxPlayers),
      logo,
    });

    if (res.success) {
      navigate("/admin/edit_games");
    } else {
      setMessage(res.message ?? "Greška pri kreiranju igre");
    }
  };

  return (
    <>
      <Header />

      <main>
        <div className="team-card" style={{ width: "30%" }}>
          <form id="izmena-profila" onSubmit={handleSubmit}>
            <h2 style={{ textAlign: "center", fontSize: "32px" }}>
              Kreiranje igre
            </h2>

            <br />

            <div className="uredjivanje-profila-lista">
              <div className="uredjivanje-profila-polje">
                <p>Naziv igre</p>
                <input
                  type="text"
                  className="input-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <p>Zanr igre</p>
                <input
                  type="text"
                  className="input-field"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  required
                />

                <p>Maksimalan broj igraca</p>
                <input
                  type="number"
                  className="input-field"
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(Number(e.target.value))}
                  min={1}
                  required
                />
              </div>

              <br />

              <div className="uredjivanje-profila-polje">
                <img
                  src={getImageSource(logo, defaultGamePicture)}
                  className="edit-team-izmena-slike"
                  alt="Logo igre"
                />
                <br />
                <input
                  title="Izaberite logo igre"
                  className="choose-file"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoChange}
                />
              </div>
            </div>

            <br />
            <br />

            {message && (
              <p style={{ textAlign: "center", marginBottom: "20px", color: "red" }}>
                {message}
              </p>
            )}

            <input type="submit" className="input-button" value="Dodaj igru" />
          </form>
        </div>
      </main>
    </>
  );
}
