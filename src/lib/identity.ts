import { cookies } from "next/headers";
import { prisma } from "@/lib/db";

export const DEVICE_COOKIE = "taylive_device";

export async function getCurrentUser() {
  const store = await cookies();
  const deviceId = store.get(DEVICE_COOKIE)?.value;
  if (!deviceId) return null;
  return prisma.user.findUnique({ where: { deviceId } });
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("No user session - call POST /api/identity first");
  return user;
}
