import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Header from "../../components/layout/Header";
import defaultPicture from "../../assets/img/person.png";
import { getImageSource } from "../../helpers/images/base64Image";
import type { MatchDto } from "../../models/match/MatchTypes/MatchDto";
import type { PublicTeamProfileDto } from "../../models/team/TeamTypes/PublicTeamProfileDto";
import type { IMatchAPIService } from "../../api_services/matches/IMatchAPIService";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";

type TeamPlayer = {
  id: string;
  username: string;
  profilePicture: string | null;
};

type MatchDetailsPageProps = {
  matchApi: IMatchAPIService;
  teamApi: ITeamAPIService;
};

export default function MatchDetailsPage({ matchApi, teamApi }: MatchDetailsPageProps) {
  const { id } = useParams();

  const matchId = useMemo(() => Number(id), [id]);
  const isValidMatchId = Number.isInteger(matchId) && matchId > 0;

  const [match, setMatch] = useState<MatchDto | null>(null);
  const [team1, setTeam1] = useState<PublicTeamProfileDto | null>(null);
  const [team2, setTeam2] = useState<PublicTeamProfileDto | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isValidMatchId) {
      return;
    }

    let isMounted = true;

    const loadMatchDetails = async () => {
      setLoading(true);
      setError("");

      try {
        const matchRes = await matchApi.getById(matchId);

        if (!isMounted) {
          return;
        }

        if (!matchRes.success || !matchRes.data) {
          setMatch(null);
          setTeam1(null);
          setTeam2(null);
          setError(matchRes.message ?? "Greška pri učitavanju meča.");
          return;
        }

        const loadedMatch = matchRes.data;
        setMatch(loadedMatch);

        const [team1Res, team2Res] = await Promise.all([
          loadedMatch.team1Id
            ? teamApi.getPublicProfile(loadedMatch.team1Id)
            : Promise.resolve(null),
          loadedMatch.team2Id
            ? teamApi.getPublicProfile(loadedMatch.team2Id)
            : Promise.resolve(null),
        ]);

        if (!isMounted) {
          return;
        }

        setTeam1(
          team1Res && team1Res.success && team1Res.data
            ? team1Res.data
            : null,
        );

        setTeam2(
          team2Res && team2Res.success && team2Res.data
            ? team2Res.data
            : null,
        );
      } catch {
        if (!isMounted) {
          return;
        }

        setMatch(null);
        setTeam1(null);
        setTeam2(null);
        setError("Greška pri učitavanju detalja meča.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadMatchDetails();

    return () => {
      isMounted = false;
    };
  }, [isValidMatchId, matchId]);

  const team1Players = useMemo<TeamPlayer[]>(() => {
    if (!team1) {
      return [];
    }

    return team1.members.map((member, index) => ({
      id: `team1-${member.userId}-${index}`,
      username: member.username,
      profilePicture: member.profilePicture,
    }));
  }, [team1]);

  const team2Players = useMemo<TeamPlayer[]>(() => {
    if (!team2) {
      return [];
    }

    return team2.members.map((member, index) => ({
      id: `team2-${member.userId}-${index}`,
      username: member.username,
      profilePicture: member.profilePicture,
    }));
  }, [team2]);

  const hasAnyPlayers = team1Players.length > 0 || team2Players.length > 0;

  const resultText =
    match?.team1Score === null || match?.team2Score === null
      ? "Nije unet"
      : `${match?.team1Score}:${match?.team2Score}`;

  const pageError = !isValidMatchId ? "Meč nije pronađen." : error;

  return (
    <>
      <Header />

      <main className="lista-main">
        <div className="lista-panel" style={{ width: "90vw" }}>

          {loading && (
            <p style={{ textAlign: "center" }}>
              Učitavanje...
            </p>
          )}

          {pageError && (
            <p style={{ color: "red", textAlign: "center" }}>
              {pageError}
            </p>
          )}

          {!loading && match && (
            <>
              <div
                className="korisnik"
                style={{
                  minHeight: "7vw",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "1.5vw 2vw",
                }}
              >
                <div
                  className="korisnik-details"
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                  }}
                >
                  <h3
                    className="naziv-korisnika"
                    style={{
                      fontSize: "1.5vw",
                      margin: 0,
                      lineHeight: 1,
                    }}
                  >
                    {match.team1Name ?? "TBD"} vs {match.team2Name ?? "TBD"}
                  </h3>
                </div>

                <div
                  className="korisnik-details"
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <h3
                    className="korisnik-informacija"
                    style={{
                      fontSize: "1.5vw",
                      margin: 0,
                      lineHeight: 1,
                    }}
                  >
                    Rezultat:
                      {" "}
                      {resultText}
                  </h3>
                </div>

                <div
                  className="korisnik-details"
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                  }}
                >
                  <h4
                    className="korisnik-informacija"
                    style={{
                      fontSize: "0.7vw",
                      margin: 0,
                      lineHeight: 1,
                    }}
                  >
                    Status:
                    <span style={{ color: "rgb(189, 225, 255)" }}>
                      {" "}
                      {match.status}
                    </span>
                  </h4>
                </div>
              </div>

              <br />

              <h2>Nastupajući igrači</h2>

              {!hasAnyPlayers ? (
                <p style={{ textAlign: "center", color: "var(--muted)" }}>
                  Nema igrača u timovima za ovaj meč.
                </p>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "5vw",
                    marginTop: "2vw",
                  }}
                >
                  <div>
                    <h3 style={{ textAlign: "center", marginBottom: "1.5vw" }}>
                      {team1?.name ?? match.team1Name ?? "Tim 1"}
                    </h3>

                    <div className="lista-divova">
                      {team1Players.length === 0 ? (
                        <p style={{ textAlign: "center", color: "var(--muted)" }}>
                          Nema igrača u ovom timu.
                        </p>
                      ) : (
                        team1Players.map((player) => (
                          <div className="korisnik" key={player.id}>
                            <img
                              className="slika-korisnika"
                              src={getImageSource(player.profilePicture, defaultPicture)}
                              alt={player.username}
                            />

                            <div
                              className="korisnik-details"
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <h3
                                className="naziv-korisnika"
                                style={{ margin: 0 }}
                              >
                                {player.username}
                              </h3>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 style={{ textAlign: "center", marginBottom: "1.5vw" }}>
                      {team2?.name ?? match.team2Name ?? "Tim 2"}
                    </h3>

                    <div className="lista-divova">
                      {team2Players.length === 0 ? (
                        <p style={{ textAlign: "center", color: "var(--muted)" }}>
                          Nema igrača u ovom timu.
                        </p>
                      ) : (
                        team2Players.map((player) => (
                          <div className="korisnik" key={player.id}>
                            <img
                              className="slika-korisnika"
                              src={getImageSource(player.profilePicture, defaultPicture)}
                              alt={player.username}
                            />

                            <div
                              className="korisnik-details"
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <h3
                                className="naziv-korisnika"
                                style={{ margin: 0 }}
                              >
                                {player.username}
                              </h3>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}