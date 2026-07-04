"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUser } from "@/lib/user-context";

export default function JoinGroupPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const { user } = useUser();
  const [status, setStatus] = useState<"joining" | "done" | "error">("joining");
  const [groupName, setGroupName] = useState("");
  const [error, setError] = useState("");
  const attempted = useRef(false);

  useEffect(() => {
    if (!user || attempted.current) return;
    attempted.current = true;

    fetch("/api/groups/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: params.code }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "לא הצלחנו להצטרף");
          setStatus("error");
          return;
        }
        setGroupName(data.group.name);
        setStatus("done");
        setTimeout(() => router.push(`/groups/${data.group.id}`), 1200);
      })
      .catch(() => {
        setError("לא הצלחנו להצטרף, נסו שוב");
        setStatus("error");
      });
  }, [user, params.code, router]);

  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-amber-500/20 bg-slate-900/70 p-8 text-center">
      {!user && <p className="text-slate-300">בחרו כינוי כדי להצטרף לקבוצה...</p>}
      {user && status === "joining" && <p className="text-slate-300">מצטרפים לקבוצה...</p>}
      {status === "done" && (
        <p className="text-lg font-semibold text-amber-300">הצטרפתם ל-{groupName}! 🎉</p>
      )}
      {status === "error" && <p className="text-red-400">{error}</p>}
    </div>
  );
}
