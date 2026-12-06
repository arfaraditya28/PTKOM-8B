import { api } from "@/lib/http";
import { prisma } from "@/lib/prisma";
export const GET = api(async () => Response.json({ data: await prisma.service.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }) }));
