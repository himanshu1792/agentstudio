'use client';

import {
  StudioShell,
  PageHeader,
  NavIcon,
  DS,
  FONT_MONO,
  SectionHeader,
  Card,
  Button,
  Table,
  Badge,
  Mono,
} from '@/components/studio';

const PLAN = {
  name: 'Pro',
  price: 99,
  tokensUsed: 2_100_000,
  tokensLimit: 5_000_000,
  apiCalls: 18_432,
  costMtd: 124.3,
};

const INVOICES: Array<{
  period: string;
  tokens: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
}> = [
  { period: 'Apr 2026', tokens: '2.1M', amount: 124.3, status: 'paid' },
  { period: 'Mar 2026', tokens: '1.7M', amount: 98.75, status: 'paid' },
  { period: 'Feb 2026', tokens: '2.4M', amount: 143.2, status: 'paid' },
  { period: 'Jan 2026', tokens: '1.5M', amount: 87.6, status: 'paid' },
];

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

export default function BillingPage() {
  const usagePct = Math.round((PLAN.tokensUsed / PLAN.tokensLimit) * 100);

  return (
    <StudioShell
      crumbs={[
        { label: 'AgentStudio', href: '/' },
        { label: 'Settings' },
        { label: 'Billing' },
      ]}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <PageHeader
          icon={<NavIcon type="credit-card" color={DS.red} size={15} />}
          iconColor={DS.red}
          title="Billing"
          subtitle="Usage, invoices, and plan management."
        />

        {/* Plan summary card */}
        <Card style={{ padding: 24, marginBottom: 22 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 20,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: 1.5,
                  color: DS.textMuted,
                  textTransform: 'uppercase',
                  marginBottom: 6,
                }}
              >
                Current Plan
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ fontSize: 28, fontWeight: 600, color: DS.text }}>{PLAN.name}</span>
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    color: DS.indigo,
                    fontFamily: FONT_MONO,
                  }}
                >
                  ${PLAN.price}
                </span>
                <span style={{ fontSize: 12, color: DS.textMuted }}>/mo</span>
              </div>
            </div>
            <Button size="sm" variant="secondary">
              Manage Plan
            </Button>
          </div>

          <div
            style={{
              borderTop: `1px solid ${DS.border}`,
              paddingTop: 20,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 24,
              marginBottom: 18,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: 1.5,
                  color: DS.textMuted,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                Tokens Used (MTD)
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: DS.text, fontFamily: FONT_MONO }}>
                {formatCompact(PLAN.tokensUsed)}{' '}
                <span style={{ color: DS.textMuted, fontWeight: 400 }}>
                  / {formatCompact(PLAN.tokensLimit)}
                </span>
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: 1.5,
                  color: DS.textMuted,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                API Calls
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: DS.text, fontFamily: FONT_MONO }}>
                {PLAN.apiCalls.toLocaleString()}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: 1.5,
                  color: DS.textMuted,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                Cost MTD
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: DS.text, fontFamily: FONT_MONO }}>
                ${PLAN.costMtd.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Usage bar */}
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 12,
                color: DS.textMuted,
                marginBottom: 8,
              }}
            >
              <span>Token usage</span>
              <span style={{ fontFamily: FONT_MONO, color: DS.text }}>{usagePct}%</span>
            </div>
            <div
              style={{
                height: 6,
                background: DS.border,
                borderRadius: 4,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${usagePct}%`,
                  background: DS.indigo,
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>
        </Card>

        <SectionHeader title="Invoice History" subtitle="Past billing periods." />
        <Card style={{ padding: 0 }}>
          <Table
            columns={['Period', 'Tokens', 'Amount', 'Status']}
            rows={INVOICES.map((inv) => [
              <span key="p" style={{ color: DS.text, fontWeight: 500 }}>
                {inv.period}
              </span>,
              <Mono key="t">{inv.tokens}</Mono>,
              <span key="a" style={{ fontFamily: FONT_MONO, color: DS.text }}>
                ${inv.amount.toFixed(2)}
              </span>,
              <Badge
                key="s"
                color={inv.status === 'paid' ? 'green' : inv.status === 'pending' ? 'amber' : 'red'}
                dot
              >
                {inv.status}
              </Badge>,
            ])}
          />
        </Card>
      </div>
    </StudioShell>
  );
}
