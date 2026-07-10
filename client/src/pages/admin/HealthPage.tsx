import { useEffect, useState, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";
import Header from "../../components/layout/Header";
import type { HealthNodeDto } from "../../models/health/HealthTypes/HealthNodeDto";
import { NodeStatus } from "../../enums/NodeStatus";
import type { IHealthAPIService } from "../../api_services/health/IHealthAPIService";

const REFRESH_INTERVAL_MS = 10_000;
const MAX_HISTORY = 11;

const statusLabel: Record<NodeStatus, string> = {
  [NodeStatus.HEALTHY]:  "Healthy",
  [NodeStatus.DEGRADED]: "Degraded",
  [NodeStatus.OFFLINE]:  "Unreachable",
};

const statusColor: Record<NodeStatus, string> = {
  [NodeStatus.HEALTHY]:  "green",
  [NodeStatus.DEGRADED]: "rgb(255, 174, 0)",
  [NodeStatus.OFFLINE]:  "rgb(180, 0, 0)",
};

function latencyToY(ms: number | null): number {
  if (ms === null) return 300;
  return Math.max(0, 300 - (ms / 1000) * 300);
}

function buildPoints(history: (number | null)[]): string {
  const step = 1000 / (MAX_HISTORY - 1);
  return history
    .map((ms, i) => `${i * step},${latencyToY(ms)}`)
    .join(" ");
}

function successRate(node: HealthNodeDto): number {
  const total = node.successfulOperations + node.failedOperations;
  if (total === 0) return 100;
  return Math.round((node.successfulOperations / total) * 100);
}

function NodePanel({
  node,
  history,
  isNextRead,
}: {
  node: HealthNodeDto;
  history: (number | null)[];
  isNextRead: boolean;
}) {
  const rate   = successRate(node);
  const color  = statusColor[node.status];
  const points = buildPoints(history);

  return (
    <div className="health-panel">
      <div className="health-lista">
        <div className="node">
          <div className="ring" style={{ "--percent": String(rate) } as React.CSSProperties}>
            <div className="inner">
              <span className="value">{rate}%</span>
              <span className="label">{node.name.toUpperCase()}</span>
            </div>
          </div>
        </div>

        <h2 style={{ textAlign: "center", fontSize: "1.5vw", color }}>
          {statusLabel[node.status]}
        </h2>

        {isNextRead && (
          <p style={{ textAlign: "center", fontSize: "0.75rem", color: "rgb(9,172,47)", margin: "0.2rem 0" }}>
            ▶ Sledeće čitanje
          </p>
        )}

        <p style={{ textAlign: "center", fontSize: "0.8rem", color: "rgb(180,180,180)", margin: "0.2rem 0" }}>
          {node.host}:{node.port}
          {" · "}
          {node.responseTimeMs !== null ? `${node.responseTimeMs}ms` : "N/A"}
        </p>

        <p style={{ textAlign: "center", fontSize: "0.75rem", color: "rgb(150,150,150)", margin: "0 0 0.5rem" }}>
          ✔ {node.successfulOperations} / ✘ {node.failedOperations}
          {" · "}Provereno: {new Date(node.lastCheck).toLocaleTimeString("sr-RS")}
        </p>

        <br />

        <div className="graph-container">
          <div className="y-labels">
            <span>100%</span>
            <span>80%</span>
            <span>60%</span>
            <span>40%</span>
            <span>20%</span>
            <span>0%</span>
          </div>
          <div className="graph">
            <div className="grid" />
            <svg viewBox="0 0 1000 300" preserveAspectRatio="none">
              <polyline
                points={points}
                style={{ stroke: color, fill: "none", strokeWidth: 3 }}
              />
            </svg>
            <div className="x-labels">
              <span>NOW</span>
              <span>10s</span>
              <span>20s</span>
              <span>30s</span>
              <span>40s</span>
              <span>50s</span>
              <span>60s</span>
              <span>70s</span>
              <span>80s</span>
              <span>90s</span>
              <span>100s</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type HealthPageProps = {
  healthApi: IHealthAPIService;
};

export default function HealthPage({ healthApi }: HealthPageProps) {
  const location = useLocation();

  const [nodes, setNodes]             = useState<HealthNodeDto[]>([]);
  const [rrIndex, setRrIndex]         = useState(0);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState("");
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [refreshing, setRefreshing]   = useState(false);
  const [histories, setHistories]     = useState<Record<string, (number | null)[]>>({});

  const historiesRef = useRef<Record<string, (number | null)[]>>({});

  const updateHistory = useCallback((incoming: HealthNodeDto[]) => {
    incoming.forEach((node) => {
      const prev = historiesRef.current[node.name] ?? [];
      const next = [...prev, node.responseTimeMs].slice(-MAX_HISTORY);
      while (next.length < MAX_HISTORY) next.unshift(null);
      historiesRef.current[node.name] = next;
    });
    setHistories({ ...historiesRef.current });
  }, []);

  const fetchAll = useCallback(async () => {
    const res = await healthApi.getDbDashboard();

    if (res.success && res.data) {
      updateHistory(res.data.nodes);
      setNodes(res.data.nodes);
      setRrIndex(res.data.slaveRoundRobinIndex);
      setError("");
    } else {
      setError(res.message ?? "Greška pri učitavanju zdravlja čvorova");
    }

    setLastRefresh(new Date());
  }, [updateHistory]);

  useEffect(() => {
    let mounted = true;

    healthApi.getDbDashboard().then((res) => {
      if (!mounted) return;

      if (res.success && res.data) {
        updateHistory(res.data.nodes);
        setNodes(res.data.nodes);
        setRrIndex(res.data.slaveRoundRobinIndex);
        setError("");
      } else {
        setError(res.message ?? "Greška pri učitavanju zdravlja čvorova");
      }

      setLastRefresh(new Date());
      setLoading(false);
    });

    const interval = setInterval(() => {
      void fetchAll();
    }, REFRESH_INTERVAL_MS);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [location, fetchAll, updateHistory]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await healthApi.refresh();
    await fetchAll();
    setRefreshing(false);
  };

  const master           = nodes.find((n) => n.role === "master");
  const slaves           = nodes.filter((n) => n.role === "slave");
  const allOrdered       = master ? [master, ...slaves] : slaves;
  const slaveNextReadIdx = slaves.length > 0 ? rrIndex % slaves.length : -1;

  return (
    <>
      <Header />
      <main>
        <div className="team-card" style={{ width: "80%" }}>
          <div className="row" style={{ justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ textAlign: "center", fontSize: "32px" }}>
              Health Dashboard
            </h2>
            <div className="row" style={{ gap: "1rem", alignItems: "center" }}>
              {lastRefresh && (
                <span style={{ color: "rgb(150,150,150)", fontSize: "0.8rem" }}>
                  {lastRefresh.toLocaleTimeString("sr-RS")}
                </span>
              )}
              <button
                className="turnir-obrisi izmeni"
                onClick={handleRefresh}
                disabled={refreshing}
              >
                {refreshing ? "Osvežavam..." : "↻ Osveži"}
              </button>
            </div>
          </div>

          <br />

          {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
          {loading && <p style={{ textAlign: "center" }}>Učitavanje...</p>}

          {!loading && (
            <>
              <div className="row">
                {allOrdered.map((node) => {
                  const slaveIdx   = slaves.findIndex((s) => s.name === node.name);
                  const isNextRead = node.role === "slave" && slaveIdx === slaveNextReadIdx;

                  return (
                    <NodePanel
                      key={node.name}
                      node={node}
                      history={histories[node.name] ?? Array(MAX_HISTORY).fill(null)}
                      isNextRead={isNextRead}
                    />
                  );
                })}

                {allOrdered.length === 0 && (
                  <p style={{ color: "rgb(150,150,150)", padding: "1rem" }}>
                    Nema podataka o čvorovima.
                  </p>
                )}
              </div>

              {slaves.length > 0 && (
                <p style={{ textAlign: "center", fontSize: "0.85rem", color: "rgb(150,150,150)", marginTop: "0.5rem" }}>
                  Round-Robin index: {rrIndex} · Sledeće čitanje →{" "}
                  <span style={{ color: "rgb(9,172,47)" }}>
                    {slaves[slaveNextReadIdx]?.name ?? "—"}
                  </span>
                </p>
              )}
            </>
          )}

          <br />
        </div>
      </main>
    </>
  );
}