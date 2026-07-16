'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApplications } from '@/hooks/use-applications';
import { useOrchestrations } from '@/hooks/use-orchestrations';
import {
  DS,
  FONT_MONO,
  Badge,
  Button,
  Card,
  EmptyState,
  NavIcon,
} from '@/components/studio';

export default function OrchestrationsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryAppId = searchParams.get('appId') ?? '';
  const { applications, isLoading: appsLoading } = useApplications();
  const [selectedApp, setSelectedApp] = useState<string>(queryAppId);

  // Honor ?appId=... once applications load.
  useEffect(() => {
    if (queryAppId && applications.some((a) => a.id === queryAppId)) {
      setSelectedApp(queryAppId);
    }
  }, [queryAppId, applications]);

  // Fall back to first app when none selected.
  useEffect(() => {
    if (!selectedApp && applications.length > 0) {
      setSelectedApp(applications[0].id);
    }
  }, [applications, selectedApp]);

  const { orchestrations, isLoading: orchLoading } = useOrchestrations(selectedApp);
  const app = applications.find((a) => a.id === selectedApp);

  const newOrchHref = selectedApp
    ? `/create-agents/applications/${selectedApp}/orchestrations/new`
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
            Viewing orchestrations for:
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
        <Link href={newOrchHref} style={{ textDecoration: 'none' }}>
          <Button size="sm" style={{ background: DS.indigo }}>
            <NavIcon type="plus" color="#fff" size={12} /> New Orchestration
          </Button>
        </Link>
      </div>

      {appsLoading || orchLoading ? (
        <Card>
          <div style={{ padding: 32, textAlign: 'center', color: DS.textMuted, fontSize: 13 }}>
            Loading orchestrations…
          </div>
        </Card>
      ) : applications.length === 0 ? (
        <Card>
          <EmptyState
            icon={<NavIcon type="layers" color={DS.amber} size={22} />}
            title="No applications yet"
            desc="Create an application before building orchestrations."
            action={
              <Link href="/create-agents/applications/new" style={{ textDecoration: 'none' }}>
                <Button size="sm" style={{ background: DS.indigo }}>
                  <NavIcon type="plus" color="#fff" size={12} /> New Application
                </Button>
              </Link>
            }
          />
        </Card>
      ) : orchestrations.length === 0 ? (
        <Card>
          <EmptyState
            icon={<NavIcon type="git-branch" color={DS.amber} size={22} />}
            title="No orchestrations yet"
            desc={`Build your first orchestration for ${app?.name ?? 'this application'}.`}
            action={
              <Link href={newOrchHref} style={{ textDecoration: 'none' }}>
                <Button size="sm" style={{ background: DS.indigo }}>
                  <NavIcon type="plus" color="#fff" size={12} /> New Orchestration
                </Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
          {orchestrations.map((o) => (
            <Card
              key={o.id}
              hoverable
              style={{ padding: '18px 20px', cursor: 'pointer' }}
              onClick={() =>
                router.push(`/create-agents/applications/${selectedApp}/orchestrations/${o.id}`)
              }
            >
              {/* Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 14,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: DS.text }}>{o.name}</div>
                  {o.description && (
                    <div style={{ fontSize: 11, color: DS.textMuted, marginTop: 2 }}>
                      {o.description}
                    </div>
                  )}
                </div>
                <Badge color={o.isActive ? 'green' : 'muted'} dot>
                  {o.isActive ? 'active' : 'inactive'}
                </Badge>
              </div>

              {/* Step flow */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginBottom: 14,
                  padding: '10px 12px',
                  background: DS.elevated,
                  border: `1px solid ${DS.border}`,
                  borderRadius: 8,
                }}
              >
                {o.steps.length === 0 ? (
                  <span style={{ fontSize: 11, color: DS.textMuted, fontFamily: FONT_MONO }}>
                    No steps
                  </span>
                ) : (
                  o.steps
                    .slice()
                    .sort((a, b) => a.stepOrder - b.stepOrder)
                    .map((s, idx, arr) => (
                      <span
                        key={s.id}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      >
                        <span
                          style={{
                            fontSize: 11,
                            fontFamily: FONT_MONO,
                            color: DS.text,
                            padding: '3px 8px',
                            background: DS.surface,
                            border: `1px solid ${DS.border}`,
                            borderRadius: 6,
                          }}
                        >
                          {s.agentName}
                        </span>
                        {idx < arr.length - 1 && (
                          <NavIcon type="arrow" color={DS.textMuted} size={11} />
                        )}
                      </span>
                    ))
                )}
              </div>

              {/* Footer */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 12,
                  borderTop: `1px solid ${DS.border}`,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    color: DS.textMuted,
                    fontFamily: FONT_MONO,
                  }}
                >
                  {o.steps.length} step{o.steps.length === 1 ? '' : 's'} · {o.slug}
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 12,
                    color: DS.indigo,
                    fontWeight: 500,
                  }}
                >
                  Open <NavIcon type="arrow" color={DS.indigo} size={12} />
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
