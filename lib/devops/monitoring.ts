/**
 * Monitoring CRUD and snapshot logic — uses Prisma for persistence
 * and k8s-client.ts for Kubernetes API calls.
 */
import { prisma } from "../prisma";
import { encrypt, decrypt } from "../encryption";
import {
  listPods,
  listDeployments,
  listEvents,
  getPodMetrics,
  computeHealthScore,
  type PodStatus,
  type DeploymentStatus,
  type K8sEvent,
  type PodResourceUsage,
} from "./k8s-client";

// ─── Types ────────────────────────────────────────────────────

export type MonitoringConfig = {
  monitoringEnabled: boolean;
  clusterApiUrl: string;
  clusterAuthToken: string;
  monitorNamespace: string;
  monitorDeployments: string[]; // deployment names array
  pollIntervalSec: number;
};

export type MonitoringProjectView = {
  id: string;
  name: string;
  appType: string;
  monitoringEnabled: boolean;
  clusterApiUrl: string | null;
  monitorNamespace: string | null;
  monitorDeployments: string[];
  pollIntervalSec: number;
};

export type SnapshotData = {
  pods: PodStatus[];
  deployments: DeploymentStatus[];
  events: K8sEvent[];
  metrics: PodResourceUsage[];
  healthScore: number;
};

export type AlertItem = {
  id: string;
  severity: string;
  alertType: string;
  title: string;
  message: string;
  podName: string | null;
  acknowledged: boolean;
  resolvedAt: Date | null;
  createdAt: Date;
};

// ─── Enable / Update monitoring on a project ──────────────────

export async function enableMonitoring(
  projectId: string,
  config: MonitoringConfig
) {
  return prisma.devOpsProject.update({
    where: { id: projectId },
    data: {
      monitoringEnabled: config.monitoringEnabled,
      clusterApiUrl: config.clusterApiUrl,
      clusterAuthToken: encrypt(config.clusterAuthToken),
      monitorNamespace: config.monitorNamespace,
      monitorDeployments: JSON.stringify(config.monitorDeployments),
      pollIntervalSec: config.pollIntervalSec,
    },
  });
}

export async function disableMonitoring(projectId: string) {
  return prisma.devOpsProject.update({
    where: { id: projectId },
    data: {
      monitoringEnabled: false,
    },
  });
}

// ─── Get projects with monitoring enabled ─────────────────────

export async function listMonitoredProjects(): Promise<MonitoringProjectView[]> {
  const projects = await prisma.devOpsProject.findMany({
    where: { monitoringEnabled: true },
    select: {
      id: true,
      name: true,
      appType: true,
      monitoringEnabled: true,
      clusterApiUrl: true,
      monitorNamespace: true,
      monitorDeployments: true,
      pollIntervalSec: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  return projects.map((p) => ({
    ...p,
    monitorDeployments: p.monitorDeployments ? JSON.parse(p.monitorDeployments) : [],
  }));
}

export async function getMonitoringConfig(
  projectId: string
): Promise<(MonitoringConfig & { id: string; name: string }) | null> {
  const project = await prisma.devOpsProject.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      name: true,
      monitoringEnabled: true,
      clusterApiUrl: true,
      clusterAuthToken: true,
      monitorNamespace: true,
      monitorDeployments: true,
      pollIntervalSec: true,
    },
  });

  if (!project) return null;

  return {
    id: project.id,
    name: project.name,
    monitoringEnabled: project.monitoringEnabled,
    clusterApiUrl: project.clusterApiUrl || "",
    clusterAuthToken: project.clusterAuthToken ? decrypt(project.clusterAuthToken) : "",
    monitorNamespace: project.monitorNamespace || "default",
    monitorDeployments: project.monitorDeployments ? JSON.parse(project.monitorDeployments) : [],
    pollIntervalSec: project.pollIntervalSec,
  };
}

// ─── Snapshot capture — called by poll endpoint ───────────────

export async function captureSnapshot(projectId: string): Promise<SnapshotData> {
  const config = await getMonitoringConfig(projectId);
  if (!config || !config.monitoringEnabled) {
    throw new Error("Monitoring not enabled for this project");
  }

  const [pods, deployments, events, metrics] = await Promise.all([
    listPods(config.clusterApiUrl, config.clusterAuthToken, config.monitorNamespace),
    listDeployments(
      config.clusterApiUrl,
      config.clusterAuthToken,
      config.monitorNamespace,
      config.monitorDeployments.length > 0 ? config.monitorDeployments : undefined
    ),
    listEvents(config.clusterApiUrl, config.clusterAuthToken, config.monitorNamespace),
    getPodMetrics(config.clusterApiUrl, config.clusterAuthToken, config.monitorNamespace),
  ]);

  const healthScore = computeHealthScore(pods, deployments, events);

  // Persist snapshot
  await prisma.clusterSnapshot.create({
    data: {
      projectId,
      podStatuses: JSON.stringify(pods),
      resourceUsage: JSON.stringify(metrics),
      events: JSON.stringify(events),
      deploymentStatus: JSON.stringify(deployments),
      healthScore,
    },
  });

  // Generate alerts from snapshot
  await generateAlerts(projectId, pods, deployments, events);

  return { pods, deployments, events, metrics, healthScore };
}

