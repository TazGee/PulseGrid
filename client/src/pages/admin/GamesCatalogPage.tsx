import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import defaultPicture from "../../assets/img/joystick.png";
import type { GameDto } from "../../models/game/GameTypes/GameDto";
import type { IGameAPIService } from "../../api_services/games/IGameAPIService";
import { getImageSource } from "../../helpers/images/base64Image";

type GamesCatalogPageProps = {
  gameApi: IGameAPIService;
};

export default function GamesCatalogPage({ gameApi }: GamesCatalogPageProps) {
    const navigate  = useNavigate();

    const [games, setGames] = useState<GameDto[]>([]);

    const handleDeleteGame = async (id: number) => {
        const confirmed = confirm("Da li ste sigurni da želite da obrišete igru?");

        if (!confirmed) {
            return;
        }

        const response = await gameApi.delete(id);

        if (!response.success) {
            alert(response.message);
            return;
        }

        setGames((prev) =>
            prev.filter((g) => g.id !== id)
        );
    };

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
                    <div className="filtriranje-turnira" style={{ 'width': '85%' }}>
                        <div className="filter-field">
                            <h2>
                                Katalog igara
                            </h2>
                        </div>
                        <div className="filter-field">
                            <button className="turnir-obrisi izmeni" style={{ 'height': '1.6vw' }} onClick={() => navigate("/admin/create_game")}>
                            + Dodaj igru
                            </button>
                        </div>
                    </div>
                    <div className="lista-divova">
                        {games.map((game) => (
                            <div className="igra" key={game.id}>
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
                                    </div>
                                </div>
                                <button
                                    className="turnir-obrisi"
                                    onClick={() => handleDeleteGame(game.id)}>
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