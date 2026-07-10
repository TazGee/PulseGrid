import { Team } from "../../models/Team";
import { TeamInvitation } from "../../models/TeamInvitation";
import { TeamMember } from "../../models/TeamMember";
import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";

export interface ITeamReaderRepository {
  findById(id: number): Promise<Team>;
  findByUserId(userId: number): Promise<Team[]>;
  findMembers(teamId: number): Promise<TeamMember[]>;
}

export interface ITeamWriterRepository {
  create(team: Team): Promise<Team>;
  update(team: Team): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}

export interface ITeamMembershipRepository {
  isCaptain(teamId: number, userId: number): Promise<boolean>;
  isMember(teamId: number, userId: number): Promise<boolean>;
  addMember(teamId: number, userId: number): Promise<boolean>;
  removeMember(teamId: number, userId: number): Promise<boolean>;
  transferCaptain(teamId: number, newCaptainId: number): Promise<boolean>;
}

export interface ITeamInvitationRepository {
  findPendingInvitation(
    teamId: number,
    invitedUserId: number,
  ): Promise<TeamInvitation>;

  findInvitationsForUser(userId: number): Promise<TeamInvitation[]>;

  createInvitation(
    teamId: number,
    invitedUserId: number,
    invitedByUserId: number,
  ): Promise<TeamInvitation>;

  updateInvitationStatus(
    invitationId: number,
    status: TeamInvitationStatus,
  ): Promise<boolean>;

  acceptInvitation(
    invitationId: number,
    teamId: number,
    invitedUserId: number,
  ): Promise<boolean>;
}

export interface ITeamRepository
  extends ITeamReaderRepository,
    ITeamWriterRepository,
    ITeamMembershipRepository,
    ITeamInvitationRepository {}
