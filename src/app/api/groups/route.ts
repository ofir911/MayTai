import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/identity";
import { generateInviteCode } from "@/lib/invite-code";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ groups: [] });

  const memberships = await prisma.groupMember.findMany({
    where: { userId: user.id },
    include: { group: { include: { _count: { select: { members: true } } } } },
    orderBy: { joinedAt: "asc" },
  });

  return NextResponse.json({
    groups: memberships.map((m) => ({
      id: m.group.id,
      name: m.group.name,
      inviteCode: m.group.inviteCode,
      memberCount: m.group._count.members,
      isOwner: m.group.ownerId === user.id,
    })),
  });
}

const bodySchema = z.object({ name: z.string().trim().min(2, "שם קצר מדי").max(40, "שם ארוך מדי") });

function isUniqueConstraintError(e: unknown): boolean {
  return typeof e === "object" && e !== null && "code" in e && (e as { code: unknown }).code === "P2002";
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "צריך לבחור כינוי קודם" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "שם קבוצה לא תקין" }, { status: 400 });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const group = await prisma.group.create({
        data: {
          name: parsed.data.name,
          ownerId: user.id,
          inviteCode: generateInviteCode(),
          members: { create: { userId: user.id } },
        },
      });
      return NextResponse.json({
        group: { id: group.id, name: group.name, inviteCode: group.inviteCode },
      });
    } catch (e) {
      if (isUniqueConstraintError(e)) continue; // invite code collision, retry with a new one
      throw e;
    }
  }

  return NextResponse.json({ error: "לא הצלחנו ליצור קבוצה, נסו שוב" }, { status: 500 });
}
