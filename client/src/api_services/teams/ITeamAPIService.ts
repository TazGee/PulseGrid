import type { ApiResponse } from "../users/IUsersAPIService";
import type { TeamDto } from "../../models/team/TeamTypes/TeamDto";
import type { CreateTeamDto } from "../../models/team/TeamTypes/CreateTeamDto";
import type { UpdateTeamDto } from "../../models/team/TeamTypes/UpdateTeamDto";
import type { TeamInvitationDto } from "../../models/team/TeamTypes/TeamInvitationDto";
import type { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";
import type { PublicTeamProfileDto } from "../../models/team/TeamTypes/PublicTeamProfileDto";

export interface ITeamAPIService {
  getAll(): Promise<ApiResponse<TeamDto[]>>;
  getById(id: number): Promise<ApiResponse<TeamDto>>;
  create(dto: CreateTeamDto): Promise<ApiResponse<TeamDto>>;
  update(id: number, dto: UpdateTeamDto): Promise<ApiResponse<void>>;
  join(teamId: number): Promise<ApiResponse<void>>;
  leave(teamId: number): Promise<ApiResponse<void>>;
  removeMember(teamId: number, userId: number): Promise<ApiResponse<void>>;
  transferCaptain(teamId: number, userId: number): Promise<ApiResponse<void>>;
  getMyTeams(): Promise<ApiResponse<TeamDto[]>>;
  getMyInvitations(): Promise<ApiResponse<TeamInvitationDto[]>>;
  getPublicProfile(id: number,): Promise<ApiResponse<PublicTeamProfileDto>>;
  sendInvitation(teamId: number, username: string): Promise<ApiResponse<void>>;
  respondInvitation(teamId: number, response: TeamInvitationStatus): Promise<ApiResponse<void>>;
}