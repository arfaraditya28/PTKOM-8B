import { api, body } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { upsertCategorySchema } from "@/lib/validators";
export const GET = api(async (req: Request) => { await requireUser(req, true); return Response.json({ data: await prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { reports: true } } } }) }); });
export const POST = api(async (req: Request) => { await requireUser(req, true); return Response.json({ data: await prisma.category.create({ data: await body(req, upsertCategorySchema) }) }, { status: 201 }); });
