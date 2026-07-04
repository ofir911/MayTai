export function formatKickoff(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const isSameDay = date.toDateString() === now.toDateString();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const isTomorrow = date.toDateString() === tomorrow.toDateString();

  const time = date.toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });

  if (isSameDay) return `היום ${time}`;
  if (isTomorrow) return `מחר ${time}`;
  return `${date.toLocaleDateString("he-IL", { day: "2-digit", month: "2-digit" })} ${time}`;
}
