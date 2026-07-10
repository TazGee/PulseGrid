import type { RegistrationStatus } from "../../../enums/RegistrationStatus";

export type TournamentRegistrationDto = {
  teamId: number;
  teamName: string;
  teamTag: string;
  tournamentId: number;
  registeredAt: Date;
  status: RegistrationStatus;
  seed: number | null;
};
