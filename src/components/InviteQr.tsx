"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

export function InviteQr({ url }: { url: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, url, {
      width: 200,
      margin: 1,
      color: { dark: "#0b1120", light: "#fbbf24" },
    }).catch(() => {});
  }, [url]);

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <canvas ref={canvasRef} className="rounded-lg" />
      <p className="break-all text-center text-xs text-slate-400" dir="ltr">
        {url}
      </p>
      <button
        onClick={copyLink}
        className="rounded-lg bg-amber-500 px-4 py-1.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
      >
        {copied ? "הועתק ✓" : "📋 העתקת קישור הזמנה"}
      </button>
    </div>
  );
}
