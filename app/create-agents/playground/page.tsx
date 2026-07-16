'use client';

import { useEffect, useMemo, useState } from 'react';
import { useApplications } from '@/hooks/use-applications';
import { useAgents, type Agent } from '@/hooks/use-agents';
import { useOrchestrations, type Orchestration } from '@/hooks/use-orchestrations';
import {
  usePlayground,
  type PlaygroundResult,
  type PlaygroundAgentResult,
  type PlaygroundOrchestrationResult,
} from '@/hooks/use-playground';
import {
  DS,
  FONT_MONO,
  Badge,
  Button,
  Card,
  SectionHeader,
  EmptyState,
  NavIcon,
  inputStyle,
} from '@/components/studio';
import { toast } from 'sonner';

function isAgentResult(r: PlaygroundResult): r is PlaygroundAgentResult {
  return 'executionId' in r && 'model' in r;
}

function isOrchestrationResult(r: PlaygroundResult): r is PlaygroundOrchestrationResult {
  return 'steps' in r && 'orchestrationRunId' in r;
}

const selectStyle: React.CSSProperties = {
  background: DS.elevated,
  border: `1px solid ${DS.border}`,
  borderRadius: 7,
  color: DS.text,
  padding: '8px 12px',
  fontSize: 13,
  cursor: 'pointer',
  minWidth: 220,
  outline: 'none',
  width: '100%',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 11,
  fontWeight: 600,
  color: DS.text,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: 8,
};

function StatChip({
  label,
  value,
  color = DS.textSub,
}: {
  label?: string;
  value: React.ReactNode;
  color?: string;
}) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 10px',
        borderRadius: 6,
        fontSize: 11,
        background: DS.elevated,
        border: `1px solid ${DS.border}`,
        color,
        fontFamily: FONT_MONO,
      }}
    >
      {label && <span style={{ color: DS.textMuted }}>{label}</span>}
      {value}
    </span>
  );
}

