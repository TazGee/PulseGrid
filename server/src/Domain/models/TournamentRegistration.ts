import { RegistrationStatus } from "../enums/RegistrationStatus";

export class TournamentRegistration {
  constructor(
    public teamId: number                  = 0,
    public tournamentId: number            = 0,
    public registeredAt: Date              = new Date(),
    public status: RegistrationStatus      = RegistrationStatus.PENDING,
    public seed: number | null             = null,
  ) {}
}