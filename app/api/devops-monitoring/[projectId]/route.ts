import { NextRequest, NextResponse } from "next/server";
import {
  enableMonitoring,
  disableMonitoring,
  getMonitoringConfig,
  getMonitoringDashboardStats,
} from "@/lib/devops/monitoring";

// GET — monitoring config + dashboard stats for a project
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const [config, stats] = await Promise.all([
    getMonitoringConfig(projectId),
    getMonitoringDashboardStats(projectId),
  ]);

  if (!config) {
    return NextResponse.json({ message: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({
    config: {
      ...config,
      clusterAuthToken: config.clusterAuthToken ? "••••••••" : "",
    },
    stats,
  });
}

// POST — enable or update monitoring for a project
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params;
  const body = await request.json();

  const {
    monitoringEnabled,
    clusterApiUrl,
    clusterAuthToken,
    monitorNamespace,
    monitorDeployments,
    pollIntervalSec,
  } = body;

  if (!monitoringEnabled) {
    await disableMonitoring(projectId);
    return NextResponse.json({ message: "Monitoring disabled" });
  }

  if (!clusterApiUrl || !clusterAuthToken || !monitorNamespace) {
    return NextResponse.json(
      { message: "clusterApiUrl, clusterAuthToken, and monitorNamespace are required" },
      { status: 400 }
    );
  }

  await enableMonitoring(projectId, {
    monitoringEnabled: true,
    clusterApiUrl,
    clusterAuthToken,
    monitorNamespace,
    monitorDeployments: monitorDeployments || [],
    pollIntervalSec: pollIntervalSec || 60,
  });

  return NextResponse.json({ message: "Monitoring enabled" }, { status: 200 });
}
