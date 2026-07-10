import { CreateTeamDto } from "../../DTOs/teams/CreateTeamDto";
import { UpdateTeamDto } from "../../DTOs/teams/UpdateTeamDto";
import { TeamDto } from "../../DTOs/teams/TeamDto";
import { TeamInvitationDto } from "../../DTOs/teams/TeamInvitationDto";
import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";
import { PublicTeamProfileDto } from "../../DTOs/teams/PublicTeamProfileDto";

export interface ITeamService {
  getMyTeams(userId: number): Promise<TeamDto[]>;
  getById(id: number): Promise<TeamDto>;

  create(dto: CreateTeamDto, captainId: number): Promise<TeamDto>;

  update(
    id: number,
    dto: UpdateTeamDto,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean>;

  delete(
    id: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean>;

  addMember(
    teamId: number,
    userId: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean>;

  removeMember(
    teamId: number,
    userId: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean>;

  transferCaptain(
    teamId: number,
    newCaptainId: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean>;

  getMyInvitations(userId: number): Promise<TeamInvitationDto[]>;

  getPublicProfile(id: number): Promise<PublicTeamProfileDto>;

  sendInvitation(
    teamId: number,
    invitedUserId: number,
    invitedUsername: string,
    currentUserId: number,
  ): Promise<TeamInvitationDto>;

  respondInvitation(
    teamId: number,
    response: TeamInvitationStatus.ACCEPTED | TeamInvitationStatus.REJECTED,
    currentUserId: number,
  ): Promise<boolean>;
}