export interface GroupSummary {
  id: string;
  name: string;
  inviteCode: string;
  memberCount: number;
  isOwner: boolean;
}

export interface LeaderboardEntryDTO {
  userId: string;
  nickname: string;
  points: number;
  predictionsScored: number;
}
