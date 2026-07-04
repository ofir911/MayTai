"use client";

import { useState } from "react";
import type { MatchDTO } from "@/types/match";
import type { PredictionDTO } from "@/types/prediction";
import { nameHe } from "@/lib/scores/teamsHe";
import { formatKickoff } from "@/lib/format";

const POINTS_LABEL: Record<number, string> = {
  3: "🎯 ניחוש מדויק · 3 נק'",
  1: "👍 כיוון נכון · 1 נק'",
  0: "❌ 0 נק'",
};

export function PredictionCard({
  match,
  prediction,
  onSaved,
}: {
  match: MatchDTO;
  prediction: PredictionDTO | undefined;
  onSaved: (p: PredictionDTO) => void;
}) {
  const locked = match.status !== "SCHEDULED";
  const [home, setHome] = useState(prediction?.homeScore ?? 0);
  const [away, setAway] = useState(prediction?.awayScore ?? 0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/predictions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId: match.id, homeScore: home, awayScore: away }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "שגיאה בשמירה");
        return;
      }
      onSaved(data.prediction);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div id={match.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
        <span>
          {nameHe(match.homeTeam)} נגד {nameHe(match.awayTeam)}
        </span>
        <span className={locked ? "text-slate-500" : "font-semibold text-amber-300/90"}>
          {locked ? "🔒 נעול" : formatKickoff(match.kickoffAt)}
        </span>
      </div>

      <div className="flex items-center justify-center gap-4">
        <div className="flex flex-col items-center gap-1">
          <span className="text-2xl">{match.homeFlag}</span>
          <span className="text-xs text-slate-300">{nameHe(match.homeTeam)}</span>
        </div>

        {locked ? (
          <div className="flex items-center gap-2 text-xl font-bold text-slate-200">
            <span>{prediction?.homeScore ?? "-"}</span>
            <span className="text-slate-500">:</span>
            <span>{prediction?.awayScore ?? "-"}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              max={20}
              value={home}
              onChange={(e) => setHome(Number(e.target.value))}
              className="h-10 w-14 rounded-lg border border-slate-700 bg-slate-800 text-center text-lg font-bold text-slate-100 outline-none focus:border-amber-400"
            />
            <span className="text-slate-500">:</span>
            <input
              type="number"
              min={0}
              max={20}
              value={away}
              onChange={(e) => setAway(Number(e.target.value))}
              className="h-10 w-14 rounded-lg border border-slate-700 bg-slate-800 text-center text-lg font-bold text-slate-100 outline-none focus:border-amber-400"
            />
          </div>
        )}

        <div className="flex flex-col items-center gap-1">
          <span className="text-2xl">{match.awayFlag}</span>
          <span className="text-xs text-slate-300">{nameHe(match.awayTeam)}</span>
        </div>
      </div>

      {!locked && (
        <div className="mt-3 flex items-center justify-center gap-2">
          <button
            onClick={save}
            disabled={saving}
            className="rounded-lg bg-amber-500 px-4 py-1.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
          >
            {saving ? "שומר..." : prediction ? "עדכנו ניחוש" : "שמרו ניחוש"}
          </button>
          {saved && <span className="text-xs font-semibold text-emerald-400">נשמר ✓</span>}
        </div>
      )}

      {error && <p className="mt-2 text-center text-xs text-red-400">{error}</p>}

      {match.status === "FINISHED" && prediction?.points != null && (
        <p className="mt-3 text-center text-sm font-semibold text-amber-300">
          {POINTS_LABEL[prediction.points]}
        </p>
      )}
    </div>
  );
}
