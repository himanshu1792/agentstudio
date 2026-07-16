'use client';

import Link from 'next/link';
import useSWR from 'swr';
import { fetcher } from '@/lib/utils/fetcher';
import {
  DS,
  FONT_MONO,
  Badge,
  Button,
  Card,
  SectionHeader,
  StatCard,
  Table,
  Avatar,
  NavIcon,
  type AccentColor,
} from '@/components/studio';

interface DashboardData {
  totals: {
    applications: number;
    activeApplications: number;
    totalAgents: number;
    totalOrchestrations: number;
    totalRuns: number;
    successRate: number;
    costMtd: number;
  };
  applications: Array<{
    id: string;
    name: string;
    description: string | null;
    agentCount: number;
    orchestrationCount: number;
    runs: number;
    successPct: number;
    costMtd: number;
    status: 'active' | 'paused';
  }>;
  agentPerformance: Array<{ id: string; name: string; runs: number }>;
}

function successColor(s: number): string {
  if (s >= 97) return DS.green;
  if (s >= 93) return DS.amber;
  if (s > 0) return DS.red;
  return DS.textMuted;
}

function statusBadge(status: 'active' | 'paused') {
  const color: AccentColor = status === 'active' ? 'green' : 'muted';
  return (
    <Badge color={color} size="xs" dot>
      {status}
    </Badge>
  );
}

export default function CustomAgentsDashboardPage() {
  const { data, isLoading } = useSWR<DashboardData>('/api/applications/dashboard', fetcher);

  const totals = data?.totals;
  const applications = data?.applications ?? [];
  const agentPerformance = data?.agentPerformance ?? [];
  const maxRuns = Math.max(1, ...agentPerformance.map((a) => a.runs));

  const stats = [
    {
      label: 'Applications',
      value: String(totals?.applications ?? 0),
      sub: `${totals?.activeApplications ?? 0} active`,
      color: DS.amber,
    },
    {
      label: 'Total Agents',
      value: String(totals?.totalAgents ?? 0),
      sub: 'across all apps',
      color: DS.green,
    },
    {
      label: 'Orchestrations',
      value: String(totals?.totalOrchestrations ?? 0),
      sub: 'active chains',
      color: DS.cyan,
    },
    {
      label: 'Total Runs',
      value: (totals?.totalRuns ?? 0).toLocaleString(),
      sub: 'all time',
      color: DS.indigo,
    },
    {
      label: 'Success Rate',
      value: totals ? `${totals.successRate.toFixed(1)}%` : '—',
      sub: 'weighted avg',
      color: DS.green,
    },
    {
      label: 'Cost MTD',
      value: totals ? `$${totals.costMtd.toFixed(2)}` : '—',
      sub: 'this month',
      color: DS.red,
    },
  ];

  return (
    <div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: 10,
          marginBottom: 22,
        }}
      >
        {stats.map((s) => (
          <StatCard
            key={s.label}
            label={s.label}
            value={s.value}
            sub={s.sub}
            accentColor={s.color}
          />
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div>
          <SectionHeader
            title="Applications"
            subtitle="Performance breakdown by application."
            action={
              <Link href="/create-agents/applications/new" style={{ textDecoration: 'none' }}>
                <Button size="sm" style={{ background: DS.amber }}>
                  <NavIcon type="plus" color="#fff" size={12} /> New App
                </Button>
              </Link>
            }
          />
          <Card style={{ padding: 0 }}>
            {isLoading ? (
              <div
                style={{ padding: 32, textAlign: 'center', color: DS.textMuted, fontSize: 13 }}
              >
                Loading…
              </div>
            ) : applications.length === 0 ? (
              <div
                style={{ padding: 32, textAlign: 'center', color: DS.textMuted, fontSize: 13 }}
              >
                No applications yet.
              </div>
            ) : (
              <Table
                columns={['Application', 'Agents', 'Runs', 'Success', 'Cost']}
                rows={applications.map((a) => [
                  <Link
                    key="app"
                    href={`/create-agents/applications/${a.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      textDecoration: 'none',
                      color: 'inherit',
                    }}
                  >
                    <Avatar name={a.name} color={DS.amber} size={24} />
                    <div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: DS.text,
                          lineHeight: 1.2,
                        }}
                      >
                        {a.name}
                      </div>
                      {statusBadge(a.status)}
                    </div>
                  </Link>,
                  <span key="ag" style={{ fontFamily: FONT_MONO }}>
                    {a.agentCount}
                  </span>,
                  <span key="r" style={{ fontFamily: FONT_MONO }}>
                    {a.runs}
                  </span>,
                  <span
                    key="s"
                    style={{ fontFamily: FONT_MONO, color: successColor(a.successPct) }}
                  >
                    {a.runs > 0 ? `${a.successPct}%` : '—'}
                  </span>,
                  <span key="c" style={{ fontFamily: FONT_MONO }}>
                    ${a.costMtd.toFixed(2)}
                  </span>,
                ])}
              />
            )}
          </Card>
        </div>

        <div>
          <SectionHeader
            title="Agent Performance"
            subtitle="Run counts across all applications."
          />
          <Card>
            {agentPerformance.length === 0 ? (
              <div
                style={{ padding: 20, textAlign: 'center', color: DS.textMuted, fontSize: 13 }}
              >
                No agents yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {agentPerformance.slice(0, 8).map((ag) => (
                  <div
                    key={ag.id}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 8,
                      background: DS.elevated,
                      border: `1px solid ${DS.border}`,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 8,
                        fontSize: 12,
                      }}
                    >
                      <span style={{ color: DS.textSub, fontWeight: 500 }}>{ag.name}</span>
                      <span style={{ fontFamily: FONT_MONO, color: DS.text }}>{ag.runs}</span>
                    </div>
                    <div style={{ height: 4, background: DS.border, borderRadius: 4 }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${(ag.runs / maxRuns) * 100}%`,
                          background: DS.green,
                          borderRadius: 4,
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {applications.length > 0 && (totals?.costMtd ?? 0) > 0 && (
        <div style={{ marginTop: 18 }}>
          <SectionHeader title="Cost by Application" />
          <Card>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${Math.min(applications.length, 4)}, 1fr)`,
                gap: 16,
              }}
            >
              {applications.map((a) => {
                const total = totals?.costMtd ?? 0;
                const pct = total > 0 ? Math.round((a.costMtd / total) * 100) : 0;
                return (
                  <div key={a.id}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: 6,
                      }}
                    >
                      <span style={{ fontSize: 12, color: DS.textSub }}>
                        {a.name.split(' ')[0]}
                      </span>
                      <span
                        style={{ fontSize: 12, fontFamily: FONT_MONO, color: DS.amber }}
                      >
                        ${a.costMtd.toFixed(2)}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 5,
                        background: DS.border,
                        borderRadius: 3,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          background: DS.amber,
                        }}
                      />
                    </div>
                    <div style={{ fontSize: 10, color: DS.textMuted, marginTop: 4 }}>
                      {pct}% of total
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
