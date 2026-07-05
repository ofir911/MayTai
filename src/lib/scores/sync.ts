import { prisma } from "@/lib/db";
import { getScoresProvider } from "@/lib/scores";
import { scorePrediction } from "@/lib/predictions/score";

/** Pulls fixtures from the active provider, upserts them, and scores any predictions for matches that just finished. */
export async function syncMatches() {
  const provider = getScoresProvider();
  const fixtures = await provider.getFixtures();

  for (const fixture of fixtures) {
    const match = await prisma.match.upsert({
      where: { externalId: fixture.externalId },
      create: {
        externalId: fixture.externalId,
        stage: fixture.stage,
        groupName: fixture.groupName ?? null,
        homeTeam: fixture.homeTeam,
        awayTeam: fixture.awayTeam,
        homeFlag: fixture.homeFlag,
        awayFlag: fixture.awayFlag,
        venue: fixture.venue ?? null,
        kickoffAt: fixture.kickoffAt,
        status: fixture.status,
        minute: fixture.minute ?? null,
        homeScore: fixture.homeScore ?? null,
        awayScore: fixture.awayScore ?? null,
      },
      update: {
        status: fixture.status,
        minute: fixture.minute ?? null,
        homeScore: fixture.homeScore ?? null,
        awayScore: fixture.awayScore ?? null,
      },
    });

    if (match.status === "FINISHED" && match.homeScore !== null && match.awayScore !== null) {
      await scoreUnscoredPredictions(match.id, match.homeScore, match.awayScore);
    }
  }

  return fixtures.length;
}

async function scoreUnscoredPredictions(matchId: string, homeScore: number, awayScore: number) {
  const predictions = await prisma.prediction.findMany({
    where: { matchId, points: null },
  });

  for (const prediction of predictions) {
    const points = scorePrediction(prediction, { homeScore, awayScore });
    await prisma.prediction.update({ where: { id: prediction.id }, data: { points } });
  }
}
