'use client';

import {
  StudioShell,
  PageHeader,
  NavIcon,
  DS,
  FONT_MONO,
  SectionHeader,
  Card,
  Table,
  Badge,
  EmptyState,
  Mono,
} from '@/components/studio';
import { useModelPricing } from '@/hooks/use-model-pricing';

// Static metadata the schema doesn't carry (context window + tier).
const MODEL_META: Record<string, { context: string; tier: 'premium' | 'standard' }> = {
  'gpt-4o': { context: '128K', tier: 'premium' },
  'gpt-4o-mini': { context: '128K', tier: 'standard' },
  'claude-3-5-sonnet': { context: '200K', tier: 'premium' },
  'claude-3-haiku': { context: '200K', tier: 'standard' },
  'gemini-1.5-pro': { context: '2M', tier: 'standard' },
  'gemini-1.5-flash': { context: '1M', tier: 'standard' },
};

function per1M(per1k: string) {
  const n = parseFloat(per1k) * 1000;
  return `$${n.toFixed(n < 1 ? 3 : 2)}`;
}

export default function ModelPricingPage() {
  const { models, isLoading } = useModelPricing();
  const active = models.filter((m) => m.isActive);

  return (
    <StudioShell
      crumbs={[
        { label: 'AgentStudio', href: '/' },
        { label: 'Model Pricing' },
      ]}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <PageHeader
          icon={<NavIcon type="dollar" color={DS.textSub} size={15} />}
          iconColor={DS.textSub}
          title="Model Pricing"
          subtitle="Per-token rates for the models your agents call."
        />
        <SectionHeader title="Available Models" subtitle="Live price per 1M tokens." />
        <Card style={{ padding: 0 }}>
          {isLoading ? (
            <div style={{ padding: 32, textAlign: 'center', color: DS.textMuted, fontSize: 13 }}>
              Loading pricing…
            </div>
          ) : active.length === 0 ? (
            <EmptyState
              icon={<NavIcon type="dollar" color={DS.textSub} size={22} />}
              title="No pricing configured"
              desc="Pricing data will appear once models are registered."
            />
          ) : (
            <Table
              columns={['Model', 'Context', 'Input / 1M', 'Output / 1M', 'Tier']}
              rows={active.map((m) => {
                const meta = MODEL_META[m.modelId] ?? { context: '—', tier: 'standard' as const };
                return [
                  <div key="n">
                    <div style={{ fontWeight: 500, color: DS.text }}>{m.displayName}</div>
                    <div style={{ fontSize: 11, color: DS.textMuted, fontFamily: FONT_MONO, marginTop: 2 }}>
                      {m.modelId}
                    </div>
                  </div>,
                  <Mono key="c">{meta.context}</Mono>,
                  <span key="i" style={{ fontFamily: FONT_MONO, color: DS.green }}>
                    {per1M(m.inputPricePer1k)}
                  </span>,
                  <span key="o" style={{ fontFamily: FONT_MONO, color: DS.red }}>
                    {per1M(m.outputPricePer1k)}
                  </span>,
                  <Badge key="t" color={meta.tier === 'premium' ? 'amber' : 'indigo'}>
                    {meta.tier}
                  </Badge>,
                ];
              })}
            />
          )}
        </Card>
      </div>
    </StudioShell>
  );
}
