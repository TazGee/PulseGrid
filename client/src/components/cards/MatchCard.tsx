import type { KeyboardEvent } from "react";
import defaultTeamPicture from "../../assets/img/teams.png";
import { getImageSource } from "../../helpers/images/base64Image";
import type { MatchDto } from "../../models/match/MatchTypes/MatchDto";

type MatchCardProps = {
  match: MatchDto;
  statusLabel: string;
  onDetailsClick: () => void;
};

export function MatchCard({ match, statusLabel, onDetailsClick }: MatchCardProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onDetailsClick();
    }
  };

  return (
    <div
      className="my-match-card"
      role="button"
      tabIndex={0}
      onClick={onDetailsClick}
      onKeyDown={handleKeyDown}
    >
      <div className="my-match-team my-match-team-left">
        <img
          className="my-match-team-logo"
          src={getImageSource(match.team1Logo, defaultTeamPicture)}
          alt=""
        />
        <h3 className="my-match-team-name">{match.team1Name || "TBD"}</h3>
      </div>

      <div className="my-match-info">
        <h3 className="my-match-score">
          {match.team1Score ?? 0} - {match.team2Score ?? 0}
        </h3>

        <p className="my-match-meta">
          Runda <span>{match.round}</span>
        </p>

        <p className="my-match-meta">
          Status <span>{statusLabel}</span>
        </p>
      </div>

      <div className="my-match-team my-match-team-right">
        <h3 className="my-match-team-name">{match.team2Name || "TBD"}</h3>
        <img
          className="my-match-team-logo"
          src={getImageSource(match.team2Logo, defaultTeamPicture)}
          alt=""
        />
      </div>
    </div>
  );
}
