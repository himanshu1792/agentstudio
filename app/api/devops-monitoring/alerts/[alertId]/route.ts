import { NextRequest, NextResponse } from "next/server";
import { acknowledgeAlert, resolveAlert } from "@/lib/devops/monitoring";

// PATCH — acknowledge or resolve an alert
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ alertId: string }> }
) {
  const { alertId } = await params;
  const body = await request.json();

  if (body.action === "acknowledge") {
    await acknowledgeAlert(alertId);
    return NextResponse.json({ message: "Alert acknowledged" });
  }

  if (body.action === "resolve") {
    await resolveAlert(alertId);
    return NextResponse.json({ message: "Alert resolved" });
  }

  return NextResponse.json({ message: "Invalid action" }, { status: 400 });
}
