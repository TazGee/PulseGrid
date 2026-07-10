export type PublicTeamProfileMemberDto = {
  userId: number;
  username: string;
  name: string;
  role: "captain" | "member";
  profilePicture: string | null;
}

export type PublicTeamProfileDto = {
  id: number;
  name: string;
  tag: string;
  logo: string | null;
  description: string | null;
  members: PublicTeamProfileMemberDto[];
}
