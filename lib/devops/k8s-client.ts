/**
 * Kubernetes API client — thin wrapper around @kubernetes/client-node
 * Connects using a service account token + API server URL.
 */
import * as k8s from "@kubernetes/client-node";

export type PodStatus = {
  name: string;
  status: string; // Running, Pending, CrashLoopBackOff, Succeeded, Failed, Unknown
  ready: string; // "1/1", "0/1"
  restarts: number;
  age: string;
  nodeName: string | null;
};

export type PodResourceUsage = {
  name: string;
  cpuUsage: string; // e.g., "50m"
  memUsage: string; // e.g., "128Mi"
};

export type DeploymentStatus = {
  name: string;
  replicas: number;
  ready: number;
  available: number;
  unavailable: number;
  image: string;
};

export type K8sEvent = {
  type: string; // Normal, Warning
  reason: string;
  message: string;
  involvedObject: string;
  firstTimestamp: string | null;
  lastTimestamp: string | null;
  count: number;
};

function createKubeConfig(apiUrl: string, token: string): k8s.KubeConfig {
  const kc = new k8s.KubeConfig();
  kc.loadFromOptions({
    clusters: [
      {
        name: "monitored-cluster",
        server: apiUrl,
        skipTLSVerify: true, // For self-signed certs; can be configurable
      },
    ],
    users: [
      {
        name: "agent-user",
        token,
      },
    ],
    contexts: [
      {
        name: "agent-context",
        cluster: "monitored-cluster",
        user: "agent-user",
      },
    ],
    currentContext: "agent-context",
  });
  return kc;
}

