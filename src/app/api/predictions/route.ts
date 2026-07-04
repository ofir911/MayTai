import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/identity";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ predictions: [] });

  const predictions = await prisma.prediction.findMany({ where: { userId: user.id } });
  return NextResponse.json({ predictions });
}

const bodySchema = z.object({
  matchId: z.string().min(1),
  homeScore: z.number().int().min(0).max(20),
  awayScore: z.number().int().min(0).max(20),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "צריך לבחור כינוי קודם" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "ניחוש לא תקין" }, { status: 400 });
  }

  const match = await prisma.match.findUnique({ where: { id: parsed.data.matchId } });
  if (!match) {
    return NextResponse.json({ error: "המשחק לא נמצא" }, { status: 404 });
  }
  if (match.status !== "SCHEDULED") {
    return NextResponse.json({ error: "אי אפשר לנחש אחרי שהמשחק התחיל" }, { status: 409 });
  }

  const prediction = await prisma.prediction.upsert({
    where: { userId_matchId: { userId: user.id, matchId: match.id } },
    create: {
      userId: user.id,
      matchId: match.id,
      homeScore: parsed.data.homeScore,
      awayScore: parsed.data.awayScore,
    },
    update: {
      homeScore: parsed.data.homeScore,
      awayScore: parsed.data.awayScore,
    },
  });

  return NextResponse.json({ prediction });
}
