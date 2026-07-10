export type DashboardPreviewRow = {
  id: string;
  imageSrc: string;
  title: string;
  meta: string;
  status: string;
};

export type DashboardPreviewRows = {
  myTeams: DashboardPreviewRow[];
  invitations: DashboardPreviewRow[];
  myMatches: DashboardPreviewRow[];
  watchlist: DashboardPreviewRow[];
  tournaments: DashboardPreviewRow[];
  registrations: DashboardPreviewRow[];
  bracket: DashboardPreviewRow[];
  games: DashboardPreviewRow[];
  matchResults: DashboardPreviewRow[];
};
