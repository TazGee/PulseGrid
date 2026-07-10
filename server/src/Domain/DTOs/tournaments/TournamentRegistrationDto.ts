import { RegistrationStatus } from "../../enums/RegistrationStatus";

export class TournamentRegistrationDto {
  constructor(
    public teamId: number                     = 0,
    public teamName: string                   = "",  // denormalizovano za prikaz
    public teamTag: string                    = "",
    public tournamentId: number               = 0,
    public registeredAt: Date                 = new Date(),
    public status: RegistrationStatus         = RegistrationStatus.PENDING,
    public seed: number | null                = null,
  ) {}
}