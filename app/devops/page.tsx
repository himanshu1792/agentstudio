import Link from 'next/link';
import { listDevOpsProjects } from '@/lib/devops/projects';
import {
  getDevOpsDashboardStats,
  getLastPipelineRun,
  getRecentPipelineRuns,
} from '@/lib/devops/pipeline-runs';
import {
  DS,
  NavIcon,
  Badge,
  Card,
  StatCard,
  Button,
  SectionHeader,
  EmptyState,
  Table,
  Avatar,
  Mono,
  FONT_MONO,
  type AccentColor,
} from '@/components/studio';

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

const statusColor: Record<string, AccentColor> = {
  completed: 'green',
  failed: 'red',
  in_progress: 'amber',
  queued: 'muted',
};

const statusLabel: Record<string, string> = {
  completed: 'completed',
  failed: 'failed',
  in_progress: 'running',
  queued: 'queued',
};

export default async function DevOpsDashboard() {
  const [projects, stats, lastRun, recentRuns] = await Promise.all([
    listDevOpsProjects(),
    getDevOpsDashboardStats(),
    getLastPipelineRun(),
    getRecentPipelineRuns(6),
  ]);

  const projectCount = projects.length;
  const recentProjects = projects.slice(0, 5);
  const successRate = stats.successRate !== null ? `${stats.successRate}%` : '—';

  return (
    <div>
      {/* Stats */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 12,
          marginBottom: 24,
        }}
      >
        <StatCard
          label="Deployments"
          value={stats.totalRuns.toLocaleString()}
          accentColor={DS.cyan}
          icon={<NavIcon type="globe" color={DS.cyan} size={14} />}
        />
        <StatCard
          label="Success Rate"
          value={successRate}
          accentColor={DS.green}
          icon={<NavIcon type="check" color={DS.green} size={14} />}
        />
        <StatCard
          label="Projects"
          value={projectCount}
          accentColor={DS.amber}
          icon={<NavIcon type="layers" color={DS.amber} size={14} />}
        />
        <StatCard
          label="YAMLs Generated"
          value={stats.yamlsGenerated.toLocaleString()}
          accentColor={DS.indigo}
          icon={<NavIcon type="code" color={DS.indigo} size={14} />}
        />
      </div>

      {/* Row 2: Last Run + Recent Projects */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 16,
          marginBottom: 24,
        }}
      >
        {/* Last Run */}
        <Card>
          <div
            style={{
              padding: '14px 18px',
              borderBottom: `1px solid ${DS.border}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h3 style={{ fontSize: 14, fontWeight: 600, color: DS.text, margin: 0 }}>
              Last Pipeline Run
            </h3>
            {lastRun && (
              <Link
                href={`/devops/run-history/${lastRun.id}`}
                style={{ fontSize: 12, color: DS.cyan, textDecoration: 'none' }}
              >
                View details →
              </Link>
            )}
          </div>
          {lastRun ? (
            <div style={{ padding: '16px 18px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <Badge color={statusColor[lastRun.status] ?? 'muted'} dot>
                  {statusLabel[lastRun.status] ?? lastRun.status}
                </Badge>
                <span style={{ fontSize: 11, color: DS.textMuted, fontFamily: FONT_MONO }}>
                  {timeAgo(lastRun.createdAt)}
                </span>
              </div>
              <p style={{ fontSize: 14, fontWeight: 500, color: DS.text, margin: 0 }}>
                {lastRun.project.name}
              </p>
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <Mono>{lastRun.project.appType}</Mono>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<NavIcon type="clock" color={DS.textMuted} size={18} />}
              title="No pipeline runs yet"
              desc="Create a pipeline to see runs here."
            />
          )}
        </Card>

        {/* Recent Projects */}
        <Card>
          <div
            style={{
              padding: '14px 18px',
              borderBottom: `1px solid ${DS.border}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h3 style={{ fontSize: 14, fontWeight: 600, color: DS.text, margin: 0 }}>
              Recent Projects
            </h3>
            {projectCount > 0 && (
              <Link
                href="/devops/projects"
                style={{ fontSize: 12, color: DS.cyan, textDecoration: 'none' }}
              >
                View all →
              </Link>
            )}
          </div>
          {recentProjects.length > 0 ? (
            <div>
              {recentProjects.map((project, i) => (
                <Link
                  key={project.id}
                  href={`/devops/projects/${project.id}`}
                  style={{ textDecoration: 'none' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px 18px',
                      borderBottom:
                        i < recentProjects.length - 1 ? `1px solid ${DS.border}55` : 'none',
                    }}
                  >
                    <Avatar name={project.name} color={DS.cyan} size={32} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: DS.text,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {project.name}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: DS.textMuted,
                          marginTop: 3,
                          display: 'flex',
                          gap: 6,
                        }}
                      >
                        <Mono>{project.appType}</Mono>
                        <Mono color={DS.textSub}>{project.buildTool}</Mono>
                      </div>
                    </div>
                    <span style={{ fontSize: 11, color: DS.textMuted, fontFamily: FONT_MONO }}>
                      {timeAgo(project.createdAt)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<NavIcon type="folder" color={DS.textMuted} size={18} />}
              title="No projects yet"
              desc="Add your first project to start generating pipelines."
              action={
                <Link href="/devops/projects" style={{ textDecoration: 'none' }}>
                  <Button size="sm" style={{ background: DS.cyan }}>
                    <NavIcon type="plus" color="#fff" size={12} /> Add Project
                  </Button>
                </Link>
              }
            />
          )}
        </Card>
      </div>

      {/* Recent Runs */}
      <SectionHeader
        title="Recent Pipeline Runs"
        action={
          recentRuns.length > 0 ? (
            <Link href="/devops/run-history" style={{ textDecoration: 'none' }}>
              <Button size="sm" variant="secondary">
                View all
              </Button>
            </Link>
          ) : null
        }
      />
      <Card>
        {recentRuns.length > 0 ? (
          <Table
            columns={['Project', 'App Type', 'Build Tool', 'Status', 'Last Run']}
            rows={recentRuns.map((r) => [
              <span key="n" style={{ color: DS.text, fontWeight: 500 }}>
                {r.project.name}
              </span>,
              <Mono key="a">{r.project.appType}</Mono>,
              <Mono key="b" color={DS.textSub}>
                {r.project.buildTool}
              </Mono>,
              <Badge key="s" color={statusColor[r.status] ?? 'muted'} dot>
                {statusLabel[r.status] ?? r.status}
              </Badge>,
              <span key="t" style={{ fontFamily: FONT_MONO, fontSize: 11, color: DS.textMuted }}>
                {timeAgo(r.createdAt)}
              </span>,
            ])}
          />
        ) : (
          <EmptyState
            icon={<NavIcon type="code" color={DS.textMuted} size={18} />}
            title="No pipelines generated yet"
            desc="Generated pipeline YAMLs will appear here."
          />
        )}
      </Card>
    </div>
  );
}
