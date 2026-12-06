import { api } from "@/lib/http";
import { requireUser } from "@/lib/auth";
import { reportStatistics } from "@/lib/statistics";

export const GET = api(async (req: Request) => {
  await requireUser(req, true);
  return Response.json({ data: await reportStatistics() });
});
