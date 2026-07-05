import type { MatchStatus, Stage } from "@/lib/scores/types";

export interface MatchDTO {
  id: string;
  stage: Stage;
  groupName: string | null;
  homeTeam: string;
  awayTeam: string;
  homeFlag: string;
  awayFlag: string;
  venue: string | null;
  kickoffAt: string;
  status: MatchStatus;
  minute: number | null;
  homeScore: number | null;
  awayScore: number | null;
  watchUrl: string | null;
}
