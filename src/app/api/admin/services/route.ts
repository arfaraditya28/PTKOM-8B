import { api, body } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serviceSchema } from "@/lib/validators";
export const GET = api(async (req: Request) => { await requireUser(req, true); return Response.json({ data: await prisma.service.findMany({ orderBy: { name: "asc" } }) }); });
export const POST = api(async (req: Request) => { await requireUser(req, true); return Response.json({ data: await prisma.service.create({ data: await body(req, serviceSchema) }) }, { status: 201 }); });
