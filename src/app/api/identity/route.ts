import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { DEVICE_COOKIE, getCurrentUser } from "@/lib/identity";

const bodySchema = z.object({
  nickname: z.string().trim().min(2, "כינוי קצר מדי").max(24, "כינוי ארוך מדי"),
});

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user: user ? { id: user.id, nickname: user.nickname } : null });
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "קלט לא תקין" }, { status: 400 });
  }

  const store = await cookies();
  const deviceId = store.get(DEVICE_COOKIE)?.value ?? randomUUID();

  const user = await prisma.user.upsert({
    where: { deviceId },
    create: { deviceId, nickname: parsed.data.nickname },
    update: { nickname: parsed.data.nickname },
  });

  const response = NextResponse.json({ user: { id: user.id, nickname: user.nickname } });
  response.cookies.set(DEVICE_COOKIE, deviceId, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  return response;
}
