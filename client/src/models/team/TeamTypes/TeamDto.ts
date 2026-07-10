import type { TeamMemberDto } from "./TeamMemberDto";

export type TeamDto = {
    id: number;
    name: string;
    tag: string;
    captainId: number;
    logo: string | null;
    description: string | null;
    members: TeamMemberDto[];
}