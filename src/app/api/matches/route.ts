import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { syncMatches } from "@/lib/scores/sync";
import { getScoresProvider } from "@/lib/scores";
import { watchLiveUrl } from "@/lib/streaming";

// Module-scoped throttle so every poll from every client doesn't hit the
// upstream provider - good enough for a single-instance deployment.
let lastSyncAt = 0;
const SYNC_INTERVAL_MS = 15_000;

export async function GET() {
  const now = Date.now();
  if (now - lastSyncAt > SYNC_INTERVAL_MS) {
    lastSyncAt = now;
    await syncMatches();
  }

  const matches = await prisma.match.findMany({ orderBy: { kickoffAt: "asc" } });
  const provider = getScoresProvider();

  return NextResponse.json({
    isDemo: provider.isDemo,
    matches: matches.map((m) => ({
      id: m.id,
      stage: m.stage,
      groupName: m.groupName,
      homeTeam: m.homeTeam,
      awayTeam: m.awayTeam,
      homeFlag: m.homeFlag,
      awayFlag: m.awayFlag,
      venue: m.venue,
      kickoffAt: m.kickoffAt,
      status: m.status,
      minute: m.minute,
      homeScore: m.homeScore,
      awayScore: m.awayScore,
      watchUrl: m.status === "LIVE" ? watchLiveUrl(m.homeTeam, m.awayTeam) : null,
    })),
  });
}
