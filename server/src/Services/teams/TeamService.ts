import { ITeamService } from "../../Domain/services/teams/ITeamService";
import {
  ITeamInvitationRepository,
  ITeamMembershipRepository,
  ITeamReaderRepository,
  ITeamWriterRepository,
} from "../../Domain/repositories/teams/ITeamRepository";
import { IUserRepository } from "../../Domain/repositories/users/IUserRepository";
import { CreateTeamDto } from "../../Domain/DTOs/teams/CreateTeamDto";
import { UpdateTeamDto } from "../../Domain/DTOs/teams/UpdateTeamDto";
import { TeamDto } from "../../Domain/DTOs/teams/TeamDto";
import { TeamMemberDto } from "../../Domain/DTOs/teams/TeamMemberDto";
import { TeamInvitationDto } from "../../Domain/DTOs/teams/TeamInvitationDto";
import { Team } from "../../Domain/models/Team";
import { TeamMember } from "../../Domain/models/TeamMember";
import { TeamInvitation } from "../../Domain/models/TeamInvitation";
import { TeamInvitationStatus } from "../../Domain/enums/TeamInvitationStatus";
import { PublicTeamProfileDto, PublicTeamProfileMemberDto } from "../../Domain/DTOs/teams/PublicTeamProfileDto";

export class TeamService implements ITeamService {
  public constructor(
    private readonly teamReaderRepo: ITeamReaderRepository,
    private readonly teamWriterRepo: ITeamWriterRepository,
    private readonly teamMembershipRepo: ITeamMembershipRepository,
    private readonly teamInvitationRepo: ITeamInvitationRepository,
    private readonly userRepo: IUserRepository,
  ) {}

  private toMemberDto(member: TeamMember): TeamMemberDto {
    return new TeamMemberDto(
      member.userId,
      member.username,
      member.name,
      member.role,
      member.joinedAt,
      member.profilePicture,
    );
  }

  private async toDto(team: Team): Promise<TeamDto> {
    const members = await this.teamReaderRepo.findMembers(team.id);

    return new TeamDto(
      team.id,
      team.name,
      team.tag,
      team.captainId,
      team.logo,
      team.description,
      members.map((member) => this.toMemberDto(member)),
    );
  }

  private async toInvitationDto(
    invitation: TeamInvitation,
  ): Promise<TeamInvitationDto> {
    const team = await this.teamReaderRepo.findById(invitation.teamId);

    if (team.id === 0) {
      return new TeamInvitationDto();
    }

    return new TeamInvitationDto(
      invitation.id,
      invitation.teamId,
      team.name,
      team.tag,
      team.logo,
      invitation.invitedUserId,
      invitation.invitedByUserId,
      invitation.status,
      invitation.createdAt,
      invitation.respondedAt,
    );
  }

