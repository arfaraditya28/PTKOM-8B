import { api, body } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { patchServiceSchema } from "@/lib/validators";
export const PATCH = api(async (req: Request, ctx: { params: Promise<{ id: string }> }) => { await requireUser(req, true); const { id } = await ctx.params; return Response.json({ data: await prisma.service.update({ where: { id }, data: await body(req, patchServiceSchema) }) }); });
export const DELETE = api(async (req: Request, ctx: { params: Promise<{ id: string }> }) => { await requireUser(req, true); const { id } = await ctx.params; await prisma.service.delete({ where: { id } }); return Response.json({ message: "Layanan dihapus." }); });
