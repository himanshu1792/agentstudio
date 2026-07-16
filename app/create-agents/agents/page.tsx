'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApplications } from '@/hooks/use-applications';
import { useAgents } from '@/hooks/use-agents';
import {
  DS,
  FONT_MONO,
  Badge,
  Button,
  Card,
  Table,
  Mono,
  EmptyState,
  NavIcon,
} from '@/components/studio';

export default function AgentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryAppId = searchParams.get('appId') ?? '';
  const { applications, isLoading: appsLoading } = useApplications();
  const [selectedApp, setSelectedApp] = useState<string>(queryAppId);

  // If the URL provides an appId, honor it once the app list has loaded.
  useEffect(() => {
    if (queryAppId && applications.some((a) => a.id === queryAppId)) {
      setSelectedApp(queryAppId);
    }
  }, [queryAppId, applications]);

  // Fall back to the first application when nothing is selected yet.
  useEffect(() => {
    if (!selectedApp && applications.length > 0) {
      setSelectedApp(applications[0].id);
    }
  }, [applications, selectedApp]);

  const { agents, isLoading: agentsLoading } = useAgents(selectedApp);
  const app = applications.find((a) => a.id === selectedApp);

  const newAgentHref = selectedApp
    ? `/create-agents/applications/${selectedApp}/agents/new`
    : '/create-agents/applications/new';

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 22,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: DS.textMuted, whiteSpace: 'nowrap' }}>
            Viewing agents for:
          </span>
          <select
            value={selectedApp}
            onChange={(e) => setSelectedApp(e.target.value)}
            disabled={applications.length === 0}
            style={{
              background: DS.elevated,
              border: `1px solid ${DS.border}`,
              borderRadius: 7,
              color: DS.text,
              padding: '6px 12px',
              fontSize: 13,
              cursor: 'pointer',
              minWidth: 220,
              outline: 'none',
            }}
          >
            {applications.length === 0 && <option value="">No applications</option>}
            {applications.map((a) => (
              <option key={a.id} value={a.id} style={{ background: DS.elevated, color: DS.text }}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <Link href={newAgentHref} style={{ textDecoration: 'none' }}>
          <Button size="sm" style={{ background: DS.indigo }}>
            <NavIcon type="plus" color="#fff" size={12} /> New Agent
          </Button>
        </Link>
      </div>

      {appsLoading || agentsLoading ? (
        <Card>
          <div style={{ padding: 32, textAlign: 'center', color: DS.textMuted, fontSize: 13 }}>
            Loading agents…
          </div>
        </Card>
      ) : applications.length === 0 ? (
        <Card>
          <EmptyState
            icon={<NavIcon type="layers" color={DS.amber} size={22} />}
            title="No applications yet"
            desc="Create an application before adding agents."
            action={
              <Link href="/create-agents/applications/new" style={{ textDecoration: 'none' }}>
                <Button size="sm" style={{ background: DS.indigo }}>
                  <NavIcon type="plus" color="#fff" size={12} /> New Application
                </Button>
              </Link>
            }
          />
        </Card>
      ) : agents.length === 0 ? (
        <Card>
          <EmptyState
            icon={<NavIcon type="cpu" color={DS.indigo} size={22} />}
            title="No agents yet"
            desc={`Add your first agent to ${app?.name ?? 'this application'}.`}
            action={
              <Link href={newAgentHref} style={{ textDecoration: 'none' }}>
                <Button size="sm" style={{ background: DS.indigo }}>
                  <NavIcon type="plus" color="#fff" size={12} /> New Agent
                </Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <Card style={{ padding: 0 }}>
          <Table
            columns={['Agent', 'Model', 'Temperature', 'Placeholders', 'Status']}
            onRowClick={(i) => {
              const ag = agents[i];
              router.push(`/create-agents/applications/${selectedApp}/agents/${ag.id}`);
            }}
            rows={agents.map((ag) => [
              <div key="n">
                <div style={{ fontWeight: 500, color: DS.text }}>{ag.name}</div>
                {ag.description && (
                  <div style={{ fontSize: 11, color: DS.textMuted, marginTop: 2 }}>
                    {ag.description}
                  </div>
                )}
              </div>,
              <Mono key="m">{ag.model}</Mono>,
              <span key="t" style={{ fontFamily: FONT_MONO, color: DS.text }}>
                {ag.temperature}
              </span>,
              <span key="p" style={{ fontFamily: FONT_MONO, color: DS.textSub }}>
                {ag.promptPlaceholders?.length ?? 0}
              </span>,
              <Badge key="st" color={ag.isActive ? 'green' : 'muted'} dot>
                {ag.isActive ? 'active' : 'inactive'}
              </Badge>,
            ])}
          />
        </Card>
      )}
    </div>
  );
}
