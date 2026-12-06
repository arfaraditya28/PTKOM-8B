import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthUser } from "./auth";
import { SESSION_COOKIE } from "./session";

export type PageUser = { id: string; name?: string; username: string; role: "ADMIN" | "PETUGAS" };

/** Pengguna dari cookie sesi; di-cache per request agar layout & page tidak query dua kali. */
const currentUser = cache(async (): Promise<PageUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const user = await getAuthUser(new Request("http://localhost/admin", { headers: { authorization: `Bearer ${token}` } }));
    return user && { id: user.id, name: user.name, username: user.username, role: user.role };
  } catch (error) {
    // Env/database bermasalah: arahkan ke login, jangan tampilkan halaman crash.
    console.error("Admin session check failed", error instanceof Error ? error.name : "UnknownError");
    return null;
  }
});

/** Wajib login (dan opsional wajib ADMIN) untuk halaman server. */
export async function requirePageUser(adminOnly = false): Promise<PageUser> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (adminOnly && user.role !== "ADMIN") redirect("/admin");
  return user;
}
