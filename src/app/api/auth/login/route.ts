import { api, body } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { signToken, verifyLogin } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { sessionCookie } from "@/lib/session";

/** POST /api/auth/login — login petugas & admin. */
export const POST = api(async function (req: Request) {
  const data = await body(req, loginSchema);

  const user = await prisma.user.findUnique({
    where: { username: data.username },
  });
  // Samakan pesan error agar tidak membocorkan username mana yang terdaftar.
  if (!user || !(await verifyLogin(user, data.password))) {
    return Response.json(
      { error: "Username atau password salah." },
      { status: 401 }
    );
  }

  const token = signToken({
    id: user.id,
    username: user.username,
    role: user.role,
    tokenVersion: user.tokenVersion,
  });

  return Response.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
    },
  }, { headers: { "Set-Cookie": sessionCookie(req, token) } });
});