// ─── Alert generation ─────────────────────────────────────────

async function generateAlerts(
  projectId: string,
  pods: PodStatus[],
  deployments: DeploymentStatus[],
  events: K8sEvent[]
) {
  const alerts: Array<{
    severity: string;
    alertType: string;
    title: string;
    message: string;
    podName: string | null;
  }> = [];

  // Pod crash alerts
  for (const pod of pods) {
    if (pod.status === "CrashLoopBackOff") {
      alerts.push({
        severity: "critical",
        alertType: "pod_crash",
        title: `Pod ${pod.name} is CrashLoopBackOff`,
        message: `Pod ${pod.name} has restarted ${pod.restarts} times and is in CrashLoopBackOff state.`,
        podName: pod.name,
      });
    }
    if (pod.status === "ImagePullBackOff") {
      alerts.push({
        severity: "warning",
        alertType: "image_pull_error",
        title: `Pod ${pod.name} — ImagePullBackOff`,
        message: `Pod ${pod.name} cannot pull its container image. Check image name and registry credentials.`,
        podName: pod.name,
      });
    }
  }

  // Deployment degraded alerts
  for (const dep of deployments) {
    if (dep.unavailable > 0) {
      alerts.push({
        severity: dep.unavailable >= dep.replicas ? "critical" : "warning",
        alertType: "deploy_degraded",
        title: `Deployment ${dep.name} degraded`,
        message: `Deployment ${dep.name}: ${dep.unavailable} of ${dep.replicas} replicas unavailable.`,
        podName: null,
      });
    }
  }

  // OOMKilled from events
  for (const ev of events) {
    if (ev.reason === "OOMKilling" || ev.message.includes("OOMKilled")) {
      alerts.push({
        severity: "critical",
        alertType: "oom_killed",
        title: `OOM Kill detected: ${ev.involvedObject}`,
        message: ev.message,
        podName: ev.involvedObject.includes("/") ? ev.involvedObject.split("/")[1] : null,
      });
    }
  }

  // Batch insert only new alerts (avoid duplicates in last 5 minutes)
  const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
  for (const alert of alerts) {
    const existing = await prisma.monitoringAlert.findFirst({
      where: {
        projectId,
        alertType: alert.alertType,
        podName: alert.podName,
        createdAt: { gte: fiveMinAgo },
        resolvedAt: null,
      },
    });
    if (!existing) {
      await prisma.monitoringAlert.create({
        data: {
          projectId,
          ...alert,
        },
      });
    }
  }
}

// ─── Snapshot and alert queries ───────────────────────────────

export async function getLatestSnapshot(projectId: string) {
  return prisma.clusterSnapshot.findFirst({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getSnapshotHistory(projectId: string, limit = 30) {
  return prisma.clusterSnapshot.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      healthScore: true,
      createdAt: true,
    },
  });
}

export async function getActiveAlerts(projectId: string): Promise<AlertItem[]> {
  return prisma.monitoringAlert.findMany({
    where: {
      projectId,
      resolvedAt: null,
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function getRecentAlerts(projectId: string, limit = 20): Promise<AlertItem[]> {
  return prisma.monitoringAlert.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function acknowledgeAlert(alertId: string) {
  return prisma.monitoringAlert.update({
    where: { id: alertId },
    data: { acknowledged: true },
  });
}

export async function resolveAlert(alertId: string) {
  return prisma.monitoringAlert.update({
    where: { id: alertId },
    data: { resolvedAt: new Date() },
  });
}

// ─── Dashboard aggregation ────────────────────────────────────

export async function getMonitoringDashboardStats(projectId: string) {
  const [snapshot, activeAlertCount, criticalCount] = await Promise.all([
    getLatestSnapshot(projectId),
    prisma.monitoringAlert.count({ where: { projectId, resolvedAt: null } }),
    prisma.monitoringAlert.count({
      where: { projectId, resolvedAt: null, severity: "critical" },
    }),
  ]);

  const pods: PodStatus[] = snapshot?.podStatuses ? JSON.parse(snapshot.podStatuses) : [];
  const deployments: DeploymentStatus[] = snapshot?.deploymentStatus
    ? JSON.parse(snapshot.deploymentStatus)
    : [];

  return {
    healthScore: snapshot?.healthScore ?? null,
    totalPods: pods.length,
    runningPods: pods.filter((p) => p.status === "Running").length,
    totalDeployments: deployments.length,
    activeAlerts: activeAlertCount,
    criticalAlerts: criticalCount,
    lastChecked: snapshot?.createdAt ?? null,
  };
}
