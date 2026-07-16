"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import type { PodStatus, DeploymentStatus, K8sEvent } from "@/lib/devops/k8s-client";
import type { AlertItem } from "@/lib/devops/monitoring";

type Stats = {
  healthScore: number | null;
  totalPods: number;
  runningPods: number;
  totalDeployments: number;
  activeAlerts: number;
  criticalAlerts: number;
  lastChecked: Date | null;
};

type HistoryItem = {
  id: string;
  healthScore: number;
  createdAt: Date;
};

const severityConfig: Record<string, { dot: string; bg: string; text: string }> = {
  critical: { dot: "#EF4444", bg: "#FEE2E2", text: "#991B1B" },
  warning: { dot: "#F59E0B", bg: "#FEF3C7", text: "#92400E" },
  info: { dot: "#3B82F6", bg: "#DBEAFE", text: "#1E40AF" },
};

const podStatusColor: Record<string, string> = {
  Running: "#10B981",
  Pending: "#F59E0B",
  CrashLoopBackOff: "#EF4444",
  ImagePullBackOff: "#F97316",
  Succeeded: "#6B7280",
  Failed: "#EF4444",
  Unknown: "#9CA3AF",
};

export function MonitoringDetailClient({
  projectId,
  projectName,
  namespace,
  stats,
  pods: initialPods,
  deployments: initialDeployments,
  events: initialEvents,
  alerts: initialAlerts,
  healthHistory,
}: {
  projectId: string;
  projectName: string;
  namespace: string;
  stats: Stats;
  pods: PodStatus[];
  deployments: DeploymentStatus[];
  events: K8sEvent[];
  alerts: AlertItem[];
  healthHistory: HistoryItem[];
}) {
  const [pods, setPods] = useState(initialPods);
  const [deployments, setDeployments] = useState(initialDeployments);
  const [events, setEvents] = useState(initialEvents);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [currentStats, setCurrentStats] = useState(stats);
  const [activeTab, setActiveTab] = useState<"pods" | "deployments" | "events" | "alerts">("pods");

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setRefreshError(null);
    try {
      const res = await fetch(`/api/devops-monitoring/${projectId}/snapshot`, { method: "POST" });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Refresh failed");
      setPods(data.data.pods);
      setDeployments(data.data.deployments);
      setEvents(data.data.events);

      // Refresh stats + alerts
      const [statsRes, alertsRes] = await Promise.all([
        fetch(`/api/devops-monitoring/${projectId}`),
        fetch(`/api/devops-monitoring/${projectId}/alerts`),
      ]);
      const statsData = await statsRes.json();
      const alertsData = await alertsRes.json();
      setCurrentStats(statsData.stats);
      setAlerts(alertsData.alerts);
    } catch (err) {
      setRefreshError(err instanceof Error ? err.message : "Refresh failed");
    } finally {
      setRefreshing(false);
    }
  }, [projectId]);

  const handleAcknowledge = useCallback(async (alertId: string) => {
    await fetch(`/api/devops-monitoring/alerts/${alertId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "acknowledge" }),
    });
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a)));
  }, []);

  const handleResolve = useCallback(async (alertId: string) => {
    await fetch(`/api/devops-monitoring/alerts/${alertId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resolve" }),
    });
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  }, []);

  const healthColor =
    currentStats.healthScore === null
      ? "#6B7280"
      : currentStats.healthScore >= 80
        ? "#10B981"
        : currentStats.healthScore >= 50
          ? "#F59E0B"
          : "#EF4444";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Link
            href="/devops/monitoring"
            className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">{projectName}</h1>
            <p className="mt-0.5 text-sm text-gray-400">
              namespace: <span className="font-mono text-gray-500">{namespace}</span>
              {currentStats.lastChecked && (
                <span className="ml-3">
                  Last check: {new Date(currentStats.lastChecked).toLocaleTimeString()}
                </span>
              )}
            </p>
          </div>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="devops-theme__btn-primary disabled:opacity-50"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            className={refreshing ? "animate-spin" : ""}
          >
            <path
              d="M14 8A6 6 0 1 1 8 2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path d="M8 2L11 2L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {refreshError && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {refreshError}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Health Score</p>
          <p className="mt-1 text-3xl font-bold" style={{ color: healthColor }}>
            {currentStats.healthScore ?? "—"}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Pods</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">
            {currentStats.runningPods}<span className="text-lg text-gray-400">/{currentStats.totalPods}</span>
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Deployments</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{currentStats.totalDeployments}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Active Alerts</p>
          <p className={`mt-1 text-3xl font-bold ${currentStats.criticalAlerts > 0 ? "text-red-600" : "text-gray-900"}`}>
            {currentStats.activeAlerts}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-wide">Health Trend</p>
          <div className="mt-2 flex items-end gap-0.5 h-8">
            {healthHistory.slice(0, 20).reverse().map((h) => (
              <div
                key={h.id}
                className="flex-1 rounded-sm min-w-[3px]"
                style={{
                  height: `${Math.max(h.healthScore, 5)}%`,
                  background:
                    h.healthScore >= 80 ? "#10B981" : h.healthScore >= 50 ? "#F59E0B" : "#EF4444",
                  opacity: 0.7,
                }}
                title={`${h.healthScore}% at ${new Date(h.createdAt).toLocaleTimeString()}`}
              />
            ))}
            {healthHistory.length === 0 && (
              <span className="text-xs text-gray-300">No history yet</span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200">
        {(["pods", "deployments", "events", "alerts"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? "border-teal-500 text-teal-600"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            {tab === "alerts" && alerts.length > 0 && (
              <span className="ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-100 text-[10px] font-bold text-red-600">
                {alerts.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        {activeTab === "pods" && (
          <div className="overflow-x-auto">
            {pods.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">
                    <th className="px-5 py-3">Pod</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Ready</th>
                    <th className="px-5 py-3">Restarts</th>
                    <th className="px-5 py-3">Age</th>
                    <th className="px-5 py-3">Node</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pods.map((pod) => (
                    <tr key={pod.name} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3 font-mono text-xs text-gray-900">{pod.name}</td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ background: podStatusColor[pod.status] || "#9CA3AF" }}
                          />
                          <span className="text-xs font-medium">{pod.status}</span>
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-600">{pod.ready}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-medium ${pod.restarts > 5 ? "text-red-600" : "text-gray-600"}`}>
                          {pod.restarts}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-400">{pod.age}</td>
                      <td className="px-5 py-3 text-xs text-gray-400 font-mono">{pod.nodeName || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-sm text-gray-400">No pod data available. Click Refresh to capture a snapshot.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "deployments" && (
          <div className="overflow-x-auto">
            {deployments.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">
                    <th className="px-5 py-3">Deployment</th>
                    <th className="px-5 py-3">Replicas</th>
                    <th className="px-5 py-3">Ready</th>
                    <th className="px-5 py-3">Available</th>
                    <th className="px-5 py-3">Unavailable</th>
                    <th className="px-5 py-3">Image</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {deployments.map((dep) => (
                    <tr key={dep.name} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3 font-mono text-xs text-gray-900">{dep.name}</td>
                      <td className="px-5 py-3 text-xs text-gray-600">{dep.replicas}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-medium ${dep.ready < dep.replicas ? "text-amber-600" : "text-emerald-600"}`}>
                          {dep.ready}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-emerald-600 font-medium">{dep.available}</td>
                      <td className="px-5 py-3">
                        <span className={`text-xs font-medium ${dep.unavailable > 0 ? "text-red-600" : "text-gray-400"}`}>
                          {dep.unavailable}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-400 font-mono truncate max-w-[200px]">{dep.image}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-sm text-gray-400">No deployment data available.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "events" && (
          <div className="overflow-x-auto">
            {events.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-[11px] font-medium text-gray-400 uppercase tracking-wider">
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Reason</th>
                    <th className="px-5 py-3">Object</th>
                    <th className="px-5 py-3">Message</th>
                    <th className="px-5 py-3">Count</th>
                    <th className="px-5 py-3">Last Seen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {events.map((ev, i) => (
                    <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            ev.type === "Warning" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {ev.type}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs font-medium text-gray-900">{ev.reason}</td>
                      <td className="px-5 py-3 text-xs text-gray-500 font-mono">{ev.involvedObject}</td>
                      <td className="px-5 py-3 text-xs text-gray-500 max-w-[300px] truncate">{ev.message}</td>
                      <td className="px-5 py-3 text-xs text-gray-400">{ev.count}</td>
                      <td className="px-5 py-3 text-xs text-gray-400">
                        {ev.lastTimestamp ? new Date(ev.lastTimestamp).toLocaleTimeString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-sm text-gray-400">No events captured.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "alerts" && (
          <div>
            {alerts.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {alerts.map((alert) => {
                  const sev = severityConfig[alert.severity] || severityConfig.info;
                  return (
                    <div key={alert.id} className="flex items-start gap-4 px-5 py-4 hover:bg-gray-50/50 transition-colors">
                      <span
                        className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full flex-shrink-0"
                        style={{ background: sev.bg }}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ background: sev.dot }} />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-gray-900">{alert.title}</p>
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-medium uppercase"
                            style={{ background: sev.bg, color: sev.text }}
                          >
                            {alert.severity}
                          </span>
                          {alert.acknowledged && (
                            <span className="text-[10px] text-gray-400 italic">acknowledged</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{alert.message}</p>
                        <p className="text-[10px] text-gray-300 mt-1">
                          {new Date(alert.createdAt).toLocaleString()}
                          {alert.podName && <span className="ml-2 font-mono">{alert.podName}</span>}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {!alert.acknowledged && (
                          <button
                            onClick={() => handleAcknowledge(alert.id)}
                            className="rounded-lg border border-gray-200 px-2.5 py-1 text-[11px] font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                          >
                            Ack
                          </button>
                        )}
                        <button
                          onClick={() => handleResolve(alert.id)}
                          className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
                        >
                          Resolve
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-500 mb-3">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M6 10L9 13L14 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-900">All clear</p>
                <p className="text-xs text-gray-400 mt-1">No active alerts for this project.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
