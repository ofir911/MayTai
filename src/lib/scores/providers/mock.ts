import { flagFor } from "@/lib/scores/teams";
import type { FixtureData, ScoresProvider, Stage } from "@/lib/scores/types";

interface GoalEvent {
  minute: number;
  side: "home" | "away";
}

interface FixtureSeed {
  id: string;
  stage: Stage;
  groupName?: string;
  venue: string;
  home: string;
  away: string;
  /** Offset from "now" in minutes. Negative = in the past, positive = future. */
  kickoffOffsetMinutes: number;
  /** Only used for matches that are already finished or currently live. */
  goals?: GoalEvent[];
  /** Final score override for finished matches without minute-by-minute goals (e.g. penalty shootouts). */
  finishedScore?: [number, number];
  note?: string;
}

const DAY = 60 * 24;

// A plausible Round of 16 -> Final bracket anchored to "today". Kickoff offsets
// are relative to the moment the app is loaded, so the demo always looks live.
const SEEDS: FixtureSeed[] = [
  // --- Round of 16 (finished) ---
  { id: "r16-1", stage: "ROUND_OF_16", venue: "MetLife Stadium, New Jersey", home: "Brazil", away: "Japan", kickoffOffsetMinutes: -3 * DAY, finishedScore: [2, 1] },
  { id: "r16-2", stage: "ROUND_OF_16", venue: "Estadio Azteca, Mexico City", home: "Argentina", away: "Australia", kickoffOffsetMinutes: -3 * DAY + 200, finishedScore: [3, 0] },
  { id: "r16-3", stage: "ROUND_OF_16", venue: "BC Place, Vancouver", home: "France", away: "Senegal", kickoffOffsetMinutes: -3 * DAY + 400, finishedScore: [1, 1], note: "צרפת עברה בעונשין 4-3" },
  { id: "r16-4", stage: "ROUND_OF_16", venue: "SoFi Stadium, Los Angeles", home: "Portugal", away: "Morocco", kickoffOffsetMinutes: -2 * DAY, finishedScore: [2, 0] },
  { id: "r16-5", stage: "ROUND_OF_16", venue: "AT&T Stadium, Dallas", home: "England", away: "Switzerland", kickoffOffsetMinutes: -2 * DAY + 200, finishedScore: [2, 1] },
  { id: "r16-6", stage: "ROUND_OF_16", venue: "Estadio BBVA, Monterrey", home: "Spain", away: "USA", kickoffOffsetMinutes: -2 * DAY + 400, finishedScore: [3, 1] },
  { id: "r16-7", stage: "ROUND_OF_16", venue: "Lincoln Financial Field, Philadelphia", home: "Netherlands", away: "Croatia", kickoffOffsetMinutes: -1 * DAY, finishedScore: [1, 0] },
  { id: "r16-8", stage: "ROUND_OF_16", venue: "Mercedes-Benz Stadium, Atlanta", home: "Germany", away: "Colombia", kickoffOffsetMinutes: -1 * DAY + 200, finishedScore: [2, 2], note: "גרמניה עברה בעונשין 5-4" },

  // --- Quarter finals ---
  {
    id: "qf-1",
    stage: "QUARTER_FINAL",
    venue: "MetLife Stadium, New Jersey",
    home: "Brazil",
    away: "Argentina",
    kickoffOffsetMinutes: -52,
    goals: [
      { minute: 18, side: "away" },
      { minute: 41, side: "home" },
      { minute: 77, side: "home" },
    ],
  },
  { id: "qf-2", stage: "QUARTER_FINAL", venue: "SoFi Stadium, Los Angeles", home: "France", away: "Portugal", kickoffOffsetMinutes: 5 * 60 },
  { id: "qf-3", stage: "QUARTER_FINAL", venue: "AT&T Stadium, Dallas", home: "England", away: "Spain", kickoffOffsetMinutes: DAY + 2 * 60 },
  { id: "qf-4", stage: "QUARTER_FINAL", venue: "BC Place, Vancouver", home: "Netherlands", away: "Germany", kickoffOffsetMinutes: DAY + 5 * 60 },

  // --- Semi finals / final (participants TBD until quarters finish) ---
  { id: "sf-1", stage: "SEMI_FINAL", venue: "Estadio Azteca, Mexico City", home: "מנצחת רבע גמר 1", away: "מנצחת רבע גמר 2", kickoffOffsetMinutes: 10 * DAY },
  { id: "sf-2", stage: "SEMI_FINAL", venue: "MetLife Stadium, New Jersey", home: "מנצחת רבע גמר 3", away: "מנצחת רבע גמר 4", kickoffOffsetMinutes: 10 * DAY + 200 },
  { id: "third-place", stage: "THIRD_PLACE", venue: "Hard Rock Stadium, Miami", home: "מפסידת חצי גמר 1", away: "מפסידת חצי גמר 2", kickoffOffsetMinutes: 14 * DAY },
  { id: "final", stage: "FINAL", venue: "MetLife Stadium, New Jersey", home: "מנצחת חצי גמר 1", away: "מנצחת חצי גמר 2", kickoffOffsetMinutes: 15 * DAY },
];

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return h;
}

/** Deterministic pseudo-random goal minutes for a live match without a scripted seed. */
function generateGoals(id: string): GoalEvent[] {
  const rand = mulberry32(hashString(id));
  const count = Math.floor(rand() * 4); // 0-3 goals across the match
  const goals: GoalEvent[] = [];
  for (let i = 0; i < count; i++) {
    goals.push({
      minute: Math.floor(rand() * 88) + 1,
      side: rand() > 0.5 ? "home" : "away",
    });
  }
  return goals.sort((a, b) => a.minute - b.minute);
}

function buildFixture(seed: FixtureSeed, now: Date): FixtureData {
  const kickoffAt = new Date(now.getTime() + seed.kickoffOffsetMinutes * 60_000);
  const elapsedMinutes = Math.floor((now.getTime() - kickoffAt.getTime()) / 60_000);

  const base = {
    externalId: seed.id,
    stage: seed.stage,
    groupName: seed.groupName ?? null,
    homeTeam: seed.home,
    awayTeam: seed.away,
    homeFlag: flagFor(seed.home),
    awayFlag: flagFor(seed.away),
    venue: seed.venue,
    kickoffAt,
  };

  if (seed.finishedScore) {
    return {
      ...base,
      status: "FINISHED",
      minute: 90,
      homeScore: seed.finishedScore[0],
      awayScore: seed.finishedScore[1],
    };
  }

  if (elapsedMinutes < 0) {
    return { ...base, status: "SCHEDULED", minute: null, homeScore: null, awayScore: null };
  }

  const goals = seed.goals ?? (seed.stage === "QUARTER_FINAL" || seed.stage === "SEMI_FINAL" || seed.stage === "FINAL" ? generateGoals(seed.id) : []);
  const isFinished = elapsedMinutes >= 95;
  const clampedMinute = Math.min(elapsedMinutes, 90);
  const homeScore = goals.filter((g) => g.side === "home" && g.minute <= clampedMinute).length;
  const awayScore = goals.filter((g) => g.side === "away" && g.minute <= clampedMinute).length;

  return {
    ...base,
    status: isFinished ? "FINISHED" : "LIVE",
    minute: clampedMinute,
    homeScore,
    awayScore,
  };
}

export class MockScoresProvider implements ScoresProvider {
  readonly id = "mock";
  readonly isDemo = true;

  async getFixtures(): Promise<FixtureData[]> {
    const now = new Date();
    return SEEDS.map((seed) => buildFixture(seed, now));
  }
}
