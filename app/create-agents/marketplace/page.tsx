'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { templates, type AgentTemplate } from '@/lib/templates';
import { useApplications } from '@/hooks/use-applications';
import { createAgent } from '@/hooks/use-agents';
import {
  DS,
  FONT_MONO,
  Badge,
  Button,
  Card,
  SectionHeader,
  Avatar,
  NavIcon,
} from '@/components/studio';

// Small mono chip — the <Mono /> studio primitive forces its own sizing, so
// we render a lightweight inline version here for the marketplace cards.
function ModelChip({ children }: { children: React.ReactNode }) {
  return (
    <code
      style={{
        fontFamily: FONT_MONO,
        fontSize: 10,
        padding: '1px 6px',
        borderRadius: 5,
        background: DS.surface,
        border: `1px solid ${DS.border}`,
        color: DS.textSub,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </code>
  );
}

// Map Tailwind gradient class tokens on templates to real CSS gradients.
const GRADIENTS: Record<string, string> = {
  'from-amber-400 to-orange-500': 'linear-gradient(135deg, #fbbf24, #f97316)',
  'from-blue-400 to-indigo-500': 'linear-gradient(135deg, #60a5fa, #6366f1)',
  'from-emerald-400 to-green-600': 'linear-gradient(135deg, #34d399, #16a34a)',
  'from-pink-400 to-rose-600': 'linear-gradient(135deg, #f472b6, #e11d48)',
  'from-violet-400 to-purple-600': 'linear-gradient(135deg, #a78bfa, #9333ea)',
  'from-sky-400 to-blue-600': 'linear-gradient(135deg, #38bdf8, #2563eb)',
};

function gradientFor(t: AgentTemplate) {
  const key = `${t.iconGradient.from} ${t.iconGradient.to}`;
  return GRADIENTS[key] ?? `linear-gradient(135deg, ${DS.indigo}, ${DS.cyan})`;
}

// Primary tag per template — used for filter pills.
function primaryTag(t: AgentTemplate) {
  return t.tags[0] ?? 'General';
}

const TAG_COLORS: Record<string, string> = {
  Classification: DS.amber,
  Email: DS.indigo,
  NLP: DS.cyan,
  Extraction: DS.indigo,
  Summarization: DS.green,
};

export default function MarketplacePage() {
  const router = useRouter();
  const { applications, isLoading: appsLoading } = useApplications();

  const [filter, setFilter] = useState<string>('All');
  const [installTarget, setInstallTarget] = useState<AgentTemplate | null>(null);

  const filters = useMemo(() => {
    const tags = new Set<string>();
    templates.forEach((t) => tags.add(primaryTag(t)));
    return ['All', ...Array.from(tags)];
  }, []);

  const visible = useMemo(
    () => (filter === 'All' ? templates : templates.filter((t) => primaryTag(t) === filter)),
    [filter]
  );

  return (
    <div>
      <SectionHeader
        title="Agent Marketplace"
        subtitle="Browse and install pre-built agents into any of your applications."
        action={
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {filters.map((f) => {
              const active = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 7,
                    fontSize: 12,
                    cursor: 'pointer',
                    border: `1px solid ${active ? DS.amber + '60' : DS.border}`,
                    background: active ? DS.amber + '18' : DS.elevated,
                    color: active ? DS.amber : DS.textSub,
                    fontWeight: active ? 500 : 400,
                    transition: 'all 0.12s',
                  }}
                >
                  {f}
                </button>
              );
            })}
          </div>
        }
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: 14,
        }}
      >
        {visible.map((t) => {
          const tag = primaryTag(t);
          const tagColor = TAG_COLORS[tag] ?? DS.textSub;
          return (
            <Card key={t.id} style={{ padding: 18, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    flexShrink: 0,
                    background: gradientFor(t),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
                  }}
                >
                  <NavIcon type="cpu" color="#fff" size={18} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: DS.text }}>{t.name}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: 10,
                        padding: '2px 7px',
                        borderRadius: 5,
                        background: tagColor + '1F',
                        color: tagColor,
                        fontWeight: 500,
                      }}
                    >
                      {tag}
                    </span>
                    <ModelChip>{t.model}</ModelChip>
                  </div>
                </div>
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: DS.textSub,
                  lineHeight: 1.5,
                  marginBottom: 14,
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {t.description}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 12,
                  borderTop: `1px solid ${DS.border}`,
                  marginTop: 'auto',
                  gap: 10,
                }}
              >
                <span style={{ fontSize: 11, color: DS.textMuted, fontFamily: FONT_MONO }}>
                  temp {t.temperature}
                </span>
                <Button
                  size="sm"
                  style={{ background: DS.amber, color: '#1a1205' }}
                  onClick={() => setInstallTarget(t)}
                >
                  <NavIcon type="plus" color="#1a1205" size={11} /> Install
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {installTarget && (
        <InstallModal
          template={installTarget}
          applications={applications}
          appsLoading={appsLoading}
          onClose={() => setInstallTarget(null)}
          onInstalled={(appId, agentId) => {
            setInstallTarget(null);
            router.push(`/create-agents/applications/${appId}/agents/${agentId}`);
          }}
        />
      )}
    </div>
  );
}

