'use client';

import Link from 'next/link';
import { useApplications } from '@/hooks/use-applications';
import {
  DS,
  FONT_MONO,
  Badge,
  Button,
  Card,
  SectionHeader,
  Avatar,
  NavIcon,
  EmptyState,
} from '@/components/studio';

export default function ApplicationsPage() {
  const { applications, isLoading } = useApplications();

  return (
    <div>
      <SectionHeader
        title="Applications"
        subtitle="Manage applications and open them to configure agents."
        action={
          <Link href="/create-agents/applications/new" style={{ textDecoration: 'none' }}>
            <Button size="sm" style={{ background: DS.indigo }}>
              <NavIcon type="plus" color="#fff" size={12} /> New Application
            </Button>
          </Link>
        }
      />

      {isLoading ? (
        <Card>
          <div style={{ padding: 32, textAlign: 'center', color: DS.textMuted, fontSize: 13 }}>
            Loading applications…
          </div>
        </Card>
      ) : applications.length === 0 ? (
        <Card>
          <EmptyState
            icon={<NavIcon type="layers" color={DS.amber} size={22} />}
            title="No applications yet"
            desc="Create your first application to start configuring agents."
            action={
              <Link href="/create-agents/applications/new" style={{ textDecoration: 'none' }}>
                <Button size="sm" style={{ background: DS.indigo }}>
                  <NavIcon type="plus" color="#fff" size={12} /> New Application
                </Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
          {applications.map((a) => (
            <Link
              key={a.id}
              href={`/create-agents/agents?appId=${a.id}`}
              style={{ textDecoration: 'none' }}
            >
              <Card hoverable style={{ padding: '18px 20px', cursor: 'pointer' }}>
                {/* Header */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 16,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={a.name} color={DS.amber} size={36} />
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500, color: DS.text }}>
                        {a.name}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: DS.textMuted,
                          marginTop: 2,
                          fontFamily: FONT_MONO,
                        }}
                      >
                        {a.description || 'No description'}
                      </div>
                    </div>
                  </div>
                  <Badge color="green" dot>
                    active
                  </Badge>
                </div>

                {/* Stats: Agents / Orchestrations / Runs */}
                <div style={{ display: 'flex', gap: 28, marginBottom: 14 }}>
                  <div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        color: DS.text,
                        fontFamily: FONT_MONO,
                        lineHeight: 1,
                      }}
                    >
                      {a.agentCount ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: DS.textMuted, marginTop: 4 }}>Agents</div>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        color: DS.text,
                        fontFamily: FONT_MONO,
                        lineHeight: 1,
                      }}
                    >
                      {a.orchestrationCount ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: DS.textMuted, marginTop: 4 }}>
                      Orchestrations
                    </div>
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        color: DS.text,
                        fontFamily: FONT_MONO,
                        lineHeight: 1,
                      }}
                    >
                      {a.runCount ?? 0}
                    </div>
                    <div style={{ fontSize: 11, color: DS.textMuted, marginTop: 4 }}>Runs</div>
                  </div>
                </div>

                {/* Footer: created date (left) + Open → (right) */}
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
                    Created {new Date(a.createdAt).toLocaleDateString()}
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
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
