import { NextRequest, NextResponse } from "next/server";
import {
  captureSnapshot,
  getLatestSnapshot,
  getSnapshotHistory,
} from "@/lib/devops/monitoring";

// GET — latest snapshot + history
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const url = new URL(request.url);
  const historyOnly = url.searchParams.get("history") === "true";

  if (historyOnly) {
    const history = await getSnapshotHistory(projectId, 30);
    return NextResponse.json({ history });
  }

  const snapshot = await getLatestSnapshot(projectId);
  if (!snapshot) {
    return NextResponse.json({ snapshot: null });
  }

  return NextResponse.json({
    snapshot: {
      ...snapshot,
      podStatuses: snapshot.podStatuses ? JSON.parse(snapshot.podStatuses) : [],
      resourceUsage: snapshot.resourceUsage ? JSON.parse(snapshot.resourceUsage) : [],
      events: snapshot.events ? JSON.parse(snapshot.events) : [],
      deploymentStatus: snapshot.deploymentStatus ? JSON.parse(snapshot.deploymentStatus) : [],
    },
  });
}

// POST — trigger a new snapshot capture (manual refresh)
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;

  try {
    const data = await captureSnapshot(projectId);
    return NextResponse.json({ success: true, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Snapshot capture failed";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
