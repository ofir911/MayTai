import { prisma } from "@/lib/db";

export interface LeaderboardEntry {
  userId: string;
  nickname: string;
  points: number;
  predictionsScored: number;
}

export async function computeLeaderboard(userIds?: string[]): Promise<LeaderboardEntry[]> {
  const users = await prisma.user.findMany({
    where: userIds ? { id: { in: userIds } } : undefined,
    include: {
      predictions: { where: { points: { not: null } } },
    },
  });

  return users
    .map((u) => ({
      userId: u.id,
      nickname: u.nickname,
      points: u.predictions.reduce((sum, p) => sum + (p.points ?? 0), 0),
      predictionsScored: u.predictions.length,
    }))
    .sort((a, b) => b.points - a.points);
}