  private async canManage(
    teamId: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean> {
    if (isAdmin) return true;
    return this.teamMembershipRepo.isCaptain(teamId, currentUserId);
  }

  async getMyTeams(userId: number): Promise<TeamDto[]> {
    const teams = await this.teamReaderRepo.findByUserId(userId);
    return Promise.all(teams.map((team) => this.toDto(team)));
  }

  async getById(id: number): Promise<TeamDto> {
    const team = await this.teamReaderRepo.findById(id);

    if (team.id === 0) {
      return new TeamDto();
    }

    return this.toDto(team);
  }

  async create(dto: CreateTeamDto, captainId: number): Promise<TeamDto> {
    const team = new Team(
      0,
      dto.name.trim(),
      dto.tag.trim().toUpperCase(),
      captainId,
      dto.logo?.trim() ? dto.logo.trim() : null,
      dto.description?.trim() ? dto.description.trim() : null,
    );

    const created = await this.teamWriterRepo.create(team);

    if (created.id === 0) {
      return new TeamDto();
    }

    return this.toDto(created);
  }

  async update(
    id: number,
    dto: UpdateTeamDto,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean> {
    const existing = await this.teamReaderRepo.findById(id);

    if (existing.id === 0) {
      return false;
    }

    if (!(await this.canManage(id, currentUserId, isAdmin))) {
      return false;
    }

    const team = new Team(
      id,
      dto.name.trim(),
      dto.tag.trim().toUpperCase(),
      existing.captainId,
      dto.logo?.trim() ? dto.logo.trim() : null,
      dto.description?.trim() ? dto.description.trim() : null,
    );

    return this.teamWriterRepo.update(team);
  }

  async delete(
    id: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean> {
    const existing = await this.teamReaderRepo.findById(id);

    if (existing.id === 0) {
      return false;
    }

    if (!(await this.canManage(id, currentUserId, isAdmin))) {
      return false;
    }

    return this.teamWriterRepo.delete(id);
  }

  async addMember(
    teamId: number,
    userId: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean> {
    const existing = await this.teamReaderRepo.findById(teamId);

    if (existing.id === 0 || userId <= 0) {
      return false;
    }

    if (!(await this.canManage(teamId, currentUserId, isAdmin))) {
      return false;
    }

    const alreadyMember = await this.teamMembershipRepo.isMember(teamId, userId);

    if (alreadyMember) {
      return false;
    }

    return this.teamMembershipRepo.addMember(teamId, userId);
  }

  async removeMember(
  teamId: number,
  userId: number,
  currentUserId: number,
  isAdmin: boolean,
): Promise<boolean> {
  const existing = await this.teamReaderRepo.findById(teamId);

  if (existing.id === 0 || userId <= 0) {
    return false;
  }

  if (existing.captainId === userId) {
    return false;
  }

  const targetIsMember = await this.teamMembershipRepo.isMember(teamId, userId);

  if (!targetIsMember) {
    return false;
  }

  const currentUserIsCaptain = await this.teamMembershipRepo.isCaptain(
    teamId,
    currentUserId,
  );

  const userIsLeavingHimself = currentUserId === userId;

  if (!isAdmin && !currentUserIsCaptain && !userIsLeavingHimself) {
    return false;
  }

  return this.teamMembershipRepo.removeMember(teamId, userId);
}

  async transferCaptain(
    teamId: number,
    newCaptainId: number,
    currentUserId: number,
    isAdmin: boolean,
  ): Promise<boolean> {
    const existing = await this.teamReaderRepo.findById(teamId);

    if (existing.id === 0 || newCaptainId <= 0) {
      return false;
    }

    if (!(await this.canManage(teamId, currentUserId, isAdmin))) {
      return false;
    }

    const newCaptainIsMember = await this.teamMembershipRepo.isMember(
      teamId,
      newCaptainId,
    );

    if (!newCaptainIsMember) {
      return false;
    }

    return this.teamMembershipRepo.transferCaptain(teamId, newCaptainId);
  }

  async getMyInvitations(userId: number): Promise<TeamInvitationDto[]> {
    if (!Number.isInteger(userId) || userId <= 0) {
      return [];
    }

    const invitations = await this.teamInvitationRepo.findInvitationsForUser(userId);

    const dtos = await Promise.all(
      invitations.map((invitation) => this.toInvitationDto(invitation)),
    );

    return dtos.filter((dto) => dto.invitationId !== 0);
  }

  async getPublicProfile(id: number): Promise<PublicTeamProfileDto> {

    const team = await this.teamReaderRepo.findById(id);

    if (team.id === 0) {
      return new PublicTeamProfileDto();
    }

    const members =
      await this.teamReaderRepo.findMembers(team.id);

    return new PublicTeamProfileDto(
      team.id,
      team.name,
      team.tag,
      team.logo,
      team.description,
      members.map(
        (member) =>
          new PublicTeamProfileMemberDto(
            member.userId,
            member.username,
            member.name,
            member.role,
            member.profilePicture,
          ),
      ),
    );
  }

  async sendInvitation(
    teamId: number,
    invitedUserId: number,
    invitedUsername: string,
    currentUserId: number,
  ): Promise<TeamInvitationDto> {
    const team = await this.teamReaderRepo.findById(teamId);

    if (team.id === 0) {
      return new TeamInvitationDto();
    }

    const currentUserIsCaptain = await this.teamMembershipRepo.isCaptain(
      teamId,
      currentUserId,
    );

    if (!currentUserIsCaptain) {
      return new TeamInvitationDto();
    }

    let resolvedUserId = invitedUserId;

    if (resolvedUserId <= 0 && invitedUsername.trim().length > 0) {
      const user = await this.userRepo.findByUsername(invitedUsername.trim());
      resolvedUserId = user.id;
    }

    if (
      resolvedUserId <= 0 ||
      resolvedUserId === currentUserId ||
      resolvedUserId === team.captainId
    ) {
      return new TeamInvitationDto();
    }

    const invitedUser = await this.userRepo.findById(resolvedUserId);

    if (invitedUser.id === 0 || invitedUser.isActive !== 1) {
      return new TeamInvitationDto();
    }

    const alreadyMember = await this.teamMembershipRepo.isMember(teamId, resolvedUserId);

    if (alreadyMember) {
      return new TeamInvitationDto();
    }

    const pendingInvitation = await this.teamInvitationRepo.findPendingInvitation(
      teamId,
      resolvedUserId,
    );

    if (pendingInvitation.id !== 0) {
      return new TeamInvitationDto();
    }

    const created = await this.teamInvitationRepo.createInvitation(
      teamId,
      resolvedUserId,
      currentUserId,
    );

    if (created.id === 0) {
      return new TeamInvitationDto();
    }

    return this.toInvitationDto(created);
  }

  async respondInvitation(
    teamId: number,
    response: TeamInvitationStatus.ACCEPTED | TeamInvitationStatus.REJECTED,
    currentUserId: number,
  ): Promise<boolean> {
    const team = await this.teamReaderRepo.findById(teamId);

    if (team.id === 0) {
      return false;
    }

    const invitation = await this.teamInvitationRepo.findPendingInvitation(
      teamId,
      currentUserId,
    );

    if (invitation.id === 0) {
      return false;
    }

    if (response === TeamInvitationStatus.REJECTED) {
      return this.teamInvitationRepo.updateInvitationStatus(
        invitation.id,
        TeamInvitationStatus.REJECTED,
      );
    }

    const alreadyMember = await this.teamMembershipRepo.isMember(teamId, currentUserId);

    if (alreadyMember) {
      return false;
    }

    return this.teamInvitationRepo.acceptInvitation(invitation.id, teamId, currentUserId);
  }
}