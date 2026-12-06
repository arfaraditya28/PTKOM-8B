import { api, ApiError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

/** GET /api/reports/:id — detail laporan (butuh login petugas/admin). */
export const GET = api(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  await requireUser(req);
  const { id } = await ctx.params;
  const report = await prisma.report.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true } },
      attachments: { select: { id: true, fileName: true, fileType: true, size: true, createdAt: true } },
      comments: { orderBy: { createdAt: "asc" }, include: { user: { select: { id: true, name: true, role: true } } } },
      statusHistories: { orderBy: { createdAt: "asc" }, include: { user: { select: { id: true, name: true } } } },
    },
  });
  if (!report) throw new ApiError(404, "Laporan tidak ditemukan.");
  return Response.json({ data: report });
});
