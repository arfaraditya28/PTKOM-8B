import { api, body } from "@/lib/http";
import { requireUser, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createUserSchema } from "@/lib/validators";
import { userSelect } from "@/lib/users";
export const GET = api(async (req: Request) => { await requireUser(req, true); return Response.json({ data: await prisma.user.findMany({ select: userSelect, orderBy: { createdAt: "asc" } }) }); });
export const POST = api(async (req: Request) => {
  await requireUser(req, true); const data = await body(req, createUserSchema);
  const user = await prisma.user.create({ data: { ...data, password: await hashPassword(data.password) }, select: userSelect });
  return Response.json({ data: user }, { status: 201 });
});
