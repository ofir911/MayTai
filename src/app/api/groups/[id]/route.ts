import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { computeLeaderboard } from "@/lib/leaderboard";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const group = await prisma.group.findUnique({
    where: { id },
    include: { members: true },
  });
  if (!group) {
    return NextResponse.json({ error: "הקבוצה לא נמצאה" }, { status: 404 });
  }

  const leaderboard = await computeLeaderboard(group.members.map((m) => m.userId));

  return NextResponse.json({
    group: {
      id: group.id,
      name: group.name,
      inviteCode: group.inviteCode,
      ownerId: group.ownerId,
    },
    leaderboard,
  });
}
