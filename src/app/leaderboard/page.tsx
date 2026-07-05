"use client";

import { useEffect, useState } from "react";
import { LeaderboardTable } from "@/components/LeaderboardTable";
import type { LeaderboardEntryDTO } from "@/types/group";

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntryDTO[] | null>(null);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((data) => setLeaderboard(data.leaderboard));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-l from-amber-500/10 to-transparent p-5">
        <h1 className="text-2xl font-extrabold text-slate-50">🏆 לוח התוצאות הגלובלי</h1>
        <p className="mt-1 text-sm text-slate-400">כל המנחשים ב-Tay May Live, מדורגים לפי נקודות</p>
      </div>

      {leaderboard === null ? (
        <div className="h-32 animate-pulse rounded-xl bg-slate-900/70" />
      ) : (
        <LeaderboardTable entries={leaderboard} />
      )}
    </div>
  );
}