export default function PlaygroundPage() {
  const { applications, isLoading: appsLoading } = useApplications();

  const [selectedApp, setSelectedApp] = useState<string>('');
  const [type, setType] = useState<'agent' | 'orchestration'>('agent');
  const [targetId, setTargetId] = useState('');
  const [payload, setPayload] = useState('{\n  "message": "Hello"\n}');
  const [result, setResult] = useState<PlaygroundResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedApp && applications.length > 0) {
      setSelectedApp(applications[0].id);
    }
  }, [applications, selectedApp]);

  const { agents } = useAgents(selectedApp);
  const { orchestrations } = useOrchestrations(selectedApp);
  const { run, isRunning, history } = usePlayground();

  const targets: (Agent | Orchestration)[] = useMemo(
    () => (type === 'agent' ? agents : orchestrations),
    [type, agents, orchestrations]
  );
  const selectedTarget = targets.find((t) => t.id === targetId);
  const selectedAgent = type === 'agent' && selectedTarget ? (selectedTarget as Agent) : null;
  const placeholders = selectedAgent?.promptPlaceholders ?? [];

  // Reset target when app or type changes
  useEffect(() => {
    setTargetId('');
    setResult(null);
    setError(null);
  }, [selectedApp, type]);

  const handleTargetChange = (id: string) => {
    setTargetId(id);
    if (type === 'agent') {
      const agent = agents.find((a) => a.id === id);
      if (agent?.promptPlaceholders && agent.promptPlaceholders.length > 0) {
        const template: Record<string, string> = {};
        for (const p of agent.promptPlaceholders) template[p] = '';
        setPayload(JSON.stringify(template, null, 2));
      }
    }
  };

  const handleRun = async () => {
    if (!targetId) {
      toast.error(`Select ${type === 'agent' ? 'an agent' : 'an orchestration'}`);
      return;
    }

    let parsedPayload: Record<string, unknown>;
    try {
      parsedPayload = JSON.parse(payload);
    } catch {
      toast.error('Invalid JSON payload');
      return;
    }

    setResult(null);
    setError(null);

    try {
      const res = await run({
        type,
        targetId,
        targetName: selectedTarget?.name ?? 'Unknown',
        payload: parsedPayload,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Execution failed');
    }
  };

  if (appsLoading) {
    return (
      <Card style={{ padding: 20 }}>
        <div style={{ padding: 32, textAlign: 'center', color: DS.textMuted, fontSize: 13 }}>
          Loading…
        </div>
      </Card>
    );
  }

  if (applications.length === 0) {
    return (
      <Card style={{ padding: 20 }}>
        <EmptyState
          icon={<NavIcon type="play" color={DS.green} size={22} />}
          title="No applications yet"
          desc="Create an application with agents or orchestrations to use the playground."
        />
      </Card>
    );
  }

  return (
    <div>
      <SectionHeader
        title="Playground"
        subtitle="Test agents and orchestrations interactively."
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Left: configuration */}
        <Card style={{ padding: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Application */}
            <div>
              <label style={labelStyle}>Application</label>
              <select
                value={selectedApp}
                onChange={(e) => setSelectedApp(e.target.value)}
                style={selectStyle}
              >
                {applications.map((a) => (
                  <option
                    key={a.id}
                    value={a.id}
                    style={{ background: DS.elevated, color: DS.text }}
                  >
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Type */}
            <div>
              <label style={labelStyle}>Type</label>
              <div style={{ display: 'flex', gap: 6 }}>
                {(['agent', 'orchestration'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: 7,
                      fontSize: 13,
                      cursor: 'pointer',
                      textTransform: 'capitalize',
                      border: `1px solid ${type === t ? DS.indigo + '60' : DS.border}`,
                      background: type === t ? DS.indigo + '14' : DS.elevated,
                      color: type === t ? DS.indigo : DS.textSub,
                      transition: 'all 0.12s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    <NavIcon
                      type={t === 'agent' ? 'cpu' : 'git-branch'}
                      color={type === t ? DS.indigo : DS.textMuted}
                      size={12}
                    />
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Target */}
            <div>
              <label style={labelStyle}>
                {type === 'agent' ? 'Agent' : 'Orchestration'}
              </label>
              <select
                value={targetId}
                onChange={(e) => handleTargetChange(e.target.value)}
                style={selectStyle}
                disabled={targets.length === 0}
              >
                <option value="">
                  {targets.length === 0
                    ? `No ${type}s in this application`
                    : `Select ${type}…`}
                </option>
                {targets.map((t) => (
                  <option
                    key={t.id}
                    value={t.id}
                    style={{ background: DS.elevated, color: DS.text }}
                  >
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Placeholders */}
            {placeholders.length > 0 && (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: `1px dashed ${DS.indigo}50`,
                  background: DS.indigo + '0D',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                    color: DS.indigo,
                    fontWeight: 500,
                    marginBottom: 6,
                  }}
                >
                  <NavIcon type="code" color={DS.indigo} size={12} />
                  Required placeholders
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {placeholders.map((p) => (
                    <code
                      key={p}
                      style={{
                        padding: '2px 8px',
                        borderRadius: 5,
                        fontSize: 11,
                        fontFamily: FONT_MONO,
                        background: DS.surface,
                        border: `1px solid ${DS.border}`,
                        color: DS.text,
                      }}
                    >
                      {`{${p}}`}
                    </code>
                  ))}
                </div>
                <div style={{ fontSize: 11, color: DS.textMuted, marginTop: 8 }}>
                  Include these keys in your payload.
                </div>
              </div>
            )}

            {/* Payload */}
            <div>
              <label style={labelStyle}>Payload (JSON)</label>
              <textarea
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                rows={7}
                style={{
                  ...inputStyle,
                  fontFamily: FONT_MONO,
                  fontSize: 12,
                  resize: 'vertical',
                  minHeight: 140,
                }}
              />
            </div>

            <Button
              onClick={handleRun}
              disabled={isRunning || !targetId}
              style={{ background: DS.green, justifyContent: 'center' }}
            >
              <NavIcon type={isRunning ? 'refresh' : 'play'} color="#fff" size={12} />
              {isRunning ? 'Running…' : 'Run'}
            </Button>
          </div>
        </Card>

        {/* Right: response */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {error && (
            <Card style={{ padding: 18, border: `1px solid ${DS.red}55`, background: DS.red + '0D' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: DS.red,
                  fontSize: 13,
                  fontWeight: 500,
                  marginBottom: 8,
                }}
              >
                <NavIcon type="x" color={DS.red} size={12} />
                Error
              </div>
              <pre
                style={{
                  fontSize: 12,
                  fontFamily: FONT_MONO,
                  color: DS.red,
                  whiteSpace: 'pre-wrap',
                  margin: 0,
                }}
              >
                {error}
              </pre>
            </Card>
          )}

          {result && (
            <Card style={{ padding: 18 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <NavIcon type="check" color={DS.green} size={13} />
                <span style={{ fontSize: 13, fontWeight: 500, color: DS.text }}>Response</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                <Badge color="green" dot>
                  success
                </Badge>
                {isAgentResult(result) && (
                  <>
                    <StatChip value={result.model} />
                    <StatChip label="time" value={`${result.durationMs}ms`} />
                    <StatChip label="tokens" value={result.tokensUsed.total} />
                    <StatChip label="cost" value={result.estimatedCost} color={DS.amber} />
                  </>
                )}
                {isOrchestrationResult(result) && (
                  <>
                    <StatChip label="time" value={`${result.totalDurationMs}ms`} />
                    <StatChip label="steps" value={result.steps.length} />
                    <StatChip label="cost" value={result.estimatedCost} color={DS.amber} />
                  </>
                )}
              </div>

              {isAgentResult(result) && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 10,
                    marginBottom: 14,
                    padding: '10px 12px',
                    borderRadius: 7,
                    background: DS.elevated,
                    border: `1px solid ${DS.border}`,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 10, color: DS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Prompt
                    </div>
                    <div style={{ fontSize: 14, fontFamily: FONT_MONO, color: DS.text, marginTop: 2 }}>
                      {result.tokensUsed.prompt}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: DS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Completion
                    </div>
                    <div style={{ fontSize: 14, fontFamily: FONT_MONO, color: DS.text, marginTop: 2 }}>
                      {result.tokensUsed.completion}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 10, color: DS.textMuted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Total
                    </div>
                    <div style={{ fontSize: 14, fontFamily: FONT_MONO, color: DS.text, marginTop: 2 }}>
                      {result.tokensUsed.total}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div style={{ ...labelStyle, marginBottom: 6 }}>Output</div>
                <pre
                  style={{
                    fontSize: 12,
                    fontFamily: FONT_MONO,
                    color: DS.text,
                    background: DS.surface,
                    border: `1px solid ${DS.border}`,
                    borderRadius: 7,
                    padding: 12,
                    margin: 0,
                    maxHeight: 260,
                    overflow: 'auto',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {JSON.stringify(result.result, null, 2)}
                </pre>
              </div>

              {isOrchestrationResult(result) && result.steps.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ ...labelStyle, marginBottom: 8 }}>Step breakdown</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {result.steps.map((step, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 7,
                          background: DS.elevated,
                          border: `1px solid ${DS.border}`,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 6,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Badge color="indigo" size="xs">
                              Step {step.stepOrder}
                            </Badge>
                            <span style={{ fontSize: 13, fontWeight: 500, color: DS.text }}>
                              {step.agent}
                            </span>
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              gap: 6,
                              fontSize: 11,
                              color: DS.textMuted,
                              alignItems: 'center',
                            }}
                          >
                            <Badge color={step.status === 'completed' ? 'green' : 'red'} size="xs">
                              {step.status}
                            </Badge>
                            <span style={{ fontFamily: FONT_MONO }}>{step.tokensUsed}t</span>
                            <span style={{ fontFamily: FONT_MONO }}>{step.durationMs}ms</span>
                          </div>
                        </div>
                        <details style={{ fontSize: 11, color: DS.textSub }}>
                          <summary style={{ cursor: 'pointer' }}>Output</summary>
                          <pre
                            style={{
                              marginTop: 6,
                              padding: 8,
                              background: DS.surface,
                              border: `1px solid ${DS.border}`,
                              borderRadius: 6,
                              fontFamily: FONT_MONO,
                              fontSize: 11,
                              maxHeight: 140,
                              overflow: 'auto',
                              color: DS.text,
                              whiteSpace: 'pre-wrap',
                            }}
                          >
                            {JSON.stringify(step.output, null, 2)}
                          </pre>
                        </details>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}

          {!result && !error && (
            <Card>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '40px 20px',
                  color: DS.textMuted,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: DS.green + '18',
                    border: `1px solid ${DS.green}30`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                  }}
                >
                  <NavIcon type="play" color={DS.green} size={18} />
                </div>
                <div style={{ fontSize: 13, color: DS.text, fontWeight: 500 }}>
                  Run an agent or orchestration to see results
                </div>
                <div style={{ fontSize: 12, color: DS.textMuted, marginTop: 4 }}>
                  Configure your target and payload, then hit Run
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Run History */}
      {history.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <SectionHeader title="Recent Runs" />
          <Card style={{ padding: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {history.map((entry) => {
                const entryCost =
                  entry.result && 'estimatedCost' in entry.result
                    ? (entry.result as PlaygroundAgentResult | PlaygroundOrchestrationResult)
                        .estimatedCost
                    : '—';
                return (
                  <div
                    key={entry.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '90px 100px 1fr 90px 80px 70px',
                      gap: 10,
                      alignItems: 'center',
                      padding: '10px 14px',
                      borderBottom: `1px solid ${DS.border}`,
                      fontSize: 12,
                    }}
                  >
                    <span style={{ color: DS.textMuted, fontFamily: FONT_MONO }}>
                      {entry.timestamp.toLocaleTimeString()}
                    </span>
                    <Badge color={entry.type === 'agent' ? 'indigo' : 'cyan'} size="xs">
                      {entry.type}
                    </Badge>
                    <span style={{ color: DS.text }}>{entry.targetName}</span>
                    <Badge color={entry.error ? 'red' : 'green'} size="xs">
                      {entry.error ? 'failed' : 'success'}
                    </Badge>
                    <span style={{ fontFamily: FONT_MONO, color: DS.amber }}>{entryCost}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setType(entry.type);
                        setTargetId(entry.targetId);
                        setPayload(JSON.stringify(entry.payload, null, 2));
                        if (entry.result) setResult(entry.result);
                        if (entry.error) setError(entry.error);
                      }}
                      style={{
                        background: 'transparent',
                        border: `1px solid ${DS.border}`,
                        borderRadius: 6,
                        padding: '4px 10px',
                        color: DS.textSub,
                        fontSize: 11,
                        cursor: 'pointer',
                      }}
                    >
                      Replay
                    </button>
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