function ageString(date?: Date | null): string {
  if (!date) return "unknown";
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

// ─── Pod listing ──────────────────────────────────────────────

export async function listPods(
  apiUrl: string,
  token: string,
  namespace: string
): Promise<PodStatus[]> {
  const kc = createKubeConfig(apiUrl, token);
  const coreApi = kc.makeApiClient(k8s.CoreV1Api);
  const res = await coreApi.listNamespacedPod({ namespace });
  return (res.items || []).map((pod) => {
    const containerStatuses = pod.status?.containerStatuses || [];
    const readyCount = containerStatuses.filter((c) => c.ready).length;
    const totalCount = containerStatuses.length || (pod.spec?.containers?.length || 1);
    const restarts = containerStatuses.reduce((sum, c) => sum + (c.restartCount || 0), 0);

    // Derive human-readable status
    let status = pod.status?.phase || "Unknown";
    for (const cs of containerStatuses) {
      if (cs.state?.waiting?.reason) {
        status = cs.state.waiting.reason; // CrashLoopBackOff, ImagePullBackOff, etc.
        break;
      }
    }

    return {
      name: pod.metadata?.name || "unknown",
      status,
      ready: `${readyCount}/${totalCount}`,
      restarts,
      age: ageString(pod.metadata?.creationTimestamp),
      nodeName: pod.spec?.nodeName || null,
    };
  });
}

// ─── Deployment listing ───────────────────────────────────────

export async function listDeployments(
  apiUrl: string,
  token: string,
  namespace: string,
  deploymentNames?: string[]
): Promise<DeploymentStatus[]> {
  const kc = createKubeConfig(apiUrl, token);
  const appsApi = kc.makeApiClient(k8s.AppsV1Api);
  const res = await appsApi.listNamespacedDeployment({ namespace });
  let deployments = res.items || [];

  if (deploymentNames && deploymentNames.length > 0) {
    const nameSet = new Set(deploymentNames);
    deployments = deployments.filter((d) => nameSet.has(d.metadata?.name || ""));
  }

  return deployments.map((d) => ({
    name: d.metadata?.name || "unknown",
    replicas: d.status?.replicas || 0,
    ready: d.status?.readyReplicas || 0,
    available: d.status?.availableReplicas || 0,
    unavailable: d.status?.unavailableReplicas || 0,
    image: d.spec?.template?.spec?.containers?.[0]?.image || "unknown",
  }));
}

// ─── Events ───────────────────────────────────────────────────

export async function listEvents(
  apiUrl: string,
  token: string,
  namespace: string
): Promise<K8sEvent[]> {
  const kc = createKubeConfig(apiUrl, token);
  const coreApi = kc.makeApiClient(k8s.CoreV1Api);
  const res = await coreApi.listNamespacedEvent({ namespace });
  return (res.items || [])
    .sort((a, b) => {
      const ta = a.lastTimestamp ? new Date(a.lastTimestamp).getTime() : 0;
      const tb = b.lastTimestamp ? new Date(b.lastTimestamp).getTime() : 0;
      return tb - ta;
    })
    .slice(0, 50)
    .map((ev) => ({
      type: ev.type || "Normal",
      reason: ev.reason || "",
      message: ev.message || "",
      involvedObject: `${ev.involvedObject?.kind}/${ev.involvedObject?.name}`,
      firstTimestamp: ev.firstTimestamp ? new Date(ev.firstTimestamp).toISOString() : null,
      lastTimestamp: ev.lastTimestamp ? new Date(ev.lastTimestamp).toISOString() : null,
      count: ev.count || 1,
    }));
}

// ─── Pod metrics (requires metrics-server) ────────────────────

export async function getPodMetrics(
  apiUrl: string,
  token: string,
  namespace: string
): Promise<PodResourceUsage[]> {
  try {
    const kc = createKubeConfig(apiUrl, token);

    // Use CustomObjectsApi to query metrics.k8s.io for pod metrics
    const customApi = kc.makeApiClient(k8s.CustomObjectsApi);
    const metricsRes = await customApi.listNamespacedCustomObject({
      group: "metrics.k8s.io",
      version: "v1beta1",
      namespace,
      plural: "pods",
    });

    const body = metricsRes as { items?: Array<{ metadata?: { name?: string }; containers?: Array<{ usage?: { cpu?: string; memory?: string } }> }> };
    return (body.items || []).map((item) => {
      const container = item.containers?.[0];
      return {
        name: item.metadata?.name || "unknown",
        cpuUsage: container?.usage?.cpu || "0",
        memUsage: container?.usage?.memory || "0",
      };
    });
  } catch {
    // Metrics server may not be installed
    return [];
  }
}

// ─── Tail pod logs ────────────────────────────────────────────

export async function getPodLogs(
  apiUrl: string,
  token: string,
  namespace: string,
  podName: string,
  tailLines = 100
): Promise<string> {
  const kc = createKubeConfig(apiUrl, token);
  const coreApi = kc.makeApiClient(k8s.CoreV1Api);
  const res = await coreApi.readNamespacedPodLog({
    name: podName,
    namespace,
    tailLines,
  });
  return typeof res === "string" ? res : String(res);
}

// ─── Health score computation ─────────────────────────────────

export function computeHealthScore(
  pods: PodStatus[],
  deployments: DeploymentStatus[],
  events: K8sEvent[]
): number {
  let score = 100;

  // Pod penalties
  for (const pod of pods) {
    if (pod.status === "CrashLoopBackOff") score -= 15;
    else if (pod.status === "ImagePullBackOff") score -= 10;
    else if (pod.status === "Pending") score -= 5;
    else if (pod.status === "Failed") score -= 20;
    if (pod.restarts > 5) score -= 5;
    if (pod.restarts > 20) score -= 10;
  }

  // Deployment penalties
  for (const dep of deployments) {
    if (dep.unavailable > 0) score -= 10 * dep.unavailable;
    if (dep.ready < dep.replicas) score -= 5;
  }

  // Warning event penalties (last 50 events)
  const warnings = events.filter((e) => e.type === "Warning");
  score -= Math.min(warnings.length * 2, 20);

  return Math.max(0, Math.min(100, score));
}
