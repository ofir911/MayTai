"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useUser } from "@/lib/user-context";

export function NicknameGate({ children }: { children: ReactNode }) {
  const { user, setUser } = useUser();
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) return <>{children}</>;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/identity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "משהו השתבש, נסו שוב");
        return;
      }
      setUser(data.user);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-sm">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-amber-500/20 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-1 text-2xl">⚽🏆</div>
        <h2 className="text-xl font-bold text-amber-400">ברוכים הבאים ל-Tay May Live</h2>
        <p className="mt-1 text-sm text-slate-400">
          בחרו כינוי כדי לנחש תוצאות, לעקוב אחרי הלייב ולהזמין חברים
        </p>
        <input
          autoFocus
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="הכינוי שלך"
          maxLength={24}
          className="mt-4 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-slate-100 placeholder-slate-500 outline-none focus:border-amber-400"
        />
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={loading || nickname.trim().length < 2}
          className="mt-4 w-full rounded-lg bg-amber-500 py-2 font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "רגע..." : "בואו נתחיל"}
        </button>
      </form>
    </div>
  );
}
