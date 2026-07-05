import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getCurrentUser } from "@/lib/identity";
import { UserProvider } from "@/lib/user-context";
import { NicknameGate } from "@/components/NicknameGate";
import { Header } from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tay May Live – מונדיאל 2026 בלייב",
  description:
    "תוצאות לייב מהמונדיאל 2026, משחק ניחושים עם חברים, וקבוצות עם הזמנה בקישור וברקוד.",
};

export const viewport: Viewport = {
  themeColor: "#0b1120",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html
      lang="he"
      dir="rtl"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-slate-950 text-slate-100">
        <UserProvider initialUser={user ? { id: user.id, nickname: user.nickname } : null}>
          <Header />
          <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
          <footer className="border-t border-slate-800/80 px-4 py-4 text-center text-xs text-slate-500">
            Tay May Live · אפליקציית אוהדים לא רשמית למונדיאל 2026. קישורי הצפייה בלייב מובילים לאתר
            חיצוני ואינם באחריות Tay May Live.
          </footer>
          <NicknameGate>{null}</NicknameGate>
        </UserProvider>
      </body>
    </html>
  );
}
