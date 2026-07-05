"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@/lib/user-context";

const NAV = [
  { href: "/", label: "לייב" },
  { href: "/predictions", label: "ניחושים" },
  { href: "/groups", label: "קבוצות" },
];

export function Header() {
  const pathname = usePathname();
  const { user } = useUser();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🏆</span>
          <span className="text-lg font-extrabold tracking-tight text-amber-400">
            Tay May <span className="text-slate-100">Live</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 rounded-full bg-slate-900 p-1 text-sm">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3 py-1.5 font-medium transition ${
                  active
                    ? "bg-amber-500 text-slate-950"
                    : "text-slate-300 hover:text-amber-300"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden text-sm text-slate-400 sm:block">
          {user ? (
            <span>
              שלום, <span className="font-semibold text-amber-300">{user.nickname}</span>
            </span>
          ) : null}
        </div>
      </div>
    </header>
  );
}
