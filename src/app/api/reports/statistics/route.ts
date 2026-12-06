import { api } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { reportStatistics } from "@/lib/statistics";

export const GET = api(async (req: Request) => {
  const user = await requireUser(req);
  const data = await reportStatistics();
  return Response.json({ data: { ...data, totalUsers: user.role === "ADMIN" ? data.totalUsers : undefined } });
});
