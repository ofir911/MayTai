"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { GroupSummary } from "@/types/group";

export default function GroupsPage() {
  const router = useRouter();
  const [groups, setGroups] = useState<GroupSummary[] | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/groups")
      .then((r) => r.json())
      .then((data) => setGroups(data.groups));
  }, []);

  async function createGroup(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      router.push(`/groups/${data.group.id}`);
    } finally {
      setBusy(false);
    }
  }

  async function joinGroup(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/groups/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      router.push(`/groups/${data.group.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-l from-amber-500/10 to-transparent p-5">
        <h1 className="text-2xl font-extrabold text-slate-50">👥 קבוצות</h1>
        <p className="mt-1 text-sm text-slate-400">
          הקימו קבוצה, הזמינו חברים בקישור או ברקוד, והשוו ניקוד ניחושים
        </p>
        <Link href="/leaderboard" className="mt-2 inline-block text-sm font-semibold text-amber-300 hover:underline">
          לוח התוצאות הגלובלי ←
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <form onSubmit={createGroup} className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <h2 className="text-sm font-bold text-slate-200">➕ הקמת קבוצה חדשה</h2>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="למשל: חבר'ה מהעבודה"
            maxLength={40}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 outline-none focus:border-amber-400"
          />
          <button
            disabled={busy || name.trim().length < 2}
            className="rounded-lg bg-amber-500 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
          >
            צרו קבוצה
          </button>
        </form>

        <form onSubmit={joinGroup} className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <h2 className="text-sm font-bold text-slate-200">🔑 הצטרפות עם קוד</h2>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="קוד הזמנה"
            maxLength={12}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 uppercase tracking-widest text-slate-100 outline-none focus:border-amber-400"
          />
          <button
            disabled={busy || code.trim().length < 4}
            className="rounded-lg border border-slate-700 py-2 text-sm font-bold text-slate-200 transition hover:border-amber-400 hover:text-amber-300 disabled:opacity-50"
          >
            הצטרפו
          </button>
        </form>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-amber-400">הקבוצות שלי</h2>
        {groups === null && <div className="h-16 animate-pulse rounded-xl bg-slate-900/70" />}
        {groups?.length === 0 && (
          <p className="text-sm text-slate-400">עדיין לא הצטרפתם לאף קבוצה. הקימו אחת או הצטרפו עם קוד.</p>
        )}
        {groups?.map((g) => (
          <Link
            key={g.id}
            href={`/groups/${g.id}`}
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-amber-400/50"
          >
            <div>
              <p className="font-semibold text-slate-100">
                {g.name} {g.isOwner && <span className="text-xs text-amber-400">(מנהל)</span>}
              </p>
              <p className="text-xs text-slate-500">{g.memberCount} חברים · קוד {g.inviteCode}</p>
            </div>
            <span className="text-amber-300">←</span>
          </Link>
        ))}
      </section>
    </div>
  );
}
