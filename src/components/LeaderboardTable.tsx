import { useUser } from "@/lib/user-context";
import type { LeaderboardEntry } from "@/lib/leaderboard";

const MEDALS = ["🥇", "🥈", "🥉"];

export function LeaderboardTable({ entries }: { entries: LeaderboardEntry[] }) {
  const { user } = useUser();

  if (entries.length === 0) {
    return <p className="text-sm text-slate-400">אין עדיין ניחושים עם ניקוד. חזרו אחרי המשחק הראשון!</p>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800">
      <table className="w-full text-sm">
        <tbody>
          {entries.map((entry, i) => (
            <tr
              key={entry.userId}
              className={`border-b border-slate-800 last:border-0 ${
                entry.userId === user?.id ? "bg-amber-500/10" : "bg-slate-900/60"
              }`}
            >
              <td className="w-10 py-2.5 text-center font-bold text-slate-400">
                {MEDALS[i] ?? i + 1}
              </td>
              <td className="py-2.5 font-semibold text-slate-100">
                {entry.nickname}
                {entry.userId === user?.id && <span className="mr-1 text-xs text-amber-400"> (אתם)</span>}
              </td>
              <td className="py-2.5 pl-3 text-xs text-slate-500">
                {entry.predictionsScored} ניחושים
              </td>
              <td className="w-16 py-2.5 text-center text-lg font-extrabold text-amber-300">
                {entry.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
