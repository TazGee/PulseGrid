export type TeamMemberDto = {
  userId: number;
  username: string;
  name: string;
  role: "captain" | "member";
  joinedAt: string | null;
  profilePicture: string | null;
}
