import type { FixtureData, ScoresProvider } from "@/lib/scores/types";

const WORLD_CUP_2026_LEAGUE_ID = 1; // API-Football's id for the FIFA World Cup
const SEASON = 2026;

/**
 * Real-data provider backed by API-Football (https://www.api-football.com/).
 * Activate by setting SCORES_PROVIDER=api-football and API_FOOTBALL_KEY in .env.
 */
export class ApiFootballProvider implements ScoresProvider {
  readonly id = "api-football";
  readonly isDemo = false;

  constructor(private readonly apiKey: string) {}

  async getFixtures(): Promise<FixtureData[]> {
    const res = await fetch(
      `https://v3.football.api-sports.io/fixtures?league=${WORLD_CUP_2026_LEAGUE_ID}&season=${SEASON}`,
      {
        headers: { "x-apisports-key": this.apiKey },
        // Fixtures change constantly during live play; don't let Next.js cache this.
        cache: "no-store",
      },
    );

    if (!res.ok) {
      throw new Error(`api-football request failed: ${res.status} ${res.statusText}`);
    }

    const json = await res.json();
    return (json.response ?? []).map(mapFixture);
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapFixture(raw: any): FixtureData {
  const statusShort = raw.fixture?.status?.short as string;
  const status = statusShort === "FT" || statusShort === "AET" || statusShort === "PEN"
    ? "FINISHED"
    : statusShort === "NS" || statusShort === "TBD"
      ? "SCHEDULED"
      : "LIVE";

  return {
    externalId: String(raw.fixture.id),
    stage: mapRound(raw.league?.round ?? ""),
    groupName: (raw.league?.round ?? "").toLowerCase().includes("group") ? raw.league.round : null,
    homeTeam: raw.teams.home.name,
    awayTeam: raw.teams.away.name,
    homeFlag: raw.teams.home.logo,
    awayFlag: raw.teams.away.logo,
    venue: raw.fixture.venue?.name ?? null,
    kickoffAt: new Date(raw.fixture.date),
    status,
    minute: raw.fixture.status?.elapsed ?? null,
    homeScore: raw.goals?.home ?? null,
    awayScore: raw.goals?.away ?? null,
  };
}

function mapRound(round: string): FixtureData["stage"] {
  const r = round.toLowerCase();
  if (r.includes("final") && r.includes("semi")) return "SEMI_FINAL";
  if (r.includes("final") && r.includes("third")) return "THIRD_PLACE";
  if (r.includes("final") && r.includes("quarter")) return "QUARTER_FINAL";
  if (r.includes("final")) return "FINAL";
  if (r.includes("16")) return "ROUND_OF_16";
  if (r.includes("32")) return "ROUND_OF_32";
  return "GROUP";
}
