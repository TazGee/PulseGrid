import { useEffect, useState, useMemo } from "react";
import Header from "../../components/layout/Header";
import type { AuditLogDto } from "../../models/audit/AuditTypes/AuditLogDto";
import type { UserDto } from "../../models/user/UserTypes";
import { AuditLogStatus } from "../../enums/AuditLogStatus";
import defaultPhoto from "../../assets/img/person.png";
import type { IAuditAPIService } from "../../api_services/audit/IAuditAPIService";
import type { IUsersAPIService } from "../../api_services/users/IUsersAPIService";

const PAGE_SIZE = 20;

const statusLabel: Record<AuditLogStatus, string> = {
  [AuditLogStatus.SUCCESS]: "Uspešno",
  [AuditLogStatus.FAILED]:  "Neuspešno",
};

const statusColor: Record<AuditLogStatus, string> = {
  [AuditLogStatus.SUCCESS]: "rgb(9, 172, 47)",
  [AuditLogStatus.FAILED]:  "rgb(200, 60, 60)",
};

const cellStyle: React.CSSProperties = {
  textAlign: "center",
  alignItems: "center",
  justifyContent: "center",
};

type AuditLogPageProps = {
  auditApi: IAuditAPIService;
  usersApi: IUsersAPIService;
};

export default function AuditLogPage({ auditApi, usersApi }: AuditLogPageProps) {
  const [logs, setLogs]       = useState<AuditLogDto[]>([]);
  const [users, setUsers]     = useState<UserDto[]>([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(true);

  const [filterAction, setFilterAction]         = useState("svi");
  const [filterEntityType, setFilterEntityType] = useState("svi");
  const [filterStatus, setFilterStatus]         = useState("svi");

  useEffect(() => {
    usersApi.getAll().then((res) => {
      if (res.success) setUsers(res.data ?? []);
    });
  }, []);

  useEffect(() => {
    auditApi
      .getAll({ page, limit: PAGE_SIZE })
      .then((res) => {
        if (res.success && res.data) {
          setLogs(res.data.items);
          setTotal(res.data.total);
          setError("");
        } else {
          setError(res.message ?? "Greška pri učitavanju audit logova");
        }
      })
      .catch(() => setError("Greška pri učitavanju audit logova"))
      .finally(() => setLoading(false));
  }, [page]);

  const userMap = useMemo(
    () => new Map(users.map((u) => [u.id, u.username])),
    [users],
  );

  const uniqueActions = useMemo(
    () => [...new Set(logs.map((l) => l.action))],
    [logs],
  );

  const uniqueEntityTypes = useMemo(
    () => [...new Set(logs.map((l) => l.entityType))],
    [logs],
  );

  const filtered = useMemo(() => {
    return logs
      .filter((l) => filterAction     === "svi" || l.action     === filterAction)
      .filter((l) => filterEntityType === "svi" || l.entityType === filterEntityType)
      .filter((l) => filterStatus     === "svi" || l.status     === filterStatus);
  }, [filterAction, filterEntityType, filterStatus, logs]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <>
      <Header />
      <main className="lista-main">
        <div className="lista-panel" style={{ width: "80vw" }}>
          <h2 style={{ marginBottom: "0.4rem" }}>Audit log</h2>

          <div className="filtriranje-turnira">
            Filtriranje logova
            <div className="filter-field">
              <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>Akcija:</h3>
              <select
                className="select-field"
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
              >
                <option value="svi">Sve</option>
                {uniqueActions.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>Entitet:</h3>
              <select
                className="select-field"
                value={filterEntityType}
                onChange={(e) => setFilterEntityType(e.target.value)}
              >
                <option value="svi">Svi</option>
                {uniqueEntityTypes.map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <h3 style={{ fontSize: "0.7vw", margin: "auto 0.4vw" }}>Status:</h3>
              <select
                className="select-field"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="svi">Svi</option>
                {Object.values(AuditLogStatus).map((s) => (
                  <option key={s} value={s}>{statusLabel[s]}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="lista-divova" style={{ marginTop: "0.4rem" }}>
            <div className="audit">
              <h3 className="audit-text-header" style={{ width: "15%", ...cellStyle }}>Korisnik</h3>
              <h3 className="audit-text-header" style={{ width: "15%", ...cellStyle }}>Akcija</h3>
              <h3 className="audit-text-header" style={{ width: "31%", ...cellStyle }}>Opis</h3>
              <h3 className="audit-text-header" style={{ width: "10%", ...cellStyle }}>IP adresa</h3>
              <h3 className="audit-text-header" style={{ width: "10%", ...cellStyle }}>Status</h3>
              <h3 className="audit-text-header" style={{ width: "15%", ...cellStyle }}>Datum i vreme</h3>
            </div>

            {error && (
              <p style={{ color: "red", padding: "1rem" }}>{error}</p>
            )}

            {loading && (
              <p style={{ padding: "1rem" }}>Učitavanje...</p>
            )}

            {!loading && !error && filtered.length === 0 && (
              <p style={{ padding: "1rem" }}>Nema logova za prikaz.</p>
            )}

            {!loading && filtered.map((l) => (
              <div className="audit" key={l.id}>
                <div className="row" style={{ width: "20%", ...cellStyle }}>
                  <img className="audit-profilna" src={defaultPhoto} alt="" />
                  <h3 className="audit-text" style={cellStyle}>
                    {l.userId !== null
                      ? `${userMap.get(l.userId) ?? "Nepoznat"} (ID: ${l.userId})`
                      : "—"
                    }
                  </h3>
                </div>
                <h3 className="audit-text" style={{ width: "10%", ...cellStyle }}>
                  {l.action}
                </h3>
                <h3 className="audit-text" style={{ width: "35%", ...cellStyle }}>
                  {l.description ?? "—"}
                </h3>
                <h3 className="audit-text" style={{ width: "10%", ...cellStyle }}>
                  {l.ipAddress ?? "—"}
                </h3>
                <h3
                  className="audit-text"
                  style={{ width: "10%", color: statusColor[l.status], ...cellStyle }}
                >
                  {statusLabel[l.status]}
                </h3>
                <h3 className="audit-text" style={{ width: "15%", ...cellStyle }}>
                  {new Date(l.createdAt).toLocaleString("sr-RS")}
                </h3>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="row" style={{ justifyContent: "center", gap: "0.5rem", padding: "1rem 0" }}>
              <button
                className="turnir-obrisi izmeni"
                onClick={() => { setLoading(true); setPage((p) => Math.max(1, p - 1)); }}
                disabled={page === 1}
              >
                ← Prethodna
              </button>
              <span style={{ margin: "auto 0.5rem" }}>
                {page} / {totalPages}
              </span>
              <button
                className="turnir-obrisi izmeni"
                onClick={() => { setLoading(true); setPage((p) => Math.min(totalPages, p + 1)); }}
                disabled={page === totalPages}
              >
                Sledeća →
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}