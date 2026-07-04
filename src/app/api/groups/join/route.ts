import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/identity";

const bodySchema = z.object({ code: z.string().trim().min(4).max(12) });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "צריך לבחור כינוי קודם" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "קוד הזמנה לא תקין" }, { status: 400 });
  }

  const group = await prisma.group.findUnique({
    where: { inviteCode: parsed.data.code.toUpperCase() },
  });
  if (!group) {
    return NextResponse.json({ error: "קוד ההזמנה לא נמצא" }, { status: 404 });
  }

  await prisma.groupMember.upsert({
    where: { userId_groupId: { userId: user.id, groupId: group.id } },
    create: { userId: user.id, groupId: group.id },
    update: {},
  });

  return NextResponse.json({ group: { id: group.id, name: group.name } });
}
