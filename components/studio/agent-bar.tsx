'use client';

import { Fragment } from 'react';
import { DS } from './ds';
import { NavIcon } from './icon';

export type AgentBarStatus = 'idle' | 'pending' | 'active' | 'complete' | 'completed' | 'failed' | 'error';

export interface AgentBarStep {
  key: string;
  label: string;
  status: AgentBarStatus;
}

function normalize(s: AgentBarStatus): 'idle' | 'active' | 'completed' | 'error' {
  if (s === 'pending' || s === 'idle') return 'idle';
  if (s === 'active') return 'active';
  if (s === 'complete' || s === 'completed') return 'completed';
  return 'error';
}

export function AgentBar({ steps }: { steps: AgentBarStep[] }) {
  const style = {
    idle: { bg: DS.elevated, color: DS.textMuted, border: DS.border },
    active: { bg: DS.amber + '22', color: DS.amber, border: DS.amber + '40' },
    completed: { bg: DS.green + '22', color: DS.green, border: DS.green + '40' },
    error: { bg: DS.red + '22', color: DS.red, border: DS.red + '40' },
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
      {steps.map((ag, i) => {
        const n = normalize(ag.status);
        const s = style[n];
        return (
          <Fragment key={ag.key}>
            {i > 0 && (
              <div
                style={{
                  height: 2,
                  width: 20,
                  background:
                    normalize(steps[i - 1].status) !== 'idle' ? DS.green + '60' : DS.border,
                  borderRadius: 1,
                  flexShrink: 0,
                }}
              />
            )}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 10px',
                borderRadius: 20,
                background: s.bg,
                border: `1px solid ${s.border}`,
                fontSize: 11,
                fontWeight: 500,
                color: s.color,
                animation: n === 'active' ? 'pulse 1.5s infinite' : 'none',
              }}
            >
              {n === 'completed' && <NavIcon type="check" color={s.color} size={11} />}
              {n === 'active' && (
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: s.color,
                    animation: 'pulse 1s infinite',
                    display: 'inline-block',
                  }}
                />
              )}
              {n === 'error' && <NavIcon type="x" color={s.color} size={11} />}
              {ag.label}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
