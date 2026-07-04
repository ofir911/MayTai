"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { InviteQr } from "@/components/InviteQr";
import { LeaderboardTable } from "@/components/LeaderboardTable";
import type { GroupSummary, LeaderboardEntryDTO } from "@/types/group";

export default function GroupDetailPage() {
  const params = useParams<{ id: string }>();
  const [group, setGroup] = useState<Pick<GroupSummary, "id" | "name" | "inviteCode"> | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntryDTO[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [origin] = useState(() => (typeof window !== "undefined" ? window.location.origin : ""));

  useEffect(() => {
    fetch(`/api/groups/${params.id}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) {
          setError(data.error);
          return;
        }
        setGroup(data.group);
        setLeaderboard(data.leaderboard);
      });
  }, [params.id]);

  if (error) return <p className="text-sm text-red-400">{error}</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-l from-amber-500/10 to-transparent p-5">
        <h1 className="text-2xl font-extrabold text-slate-50">👥 {group?.name ?? "טוען..."}</h1>
        <p className="mt-1 text-sm text-slate-400">הזמינו חברים ותראו מי הכי טוב בניחושים</p>
      </div>

      {group && origin && <InviteQr url={`${origin}/join/${group.inviteCode}`} />}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-amber-400">לוח התוצאות בקבוצה</h2>
        {leaderboard === null ? (
          <div className="h-16 animate-pulse rounded-xl bg-slate-900/70" />
        ) : (
          <LeaderboardTable entries={leaderboard} />
        )}
      </section>
    </div>
  );
}
