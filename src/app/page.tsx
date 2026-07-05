"use client";

import { useEffect, useState } from "react";
import { MatchCard } from "@/components/MatchCard";
import { stageLabel } from "@/lib/scores/stageHe";
import type { MatchDTO } from "@/types/match";
import type { Stage } from "@/lib/scores/types";

const STAGE_ORDER: Stage[] = [
  "FINAL",
  "THIRD_PLACE",
  "SEMI_FINAL",
  "QUARTER_FINAL",
  "ROUND_OF_16",
  "ROUND_OF_32",
  "GROUP",
];

const POLL_MS = 20_000;

export default function LiveScoresPage() {
  const [matches, setMatches] = useState<MatchDTO[] | null>(null);
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/matches", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled) {
          setMatches(data.matches);
          setIsDemo(data.isDemo);
        }
      } catch {
        // Keep showing the last known state; the next poll will retry.
      }
    }

    load();
    const interval = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const liveCount = matches?.filter((m) => m.status === "LIVE").length ?? 0;

  const grouped = STAGE_ORDER.map((stage) => ({
    stage,
    matches: (matches ?? []).filter((m) => m.stage === stage),
  })).filter((g) => g.matches.length > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-l from-amber-500/10 to-transparent p-5">
        <h1 className="text-2xl font-extrabold text-slate-50">⚽ מונדיאל 2026 · תוצאות לייב</h1>
        <p className="mt-1 text-sm text-slate-400">
          ארה&quot;ב · קנדה · מקסיקו — כל המשחקים, עדכון אוטומטי כל 20 שניות
        </p>
        {isDemo && (
          <p className="mt-2 inline-block rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
            🧪 נתוני הדגמה — לחיבור מקור אמיתי הגדירו <code dir="ltr">SCORES_PROVIDER</code>
          </p>
        )}
        {liveCount > 0 && (
          <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-red-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
            {liveCount} משחקים חיים עכשיו
          </p>
        )}
      </div>

      {matches === null && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-900/70" />
          ))}
        </div>
      )}

      {grouped.map((group) => (
        <section key={group.stage} className="flex flex-col gap-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-amber-400">
            {stageLabel(group.stage)}
          </h2>
          <div className="flex flex-col gap-3">
            {group.matches.map((match) => (
              <MatchCard key={match.id} match={match} predictionHref={`/predictions#${match.id}`} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
