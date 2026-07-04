import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-10 text-center">
      <span className="text-4xl">🟥</span>
      <h1 className="text-xl font-bold text-slate-100">כרטיס אדום! הדף לא נמצא</h1>
      <Link href="/" className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400">
        חזרה ללייב
      </Link>
    </div>
  );
}
