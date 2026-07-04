import { MockScoresProvider } from "@/lib/scores/providers/mock";
import { ApiFootballProvider } from "@/lib/scores/providers/api-football";
import type { ScoresProvider } from "@/lib/scores/types";

let cached: ScoresProvider | null = null;

export function getScoresProvider(): ScoresProvider {
  if (cached) return cached;

  const kind = process.env.SCORES_PROVIDER ?? "mock";

  if (kind === "api-football") {
    const apiKey = process.env.API_FOOTBALL_KEY;
    if (!apiKey) {
      throw new Error(
        "SCORES_PROVIDER=api-football requires API_FOOTBALL_KEY to be set in the environment.",
      );
    }
    cached = new ApiFootballProvider(apiKey);
  } else {
    cached = new MockScoresProvider();
  }

  return cached;
}

export * from "@/lib/scores/types";
