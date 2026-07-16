import { notFound } from "next/navigation";
import { getMonitoringConfig, getMonitoringDashboardStats, getLatestSnapshot, getActiveAlerts, getSnapshotHistory } from "@/lib/devops/monitoring";
import type { PodStatus, DeploymentStatus, K8sEvent } from "@/lib/devops/k8s-client";
import { MonitoringDetailClient } from "../components/MonitoringDetailClient";

export default async function MonitoringDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const config = await getMonitoringConfig(projectId);
  if (!config || !config.monitoringEnabled) notFound();

  const [stats, snapshot, alerts, history] = await Promise.all([
    getMonitoringDashboardStats(projectId),
    getLatestSnapshot(projectId),
    getActiveAlerts(projectId),
    getSnapshotHistory(projectId, 20),
  ]);

  const pods: PodStatus[] = snapshot?.podStatuses ? JSON.parse(snapshot.podStatuses) : [];
  const deployments: DeploymentStatus[] = snapshot?.deploymentStatus ? JSON.parse(snapshot.deploymentStatus) : [];
  const events: K8sEvent[] = snapshot?.events ? JSON.parse(snapshot.events) : [];

  return (
    <MonitoringDetailClient
      projectId={projectId}
      projectName={config.name}
      namespace={config.monitorNamespace}
      stats={stats}
      pods={pods}
      deployments={deployments}
      events={events}
      alerts={alerts}
      healthHistory={history}
    />
  );
}
