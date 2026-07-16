import Link from 'next/link';
import { listApplications } from '@/lib/applications';
import { getDashboardStats, getLastRun } from '@/lib/scenarios';
import {
  DS,
  NavIcon,
  Badge,
  Card,
  StatCard,
  EmptyState,
  Avatar,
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
  running: 'amber',
};

const statusLabel: Record<string, string> = {
  completed: 'completed',
  failed: 'failed',
  in_progress: 'running',
  queued: 'queued',
};

export default async function TestingDashboard() {
  const [applications, stats, lastRun] = await Promise.all([
    listApplications(),
    getDashboardStats(),
    getLastRun(),
  ]);

  const appCount = applications.length;
  const recentApps = applications.slice(0, 3);
  const passRate = stats.successRate !== null ? `${stats.successRate}%` : '—';

  return (
    <div>
      {/* Stats row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 12,
          marginBottom: 22,
        }}
      >
        <StatCard
          label="Test Runs"
          value={stats.totalRuns.toLocaleString()}
          accentColor={DS.green}
          sparkData={[18, 22, 20, 28, 24, 32, 30, 36, 34, 40, 38, 44]}
        />
        <StatCard
          label="Pass Rate"
          value={passRate}
          accentColor={DS.green}
          sparkData={[90, 92, 91, 93, 94, 93, 95, 95, 96, 96, 97, 96]}
        />
        <StatCard
          label="Applications"
          value={appCount}
          accentColor={DS.amber}
          sparkData={[2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4]}
        />
        <StatCard
          label="Scripts Generated"
          value={stats.scriptsGenerated.toLocaleString()}
          accentColor={DS.indigo}
          sparkData={[10, 12, 14, 16, 15, 18, 20, 22, 21, 24, 26, 25]}
        />
      </div>

      {/* Row 2: Last Run + Recent Applications */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Last Run */}
        <Card style={{ padding: 0 }}>
          <div
            style={{
              padding: '14px 16px',
              borderBottom: `1px solid ${DS.border}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 500, color: DS.text }}>Last Run</span>
            {lastRun && (
              <Badge color={statusColor[lastRun.status] ?? 'muted'} dot>
                {statusLabel[lastRun.status] ?? lastRun.status}
              </Badge>
            )}
          </div>
          {lastRun ? (
            <Link
              href={`/testing/run-history/${lastRun.id}`}
              style={{ display: 'block', padding: '14px 16px', textDecoration: 'none' }}
            >
              <div
                style={{
                  fontSize: 13,
                  color: DS.text,
                  marginBottom: 8,
                  lineHeight: 1.5,
                }}
              >
                {lastRun.inputText.length > 110
                  ? `${lastRun.inputText.slice(0, 110)}…`
                  : lastRun.inputText}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Badge color={lastRun.type === 'exploratory' ? 'amber' : 'indigo'}>
                  {lastRun.type === 'exploratory' ? 'exploratory' : 'e2e'}
                </Badge>
                <span style={{ fontSize: 12, color: DS.textMuted }}>
                  {lastRun.application.name}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    color: DS.textMuted,
                    marginLeft: 'auto',
                    fontFamily: FONT_MONO,
                  }}
                >
                  {timeAgo(lastRun.createdAt)}
                </span>
              </div>
            </Link>
          ) : (
            <EmptyState
              icon={<NavIcon type="clock" color={DS.textMuted} size={18} />}
              title="No test runs yet"
              desc="Recent test executions will appear here."
            />
          )}
        </Card>

        {/* Recent Applications */}
        <Card style={{ padding: 0 }}>
          <div
            style={{
              padding: '14px 16px',
              borderBottom: `1px solid ${DS.border}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 500, color: DS.text }}>
              Recent Applications
            </span>
            {appCount > 0 && (
              <Link
                href="/testing/applications"
                style={{ fontSize: 12, color: DS.green, textDecoration: 'none' }}
              >
                View all
              </Link>
            )}
          </div>
          {recentApps.length > 0 ? (
            <div>
              {recentApps.map((app, i) => (
                <Link
                  key={app.id}
                  href={`/testing/applications/${app.id}`}
                  style={{ textDecoration: 'none' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 16px',
                      borderBottom:
                        i < recentApps.length - 1 ? `1px solid ${DS.border}55` : 'none',
                    }}
                  >
                    <Avatar name={app.name} color={DS.amber} size={28} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          color: DS.text,
                          fontWeight: 400,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {app.name}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: DS.textMuted,
                          fontFamily: FONT_MONO,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {app.testUrl}
                      </div>
                    </div>
                    <Badge color="green" dot>
                      active
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<NavIcon type="layers" color={DS.textMuted} size={18} />}
              title="No applications registered"
              desc="Add your first application to start generating tests."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