// ── Install Modal ──────────────────────────────────────────────────────────

interface InstallModalProps {
  template: AgentTemplate;
  applications: { id: string; name: string; description: string | null }[];
  appsLoading: boolean;
  onClose: () => void;
  onInstalled: (appId: string, agentId: string) => void;
}

function InstallModal({
  template,
  applications,
  appsLoading,
  onClose,
  onInstalled,
}: InstallModalProps) {
  const [selectedApp, setSelectedApp] = useState<string>('');
  const [installing, setInstalling] = useState(false);

  const handleInstall = async () => {
    if (!selectedApp) {
      toast.error('Select an application');
      return;
    }
    setInstalling(true);
    try {
      const agent = await createAgent(selectedApp, {
        name: template.name,
        description: template.description,
        systemPrompt: template.systemPrompt,
        taskPrompt: template.taskPrompt,
        outputSchema: template.outputSchema,
        model: template.model,
        temperature: template.temperature,
      });
      toast.success(`${template.name} installed`);
      onInstalled(selectedApp, agent.id);
    } catch {
      toast.error(`Failed to install ${template.name}`);
      setInstalling(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(4, 6, 12, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: DS.elevated,
          border: `1px solid ${DS.border}`,
          borderRadius: 12,
          width: '100%',
          maxWidth: 480,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 20px',
            borderBottom: `1px solid ${DS.border}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: DS.text }}>Install Agent</div>
            <div style={{ fontSize: 12, color: DS.textSub, marginTop: 4 }}>
              Select which application to install{' '}
              <span style={{ color: DS.amber, fontWeight: 500 }}>{template.name}</span> into.
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: 4,
              color: DS.textMuted,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <NavIcon type="x" color={DS.textMuted} size={14} />
          </button>
        </div>

        {/* Body */}
        <div
          style={{
            padding: '16px 20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {/* Template summary */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 14px',
              background: DS.surface,
              border: `1px solid ${DS.border}`,
              borderRadius: 9,
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: gradientFor(template),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <NavIcon type="cpu" color="#fff" size={15} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: DS.text }}>{template.name}</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 3 }}>
                <Badge color="indigo" size="xs">
                  {primaryTag(template)}
                </Badge>
                <ModelChip>{template.model}</ModelChip>
              </div>
            </div>
          </div>

          {/* App picker */}
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: DS.textSub,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 8,
              }}
            >
              Select Application
            </div>
            {appsLoading ? (
              <div style={{ padding: 16, textAlign: 'center', color: DS.textMuted, fontSize: 12 }}>
                Loading…
              </div>
            ) : applications.length === 0 ? (
              <div
                style={{
                  padding: 16,
                  textAlign: 'center',
                  color: DS.textMuted,
                  fontSize: 12,
                  background: DS.surface,
                  border: `1px dashed ${DS.border}`,
                  borderRadius: 8,
                }}
              >
                No applications yet. Create one first.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {applications.map((app) => {
                  const active = selectedApp === app.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => setSelectedApp(app.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: `1px solid ${active ? DS.amber + '60' : DS.border}`,
                        background: active ? DS.amber + '12' : DS.surface,
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.12s',
                      }}
                    >
                      <Avatar name={app.name} color={active ? DS.amber : DS.indigo} size={28} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, color: DS.text, fontWeight: 500 }}>
                          {app.name}
                        </div>
                        {app.description && (
                          <div
                            style={{
                              fontSize: 11,
                              color: DS.textMuted,
                              marginTop: 1,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {app.description}
                          </div>
                        )}
                      </div>
                      {active && <NavIcon type="check" color={DS.amber} size={14} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: `1px solid ${DS.border}`,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
          }}
        >
          <Button
            size="sm"
            onClick={onClose}
            style={{ background: 'transparent', border: `1px solid ${DS.border}`, color: DS.textSub }}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleInstall}
            disabled={!selectedApp || installing || applications.length === 0}
            style={{ background: DS.amber, color: '#1a1205' }}
          >
            <NavIcon type={installing ? 'refresh' : 'plus'} color="#1a1205" size={12} />
            {installing ? 'Installing…' : 'Install Agent'}
          </Button>
        </div>
      </div>
    </div>
  );
}
