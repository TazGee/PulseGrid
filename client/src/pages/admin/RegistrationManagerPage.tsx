import { useEffect, useMemo, useState } from "react";
import Header from "../../components/layout/Header";
import type { TournamentDto } from "../../models/tournament/TournamentTypes/TournamentDto";
import type { TournamentRegistrationDto } from "../../models/tournament/TournamentTypes/TournamentRegistrationDto";
import { RegistrationStatus } from "../../enums/RegistrationStatus";
import type { RegistrationStatus as RegistrationStatusType } from "../../enums/RegistrationStatus";
import type { ITournamentAPIService } from "../../api_services/tournaments/ITournamentAPIService";

const registrationLabels: Record<RegistrationStatusType, string> = {
  [RegistrationStatus.PENDING]: "Na čekanju",
  [RegistrationStatus.CONFIRMED]: "Potvrđena",
  [RegistrationStatus.DISQUALIFIED]: "Diskvalifikovana",
};

type RegistrationDraft = {
  status: RegistrationStatusType;
  seedValue: string;
};

const getRegistrationKey = (registration: TournamentRegistrationDto) =>
  `${registration.tournamentId}-${registration.teamId}`;

type RegistrationManagerPageProps = {
  tournamentApi: ITournamentAPIService;
};

export default function RegistrationManagerPage({ tournamentApi }: RegistrationManagerPageProps) {
  const [tournaments, setTournaments] = useState<TournamentDto[]>([]);
  const [registrations, setRegistrations] = useState<TournamentRegistrationDto[]>([]);
  const [registrationDrafts, setRegistrationDrafts] = useState<Record<string, RegistrationDraft>>({});
  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<RegistrationStatusType | "all">("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadInitialTournaments = async () => {
      try {
        const res = await tournamentApi.getAll();
        if (!isMounted) return;

        if (res.success && res.data) {
          setTournaments(res.data);
          setSelectedTournamentId(res.data[0]?.id ?? null);
        } else {
          setError(res.message ?? "Greška pri učitavanju turnira.");
        }
      } catch {
        if (isMounted) setError("Greška pri učitavanju turnira.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadInitialTournaments();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchRegistrations = async (tournamentId: number | null) => {
      if (!tournamentId) {
        if (isMounted) {
          setRegistrations([]);
          setRegistrationDrafts({});
        }
        return;
      }

      if (isMounted) {
        setMessage("");
        setError("");
      }

      try {
        const res = await tournamentApi.getRegistrations(tournamentId);
        if (!isMounted) return;

        if (res.success && res.data) {
          setRegistrations(res.data);

          const drafts = res.data.reduce<Record<string, RegistrationDraft>>(
            (acc, registration) => {
              acc[getRegistrationKey(registration)] = {
                status: registration.status,
                seedValue: registration.seed === null ? "" : String(registration.seed),
              };

              return acc;
            },
            {},
          );

          setRegistrationDrafts(drafts);
        } else {
          setRegistrations([]);
          setRegistrationDrafts({});
          setError(res.message ?? "Greška pri učitavanju prijava.");
        }
      } catch {
        if (isMounted) {
          setRegistrations([]);
          setRegistrationDrafts({});
          setError("Greška pri učitavanju prijava.");
        }
      }
    };

    void fetchRegistrations(selectedTournamentId);

    return () => {
      isMounted = false;
    };
  }, [selectedTournamentId]);

  const filteredRegistrations = useMemo(() => {
    if (statusFilter === "all") return registrations;
    return registrations.filter((r) => r.status === statusFilter);
  }, [registrations, statusFilter]);

  const selectedTournament = tournaments.find((t) => t.id === selectedTournamentId);

  const refreshRegistrations = async (tournamentId: number) => {
    const res = await tournamentApi.getRegistrations(tournamentId);

    if (res.success && selectedTournamentId === tournamentId) {
      const freshRegistrations = res.data ?? [];
      setRegistrations(freshRegistrations);

      const drafts = freshRegistrations.reduce<Record<string, RegistrationDraft>>(
        (acc, registration) => {
          acc[getRegistrationKey(registration)] = {
            status: registration.status,
            seedValue: registration.seed === null ? "" : String(registration.seed),
          };

          return acc;
        },
        {},
      );

      setRegistrationDrafts(drafts);
    }
  };

  const changeDraftStatus = (
    registration: TournamentRegistrationDto,
    status: RegistrationStatusType,
  ) => {
    const key = getRegistrationKey(registration);

    setRegistrationDrafts((previous) => ({
      ...previous,
      [key]: {
        status,
        seedValue:
          previous[key]?.seedValue ??
          (registration.seed === null ? "" : String(registration.seed)),
      },
    }));
  };

  const changeDraftSeed = (
    registration: TournamentRegistrationDto,
    seedValue: string,
  ) => {
    const key = getRegistrationKey(registration);

    setRegistrationDrafts((previous) => ({
      ...previous,
      [key]: {
        status: previous[key]?.status ?? registration.status,
        seedValue,
      },
    }));
  };

  const saveRegistration = async (registration: TournamentRegistrationDto) => {
    if (!selectedTournamentId) return;

    const currentTournamentId = selectedTournamentId;
    const key = getRegistrationKey(registration);
    const draft = registrationDrafts[key];

    if (!draft) return;

    const seed = draft.seedValue.trim() === "" ? null : Number(draft.seedValue);

    if (seed !== null && (!Number.isInteger(seed) || seed <= 0)) {
      setError("Seed mora biti pozitivan ceo broj.");
      setMessage("");
      return;
    }

    const statusChanged = draft.status !== registration.status;
    const seedChanged = seed !== registration.seed;

    if (!statusChanged && !seedChanged) {
      setMessage("Nema izmena za čuvanje.");
      setError("");
      return;
    }

    setSavingKey(key);
    setMessage("");
    setError("");

    try {
      if (statusChanged) {
        const statusRes = await tournamentApi.updateRegistrationStatus(
          currentTournamentId,
          registration.teamId,
          draft.status,
        );

        if (!statusRes.success) {
          setError(statusRes.message ?? "Greška pri izmeni statusa prijave.");
          return;
        }
      }

      if (seedChanged) {
        const seedRes = await tournamentApi.updateRegistrationSeed(
          currentTournamentId,
          registration.teamId,
          seed,
        );

        if (!seedRes.success) {
          setError(seedRes.message ?? "Greška pri izmeni seed-a.");
          return;
        }
      }

      if (selectedTournamentId !== currentTournamentId) return;

      setMessage("Prijava je uspešno sačuvana.");
      await refreshRegistrations(currentTournamentId);
    } catch {
      if (selectedTournamentId === currentTournamentId) {
        setError("Greška pri čuvanju prijave.");
      }
    } finally {
      if (selectedTournamentId === currentTournamentId) {
        setSavingKey("");
      }
    }
  };

  return (
    <>
      <Header />
      <main className="lista-main">
        <div className="lista-panel" style={{ width: "75vw" }}>
          <h2>Upravljanje prijavama timova</h2>
          <br />

          {loading && <p style={{ textAlign: "center" }}>Učitavanje...</p>}
          {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}
          {message && <p style={{ color: "rgb(9, 172, 47)", textAlign: "center" }}>{message}</p>}

          {!loading && (
            <>
              <div className="row" style={{ gap: "1vw", marginBottom: "1vw" }}>
                <select
                  className="select-field"
                  value={selectedTournamentId ?? ""}
                  onChange={(e) => setSelectedTournamentId(Number(e.target.value))}
                >
                  {tournaments.map((tournament) => (
                    <option key={tournament.id} value={tournament.id}>
                      {tournament.name}
                    </option>
                  ))}
                </select>

                <select
                  className="select-field"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as RegistrationStatusType | "all")}
                >
                  <option value="all">Sve prijave</option>
                  <option value={RegistrationStatus.PENDING}>Na čekanju</option>
                  <option value={RegistrationStatus.CONFIRMED}>Potvrđene</option>
                  <option value={RegistrationStatus.DISQUALIFIED}>Diskvalifikovane</option>
                </select>
              </div>

              {selectedTournament && (
                <p style={{ textAlign: "center", color: "var(--muted)", marginBottom: "1vw" }}>
                  Turnir: {selectedTournament.name} • Format: {selectedTournament.format} • Status: {selectedTournament.status}
                </p>
              )}

              {filteredRegistrations.length === 0 ? (
                <p style={{ textAlign: "center", color: "var(--muted)" }}>
                  Nema prijava za izabrani filter.
                </p>
              ) : (
                <div className="lista-divova">
                  {filteredRegistrations.map((registration) => {
                    const key = getRegistrationKey(registration);
                    const draft = registrationDrafts[key] ?? {
                      status: registration.status,
                      seedValue: registration.seed === null ? "" : String(registration.seed),
                    };

                    const isSaving = savingKey === key;

                    return (
                      <div className="korisnik" key={key}>
                        <div className="korisnik-details">
                          <h3 className="naziv-korisnika">
                            [{registration.teamTag}] {registration.teamName}
                          </h3>
                          <div className="row">
                            <h4 className="korisnik-informacija">
                              Status:
                              <span style={{ color: "rgb(221, 202, 0)" }}>
                                {" "}{registrationLabels[registration.status]}
                              </span>
                            </h4>
                            <h4 className="korisnik-informacija">
                              Datum:
                              <span style={{ color: "rgb(221, 202, 0)" }}>
                                {" "}{new Date(registration.registeredAt).toLocaleString("sr-RS")}
                              </span>
                            </h4>
                          </div>
                        </div>

                        <input
                          className="input-field"
                          style={{ width: "6vw", margin: "0 2vw 0 0" }}
                          type="number"
                          min="1"
                          placeholder="Seed"
                          value={draft.seedValue}
                          onChange={(e) => changeDraftSeed(registration, e.target.value)}
                          disabled={isSaving}
                        />

                        <select
                          className="select-field"
                          value={draft.status}
                          style={{ margin: "0 2vw 0 0" }}
                          disabled={isSaving}
                          onChange={(e) => changeDraftStatus(
                            registration,
                            e.target.value as RegistrationStatusType,
                          )}
                        >
                          <option value={RegistrationStatus.PENDING}>Na čekanju</option>
                          <option value={RegistrationStatus.CONFIRMED}>Potvrđena</option>
                          <option value={RegistrationStatus.DISQUALIFIED}>Diskvalifikovana</option>
                        </select>

                        <button
                          type="button"
                          className="input-button"
                          disabled={isSaving}
                          onClick={() => void saveRegistration(registration)}
                        >
                          {isSaving ? "Čuvanje..." : "Sačuvaj"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}