import { NextRequest, NextResponse } from "next/server";
import { getActiveAlerts, getRecentAlerts } from "@/lib/devops/monitoring";

// GET — alerts for a project
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const url = new URL(request.url);
  const all = url.searchParams.get("all") === "true";

  const alerts = all
    ? await getRecentAlerts(projectId, 50)
    : await getActiveAlerts(projectId);

  return NextResponse.json({ alerts });
}
