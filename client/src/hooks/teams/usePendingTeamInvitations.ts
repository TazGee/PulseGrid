import { useEffect, useState } from "react";

import type { ITeamAPIService } from "../../api_services/teams/ITeamAPIService";
import { useApiServices } from "../../api_services/ApiServicesContext";
import { TeamInvitationStatus } from "../../enums/TeamInvitationStatus";
import type { TeamInvitationDto } from "../../models/team/TeamTypes/TeamInvitationDto";

export const usePendingTeamInvitations = (
  isEnabled: boolean,
  refreshKey: string,
  injectedTeamApi?: ITeamAPIService,
) => {
  const { teamApi: contextTeamApi } = useApiServices();
  const teamApi = injectedTeamApi ?? contextTeamApi;

  const [pendingInvitations, setPendingInvitations] = useState<
    TeamInvitationDto[]
  >([]);

  useEffect(() => {
    if (!isEnabled) {
      setPendingInvitations([]);
      return;
    }

    let isActive = true;

    const loadInvitations = async () => {
      const response = await teamApi.getMyInvitations();

      if (!isActive) {
        return;
      }

      if (!response.success || !response.data) {
        setPendingInvitations([]);
        return;
      }

      setPendingInvitations(
        response.data.filter(
          (invitation) => invitation.status === TeamInvitationStatus.PENDING,
        ),
      );
    };

    void loadInvitations();

    return () => {
      isActive = false;
    };
  }, [isEnabled, refreshKey, teamApi]);

  return {
    pendingInvitations,
    pendingInvitationsCount: pendingInvitations.length,
  };
};
