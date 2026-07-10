import { useEffect, useMemo, useState } from "react";
import Header from "../../components/layout/Header";
import type { MatchDto } from "../../models/match/MatchTypes/MatchDto";
import type { TeamDto } from "../../models/team/TeamTypes/TeamDto";
import { MatchStatus } from "../../enums/MatchStatus";
import type { MatchStatus as MatchStatusType } from "../../enums/MatchStatus";
import { useNavigate } from "react-router-dom";
import { MatchCard } from "../../components/cards/MatchCard";
import type { IMatchAPIService } from "../../api_services/matches/IMatchAPIService";
import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";

const statusLabel: Record<MatchStatusType, string> = {
  [MatchStatus.SCHEDULED]: "Zakazan",
  [MatchStatus.ONGOING]: "U toku",
  [MatchStatus.COMPLETED]: "Završen",
};

type MyMatchesPageProps = {
  matchApi: IMatchAPIService;
  teamApi: ITeamAPIService;
};

export default function MyMatchesPage({ matchApi, teamApi }: MyMatchesPageProps) {
  const navigate = useNavigate();

  const [teams, setTeams] = useState<TeamDto[]>([]);
  const [matches, setMatches] = useState<MatchDto[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<number | "all">("all");
  const [statusFilter, setStatusFilter] = useState<MatchStatusType | "all">("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setLoading(true);
      setError("");

      const teamsRes = await teamApi.getMyTeams();

      if (!isMounted) {
        return;
      }

      if (!teamsRes.success || !teamsRes.data) {
        setTeams([]);
        setMatches([]);
        setError(teamsRes.message ?? "Greška pri učitavanju timova.");
        setLoading(false);
        return;
      }

      setTeams(teamsRes.data);

      const matchLists = await Promise.all(
        teamsRes.data.map(async (team) => {
          const res = await matchApi.getByTeam(team.id);
          return res.success ? res.data ?? [] : [];
        }),
      );

      if (!isMounted) {
        return;
      }

      const uniqueMatches = Array.from(
        new Map(matchLists.flat().map((match) => [match.id, match])).values(),
      ).sort((a, b) => {
        if (a.status !== b.status) {
          return a.status.localeCompare(b.status);
        }

        return a.round - b.round;
      });

      setMatches(uniqueMatches);
      setLoading(false);
    };

    void loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredMatches = useMemo(() => {
    return matches.filter((match) => {
      const teamOk =
        selectedTeamId === "all" ||
        match.team1Id === selectedTeamId ||
        match.team2Id === selectedTeamId;

      const statusOk =
        statusFilter === "all" ||
        match.status === statusFilter;

      return teamOk && statusOk;
    });
  }, [matches, selectedTeamId, statusFilter]);

  return (
    <>
      <Header />

      <main className="lista-main">
        <div className="lista-panel" style={{ width: "80vw" }}>
          <h2>Moji mečevi</h2>
          <br />

          {loading && (
            <p style={{ textAlign: "center" }}>
              Učitavanje...
            </p>
          )}

          {error && (
            <p style={{ color: "red", textAlign: "center" }}>
              {error}
            </p>
          )}

          {!loading && (
            <>
              <div className="row" style={{ gap: "1vw", marginBottom: "1vw" }}>
                <select
                  className="select-field"
                  value={selectedTeamId}
                  onChange={(e) =>
                    setSelectedTeamId(
                      e.target.value === "all" ? "all" : Number(e.target.value),
                    )
                  }
                >
                  <option value="all">Svi moji timovi</option>

                  {teams.map((team) => (
                    <option key={team.id} value={team.id}>
                      [{team.tag}] {team.name}
                    </option>
                  ))}
                </select>

                <select
                  className="select-field"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as MatchStatusType | "all")
                  }
                >
                  <option value="all">Svi statusi</option>
                  <option value={MatchStatus.SCHEDULED}>Zakazani</option>
                  <option value={MatchStatus.ONGOING}>U toku</option>
                  <option value={MatchStatus.COMPLETED}>Završeni</option>
                </select>
              </div>

              {filteredMatches.length === 0 ? (
                <p style={{ textAlign: "center", color: "var(--muted)" }}>
                  Nema mečeva za tvoje timove.
                </p>
              ) : (
                <div className="lista-divova">
                  {filteredMatches.map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      statusLabel={statusLabel[match.status]}
                      onDetailsClick={() => navigate(`/matches/${match.id}`)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}