import { api, ApiError, body, serializable } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { addCommentSchema } from "@/lib/validators";

/** POST /api/reports/:id/comments — tanggapan petugas (butuh login). */
export const POST = api(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await requireUser(req);
  const { id } = await ctx.params;
  const data = await body(req, addCommentSchema);

  // Cek status dan simpan dalam satu transaksi agar tidak lolos saat laporan baru saja ditutup.
  const comment = await serializable(async tx => {
    const report = await tx.report.findUnique({ where: { id }, select: { status: true } });
    if (!report) throw new ApiError(404, "Laporan tidak ditemukan.");
    if (report.status === "SELESAI" || report.status === "DITOLAK") {
      throw new ApiError(409, "Laporan sudah ditutup dan tidak menerima tanggapan baru.");
    }
    return tx.comment.create({
      data: { reportId: id, userId: user.id, message: data.message },
      include: { user: { select: { id: true, name: true, role: true } } },
    });
  });
  return Response.json({ data: comment }, { status: 201 });
});
