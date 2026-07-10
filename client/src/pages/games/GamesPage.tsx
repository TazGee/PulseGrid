import { useEffect, useState } from "react";
import Header from "../../components/layout/Header";
import defaultPicture from "../../assets/img/joystick.png";
import type { GameDto } from "../../models/game/GameTypes/GameDto";
import { useNavigate } from "react-router-dom";
import type { IGameAPIService } from "../../api_services/games/IGameAPIService";
import { getImageSource } from "../../helpers/images/base64Image";

type GamesPageProps = {
  gameApi: IGameAPIService;
};

export default function GamesPage({ gameApi }: GamesPageProps) {
    const [games, setGames] = useState<GameDto[]>([]);

    const navigate = useNavigate();

    useEffect(() => {
        const loadGames = async () => {
            const response = await gameApi.getAll();

            if (response.success && response.data) {
                setGames(response.data);
            }
        };

        loadGames();
    }, []);

    return (
        <>
            <Header />

            <main className="lista-main">
                <div className="lista-panel" style={{ width: "50%" }}>
                    <h2>
                        Katalog igara
                    </h2>
                    <br />
                    <div className="lista-divova">
                        {games.map((game) => (
                            <div className="igra" key={game.id}
                                onClick={() =>
                                navigate("/tournaments", {
                                    state: { gameName: game.name },
                                })
                                }
                                style={{ cursor: "pointer" }}>
                                <img
                                    className="slika-igrice"
                                    src={getImageSource(game.logo, defaultPicture)}
                                    alt={game.name}/>
                                <div className="turnir-info">
                                    <h3 id="naziv-turnira">
                                        {game.name}
                                    </h3>
                                    <div className="igra-details">
                                        <h4 className="igra-informacija" id="igra-zanr-igre">
                                            Zanr igre:
                                            <span
                                                style={{
                                                    color: "rgb(221, 202, 0)",
                                                }}
                                            >
                                                {" "}
                                                {game.genre}
                                            </span>
                                        </h4>

                                        <h4
                                            className="igra-informacija"
                                            id="igra-broj-igraca"
                                        >
                                            Maksimalan broj igraca po timu:
                                            <span
                                                style={{
                                                    color: "rgb(189, 225, 255)",
                                                }}
                                            >
                                                {" "}
                                                {game.maxPlayersPerTeam}
                                            </span>
                                        </h4>
                                        <h4 className="igra-informacija">
                                        Aktivni turniri:
                                        <span style={{ color: "rgb(9, 172, 47)" }}>
                                            {" "}
                                            {game.activeTournaments}
                                        </span>
                                        </h4>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </>
    );
}