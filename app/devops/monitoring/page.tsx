import Link from "next/link";
import { listMonitoredProjects } from "@/lib/devops/monitoring";
import { getMonitoringDashboardStats } from "@/lib/devops/monitoring";
import {
  DS,
  FONT_MONO,
  Badge,
  Button,
  SectionHeader,
  Card,
  EmptyState,
  NavIcon,
  type AccentColor,
} from "@/components/studio";

const AVATAR_COLORS = [DS.cyan, DS.indigo, DS.amber, DS.green, DS.red];

function avatarColor(name: string): string {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function healthMeta(score: number | null): {
  color: AccentColor;
  solid: string;
  label: string;
} {
  if (score === null) return { color: "muted", solid: DS.textSub, label: "no data" };
  if (score >= 80) return { color: "green", solid: DS.green, label: "healthy" };
  if (score >= 50) return { color: "amber", solid: DS.amber, label: "degraded" };
  return { color: "red", solid: DS.red, label: "critical" };
}

async function ProjectCard({
  project,
}: {
  project: {
    id: string;
    name: string;
    appType: string;
    monitorNamespace: string | null;
    monitorDeployments: string[];
  };
}) {
  const stats = await getMonitoringDashboardStats(project.id);
  const meta = healthMeta(stats.healthScore);
  const color = avatarColor(project.name);
  const barPct = stats.healthScore ?? 0;

  return (
    <Link
      href={`/devops/monitoring/${project.id}`}
      style={{ textDecoration: "none", display: "block" }}
    >
      <div
        style={{
          background: DS.elevated,
          border: `1px solid ${DS.border}`,
          borderRadius: 12,
          padding: 18,
          transition: "border-color 0.15s",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 10,
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 8,
                background: `${color}22`,
                border: `1px solid ${color}44`,
                color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              {project.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  fontWeight: 500,
                  color: DS.text,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {project.name}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: DS.textSub,
                  marginTop: 3,
                  textTransform: "capitalize",
                }}
              >
                {project.appType}
                <span style={{ color: DS.textMuted, margin: "0 6px" }}>·</span>
                <span style={{ fontFamily: FONT_MONO, textTransform: "none" }}>
                  {project.monitorNamespace || "default"}
                </span>
              </div>
            </div>
          </div>
          <Badge color={meta.color} dot>
            {meta.label}
          </Badge>
        </div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 8,
            marginBottom: 14,
          }}
        >
          <Stat
            value={stats.healthScore ?? "—"}
            label="Health"
            color={meta.solid}
          />
          <Stat
            value={`${stats.runningPods}/${stats.totalPods}`}
            label="Pods"
            color={DS.text}
          />
          <Stat
            value={stats.totalDeployments}
            label="Deploys"
            color={DS.text}
          />
          <Stat
            value={stats.activeAlerts}
            label="Alerts"
            color={stats.criticalAlerts > 0 ? DS.red : DS.text}
          />
        </div>

        {/* Health bar */}
        <div
          style={{
            height: 3,
            background: DS.border,
            borderRadius: 2,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${Math.max(0, Math.min(100, barPct))}%`,
              background: meta.solid,
              transition: "width 0.3s",
            }}
          />
        </div>
      </div>
    </Link>
  );
}

function Stat({
  value,
  label,
  color,
}: {
  value: number | string;
  label: string;
  color: string;
}) {
  return (
    <div>
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 22,
          fontWeight: 600,
          color,
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 10,
          color: DS.textMuted,
          marginTop: 5,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
        }}
      >
        {label}
      </div>
    </div>
  );
}

export default async function MonitoringPage() {
  const projects = await listMonitoredProjects();

  return (
    <div>
      <SectionHeader
        title="Kubernetes Monitoring"
        subtitle="Live cluster health, pod status, and intelligent alerts."
      />

      {projects.length > 0 ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 14,
          }}
        >
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState
            icon={<NavIcon type="chart" color={DS.cyan} size={22} />}
            title="No monitored projects"
            desc="Enable monitoring when registering a project to track cluster health, pod status, and receive alerts."
            action={
              <Link href="/devops/projects" style={{ textDecoration: "none" }}>
                <Button size="sm" style={{ background: DS.cyan }}>
                  Go to Projects
                </Button>
              </Link>
            }
          />
        </Card>
      )}
    </div>
  );
}
