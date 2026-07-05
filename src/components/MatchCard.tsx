import Link from "next/link";
import type { MatchDTO } from "@/types/match";
import { nameHe } from "@/lib/scores/teamsHe";
import { formatKickoff } from "@/lib/format";

function TeamRow({ flag, name, score, aligned }: { flag: string; name: string; score: number | null; aligned: "start" | "end" }) {
  return (
    <div className={`flex items-center gap-2 ${aligned === "end" ? "justify-end" : ""}`}>
      {aligned === "start" && <span className="text-2xl leading-none">{flag}</span>}
      <span className="font-semibold text-slate-100">{name}</span>
      {aligned === "end" && <span className="text-2xl leading-none">{flag}</span>}
      {score !== null && <span className="w-6 text-center text-lg font-bold text-amber-300">{score}</span>}
    </div>
  );
}

export function MatchCard({ match, predictionHref }: { match: MatchDTO; predictionHref?: string }) {
  const isLive = match.status === "LIVE";
  const isFinished = match.status === "FINISHED";

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm transition hover:border-slate-700">
      <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
        <span>{match.venue ?? ""}</span>
        {isLive ? (
          <span className="flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 font-semibold text-red-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
            LIVE {match.minute != null ? `${match.minute}'` : ""}
          </span>
        ) : isFinished ? (
          <span className="rounded-full bg-slate-800 px-2 py-0.5 font-medium text-slate-400">סיום</span>
        ) : (
          <span className="rounded-full bg-slate-800 px-2 py-0.5 font-medium text-amber-300/90">
            {formatKickoff(match.kickoffAt)}
          </span>
        )}
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <TeamRow flag={match.homeFlag} name={nameHe(match.homeTeam)} score={match.homeScore} aligned="start" />
        <span className="px-1 text-sm text-slate-500">{isLive || isFinished ? "-" : "נגד"}</span>
        <TeamRow flag={match.awayFlag} name={nameHe(match.awayTeam)} score={match.awayScore} aligned="end" />
      </div>

      {(isLive || predictionHref) && (
        <div className="mt-3 flex items-center gap-2">
          {isLive && match.watchUrl && (
            <a
              href={match.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
            >
              📺 צפה בלייב
            </a>
          )}
          {predictionHref && (
            <Link
              href={predictionHref}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-amber-400 hover:text-amber-300"
            >
              ⚽ נחשו תוצאה
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
