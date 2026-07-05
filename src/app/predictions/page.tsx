"use client";

import { useEffect, useMemo, useState } from "react";
import { PredictionCard } from "@/components/PredictionCard";
import { stageLabel } from "@/lib/scores/stageHe";
import type { MatchDTO } from "@/types/match";
import type { PredictionDTO } from "@/types/prediction";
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

export default function PredictionsPage() {
  const [matches, setMatches] = useState<MatchDTO[] | null>(null);
  const [predictions, setPredictions] = useState<Record<string, PredictionDTO>>({});

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [matchesRes, predictionsRes] = await Promise.all([
        fetch("/api/matches", { cache: "no-store" }),
        fetch("/api/predictions", { cache: "no-store" }),
      ]);
      const matchesData = await matchesRes.json();
      const predictionsData = await predictionsRes.json();
      if (cancelled) return;

      setMatches(matchesData.matches);
      const map: Record<string, PredictionDTO> = {};
      for (const p of predictionsData.predictions as PredictionDTO[]) map[p.matchId] = p;
      setPredictions(map);
    }

    load();
    const interval = setInterval(load, 30_000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const totalPoints = useMemo(
    () => Object.values(predictions).reduce((sum, p) => sum + (p.points ?? 0), 0),
    [predictions],
  );
  const pendingCount = useMemo(
    () => Object.values(predictions).filter((p) => p.points == null).length,
    [predictions],
  );

  const grouped = STAGE_ORDER.map((stage) => ({
    stage,
    matches: (matches ?? []).filter((m) => m.stage === stage),
  })).filter((g) => g.matches.length > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-l from-amber-500/10 to-transparent p-5">
        <h1 className="text-2xl font-extrabold text-slate-50">🔮 משחק הניחושים</h1>
        <p className="mt-1 text-sm text-slate-400">
          נחשו את התוצאה המדויקת של כל משחק לפני שהוא מתחיל — 3 נק&apos; על ניחוש מדויק, נקודה על
          כיוון נכון (מי מנצח / תיקו)
        </p>
        <div className="mt-3 flex gap-4 text-sm">
          <span className="font-bold text-amber-300">סה&quot;כ נקודות: {totalPoints}</span>
          {pendingCount > 0 && <span className="text-slate-400">{pendingCount} ניחושים ממתינים לתוצאה</span>}
        </div>
      </div>

      {matches === null && (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-slate-900/70" />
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
              <PredictionCard
                key={match.id}
                match={match}
                prediction={predictions[match.id]}
                onSaved={(p) => setPredictions((prev) => ({ ...prev, [p.matchId]: p }))}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
