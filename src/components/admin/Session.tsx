"use client";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect } from "react";
import type { PageUser } from "@/lib/page-auth";

export type SessionUser = PageUser;
const Context = createContext<SessionUser | undefined>(undefined);

/** Data sesi berasal dari server (layout admin); tidak perlu fetch ulang di browser. */
export function SessionProvider({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    const expired = () => { router.replace("/login"); router.refresh(); };
    window.addEventListener("ptkom-session-expired", expired);
    return () => window.removeEventListener("ptkom-session-expired", expired);
  }, [router]);
  return <Context.Provider value={user}>{children}</Context.Provider>;
}

export function useSession() {
  const user = useContext(Context);
  if (!user) throw new Error("Sesi belum tersedia.");
  return user;
}
