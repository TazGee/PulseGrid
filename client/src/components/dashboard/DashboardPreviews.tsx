import type { DashboardPreviewRow } from "../../types/dashboard/DashboardPreviewRow";

const PreviewHeader = ({ title }: { title: string }) => (
  <div className="dashboard-mini-header">
    <span>{title}</span>
    <span>Status</span>
  </div>
);

const PreviewRow = ({ row }: { row: DashboardPreviewRow }) => (
  <div className="dashboard-mini-row">
    <img className="dashboard-mini-row-image" src={row.imageSrc} alt="" />

    <div className="dashboard-mini-row-text">
      <strong>{row.title}</strong>
      <span>{row.meta}</span>
    </div>

    <span className="dashboard-mini-status">{row.status}</span>
  </div>
);

const EmptyPreview = ({ message }: { message: string }) => (
  <div className="dashboard-mini-empty">
    {message}
  </div>
);

type DashboardRowsPreviewProps = {
  title: string;
  rows: DashboardPreviewRow[];
  emptyMessage: string;
};

function DashboardRowsPreview({
  title,
  rows,
  emptyMessage,
}: DashboardRowsPreviewProps) {
  return (
    <div className="dashboard-mini-page">
      <PreviewHeader title={title} />

      {rows.length > 0 ? (
        rows.map((row) => <PreviewRow key={row.id} row={row} />)
      ) : (
        <EmptyPreview message={emptyMessage} />
      )}
    </div>
  );
}

export const MyTeamsPreview = ({ rows }: { rows: DashboardPreviewRow[] }) => (
  <DashboardRowsPreview
    title="Moji timovi"
    rows={rows}
    emptyMessage="Trenutno nemate timove za prikaz."
  />
);

export const InvitationsPreview = ({ rows }: { rows: DashboardPreviewRow[] }) => (
  <DashboardRowsPreview
    title="Pozivnice"
    rows={rows}
    emptyMessage="Trenutno nemate pozivnice za timove."
  />
);

export const MyMatchesPreview = ({ rows }: { rows: DashboardPreviewRow[] }) => (
  <DashboardRowsPreview
    title="Moji mečevi"
    rows={rows}
    emptyMessage="Trenutno nema mečeva za vaše timove."
  />
);

export const WatchlistPreview = ({ rows }: { rows: DashboardPreviewRow[] }) => (
  <DashboardRowsPreview
    title="Watchlist"
    rows={rows}
    emptyMessage="Trenutno ne pratite nijedan turnir."
  />
);

export const ManageTournamentsPreview = ({ rows }: { rows: DashboardPreviewRow[] }) => (
  <DashboardRowsPreview
    title="Upravljanje turnirima"
    rows={rows}
    emptyMessage="Nema turnira za administratorski pregled."
  />
);

export const RegistrationsPreview = ({ rows }: { rows: DashboardPreviewRow[] }) => (
  <DashboardRowsPreview
    title="Upravljanje prijavama"
    rows={rows}
    emptyMessage="Nema prijava za odabrani turnir."
  />
);

export const GenerateBracketPreview = ({ rows }: { rows: DashboardPreviewRow[] }) => (
  <DashboardRowsPreview
    title="Generisanje bracket-a"
    rows={rows}
    emptyMessage="Nema generisanih mečeva za prvi turnir."
  />
);

export const GamesCatalogPreview = ({ rows }: { rows: DashboardPreviewRow[] }) => (
  <DashboardRowsPreview
    title="Katalog igara"
    rows={rows}
    emptyMessage="Nema igara u katalogu."
  />
);

export const MatchResultsPreview = ({ rows }: { rows: DashboardPreviewRow[] }) => (
  <DashboardRowsPreview
    title="Rezultati mečeva"
    rows={rows}
    emptyMessage="Nema mečeva za prikaz rezultata."
  />
);
