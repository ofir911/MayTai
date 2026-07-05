"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export interface UserInfo {
  id: string;
  nickname: string;
}

interface UserContextValue {
  user: UserInfo | null;
  setUser: (user: UserInfo) => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({
  initialUser,
  children,
}: {
  initialUser: UserInfo | null;
  children: ReactNode;
}) {
  const [user, setUser] = useState<UserInfo | null>(initialUser);
  return <UserContext.Provider value={{ user, setUser }}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx;
}
