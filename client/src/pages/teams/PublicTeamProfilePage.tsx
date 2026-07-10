import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Header from "../../components/layout/Header";

import personImg from "../../assets/img/person.png";
import crownImg from "../../assets/img/crown.png";
import joystickImg from "../../assets/img/joystick.png";
import defaultTeamLogo from "../../assets/img/teams.png";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";
import type { IMatchAPIService } from "../../api_services/matches/IMatchAPIService";
import { getImageSource } from "../../helpers/images/base64Image";
import type { MatchDto } from "../../models/match/MatchTypes/MatchDto";

import type {
  PublicTeamProfileDto,
} from "../../models/team/TeamTypes/PublicTeamProfileDto";

type PublicTeamProfilePageProps = {
  teamApi: ITeamAPIService;
  matchApi: IMatchAPIService;
};

const MATCHES_PER_PAGE = 4;

const formatMatchDate = (value: Date | string | null): string => {
  if (!value) {
    return "Termin nije zakazan";
  }

  return new Date(value).toLocaleString("sr-RS");
};

const getRoundName = (round: number): string => {
  if (round <= 1) {
    return "Final";
  }

  return `Runda ${round}`;
};

export default function PublicTeamProfilePage({ teamApi, matchApi }: PublicTeamProfilePageProps) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [team, setTeam] =
    useState<PublicTeamProfileDto | null>(null);

  const [matches, setMatches] = useState<MatchDto[]>([]);
  const [currentMatchPage, setCurrentMatchPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [matchesLoading, setMatchesLoading] = useState(false);

  useEffect(() => {
    const loadTeam = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      setLoading(true);

      const response =
        await teamApi.getPublicProfile(Number(id));

      if (response.success && response.data) {
        setTeam(response.data);
      }

      setLoading(false);
    };

    loadTeam();
  }, [id, teamApi]);

  useEffect(() => {
    const loadMatches = async () => {
      if (!id) {
        return;
      }

      setMatchesLoading(true);

      const response = await matchApi.getByTeam(Number(id));

      if (response.success && response.data) {
        setMatches(response.data);
      } else {
        setMatches([]);
      }

      setCurrentMatchPage(1);
      setMatchesLoading(false);
    };

    loadMatches();
  }, [id, matchApi]);

  const totalMatchPages = Math.max(1, Math.ceil(matches.length / MATCHES_PER_PAGE));

  const visibleMatches = useMemo(
    () => matches.slice(
      (currentMatchPage - 1) * MATCHES_PER_PAGE,
      currentMatchPage * MATCHES_PER_PAGE,
    ),
    [currentMatchPage, matches],
  );

  const changeMatchPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalMatchPages) {
      return;
    }

    setCurrentMatchPage(nextPage);
  };

  if (loading) {
    return (
      <>
        <Header />
        <main>
          <h2 style={{ textAlign: "center" }}>
            Loading...
          </h2>
        </main>
      </>
    );
  }

  if (!team) {
    return (
      <>
        <Header />
        <main>
          <h2 style={{ textAlign: "center" }}>
            Team not found
          </h2>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />

      <main>
        <div className="team-card">
          <h2
            style={{
              textAlign: "center",
              fontSize: "32px",
            }}
          >
            {team.name}
          </h2>

          <br />

          <div className="row">
            <div className="team-panel">
              <h3 style={{ textAlign: "center" }}>
                Lista igraca
              </h3>

              <div className="lista-igraca-informacije">
                {team.members.map((member) => (
                  <div
                    className="igrac"
                    key={member.userId}
                  >
                    <img
                      className="slika-igraca"
                      src={getImageSource(member.profilePicture, personImg)}
                      alt={member.username}
                    />

                    <p className="ime-igraca">
                      {member.username}
                    </p>

                    <img
                      className="slika-igraca"
                      src={
                        member.role === "captain"
                          ? crownImg
                          : joystickImg
                      }
                      alt=""
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="team-panel">
              <h3 style={{ textAlign: "center" }}>
                Informacije
              </h3>

              <div className="lista-igraca-informacije">
                <div className="tim-informacija">
                  <img
                    className="team-panel-logo"
                    src={getImageSource(team.logo, defaultTeamLogo)}
                    alt=""
                  />
                </div>

                <br />

                <div className="tim-informacija">
                  <p className="opis-tima">
                    {team.description ||
                      "Tim nema opis."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <br />

          <div className="team-panel" style={{ width: "100%" }}>
            <h3 style={{ textAlign: "center" }}>
              Mečevi tima
            </h3>

            {matchesLoading ? (
              <p style={{ textAlign: "center", marginTop: "1vw" }}>
                Učitavanje mečeva...
              </p>
            ) : matches.length === 0 ? (
              <p style={{ color: "rgb(180,180,180)", textAlign: "center", marginTop: "1vw" }}>
                Tim još uvek nema odigranih ili zakazanih mečeva.
              </p>
            ) : (
              <>
                <div className="lista-igraca-informacije" style={{ marginTop: "1vw" }}>
                  {visibleMatches.map((match) => (
                    <button
                      className="igrac"
                      key={match.id}
                      type="button"
                      onClick={() => navigate(`/matches/${match.id}`)}
                      style={{
                        width: "calc(100% - 1.4vw)",
                        boxSizing: "border-box",
                        border: "none",
                        textAlign: "center",
                        cursor: "pointer",
                        marginLeft: "auto",
                        marginRight: "auto",
                      }}
                    >
                      <img
                        className="slika-igraca"
                        src={getImageSource(match.team1Logo, defaultTeamLogo)}
                        alt={match.team1Name}
                      />

                      <p
                        className="ime-igraca"
                        style={{
                          margin: "auto 0.7vw",
                          flex: 1,
                          textAlign: "center",
                        }}
                      >
                        {match.team1Name || "TBD"} {match.team1Score ?? "-"} : {match.team2Score ?? "-"} {match.team2Name || "TBD"}
                        <br />
                        <span style={{ color: "rgb(180,180,180)", fontSize: "0.75vw" }}>
                          {getRoundName(match.round)} • {match.status} • {formatMatchDate(match.scheduledAt)}
                        </span>
                      </p>

                      <img
                        className="slika-igraca"
                        src={getImageSource(match.team2Logo, defaultTeamLogo)}
                        alt={match.team2Name}
                      />
                    </button>
                  ))}
                </div>

                <div
                  className="row"
                  style={{
                    justifyContent: "center",
                    gap: "0.8vw",
                    marginTop: "1vw",
                  }}
                >
                  <button
                    className="turnir-obrisi izmeni"
                    type="button"
                    disabled={currentMatchPage === 1}
                    onClick={() => changeMatchPage(currentMatchPage - 1)}
                  >
                    Prethodna
                  </button>

                  <span style={{ alignSelf: "center", color: "rgb(220,220,220)" }}>
                    {currentMatchPage} / {totalMatchPages}
                  </span>

                  <button
                    className="turnir-obrisi izmeni"
                    type="button"
                    disabled={currentMatchPage === totalMatchPages}
                    onClick={() => changeMatchPage(currentMatchPage + 1)}
                  >
                    Sledeća
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
