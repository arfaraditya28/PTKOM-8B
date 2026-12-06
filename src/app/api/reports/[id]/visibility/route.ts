import { api, body } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { visibilitySchema } from "@/lib/validators";
export const PATCH = api(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireUser(req, true); const { id } = await ctx.params; const data = await body(req, visibilitySchema);
  const report = await prisma.report.update({ where: { id }, data, select: { id: true, isPublic: true, publicTitle: true, publicSummary: true } });
  return Response.json({ data: report });
});
