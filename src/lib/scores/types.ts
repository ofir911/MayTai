export type MatchStatus = "SCHEDULED" | "LIVE" | "FINISHED";

export type Stage =
  | "GROUP"
  | "ROUND_OF_32"
  | "ROUND_OF_16"
  | "QUARTER_FINAL"
  | "SEMI_FINAL"
  | "THIRD_PLACE"
  | "FINAL";

export interface FixtureData {
  externalId: string;
  stage: Stage;
  groupName?: string | null;
  homeTeam: string;
  awayTeam: string;
  homeFlag: string;
  awayFlag: string;
  venue?: string | null;
  kickoffAt: Date;
  status: MatchStatus;
  minute?: number | null;
  homeScore?: number | null;
  awayScore?: number | null;
}

export interface ScoresProvider {
  /** Human-readable id shown in the UI, e.g. "mock" or "api-football". */
  readonly id: string;
  /** Whether this provider is generated/demo data rather than a real feed. */
  readonly isDemo: boolean;
  getFixtures(): Promise<FixtureData[]>;
}
