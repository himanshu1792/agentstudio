'use client';

import { useState, type ReactNode } from 'react';
import { DS, FONT_MONO } from './ds';
import { NavIcon } from './icon';

interface CodeBlockProps {
  title?: ReactNode;
  code: string;
  lang?: string;
  action?: ReactNode;
  maxHeight?: number;
}

export function CodeBlock({ title = 'Output', code, action, maxHeight = 360 }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div style={{ border: `1px solid ${DS.border}`, borderRadius: 9, overflow: 'hidden' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '9px 14px',
          background: DS.elevated,
          borderBottom: `1px solid ${DS.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <NavIcon type="terminal" color={DS.textMuted} size={13} />
          <span style={{ fontSize: 12, fontWeight: 500, color: DS.textSub }}>{title}</span>
          {action}
        </div>
        <button
          onClick={copy}
          style={{
            fontSize: 11,
            color: copied ? DS.green : DS.textMuted,
            background: 'none',
            border: `1px solid ${DS.border}`,
            borderRadius: 5,
            padding: '2px 8px',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {copied ? '✓ copied' : 'copy'}
        </button>
      </div>
      <pre
        style={{
          margin: 0,
          padding: '14px 15px',
          background: DS.bg,
          fontSize: 11.5,
          fontFamily: FONT_MONO,
          color: DS.textSub,
          overflowX: 'auto',
          maxHeight,
          lineHeight: 1.7,
          whiteSpace: 'pre',
        }}
      >
        {code}
      </pre>
    </div>
  );
}

interface AgentLogProps {
  messages: { text: string; isError?: boolean }[];
  emptyText?: string;
  maxHeight?: number;
}

export function AgentLog({ messages, emptyText = 'Waiting for pipeline to start…', maxHeight = 220 }: AgentLogProps) {
  return (
    <div style={{ border: `1px solid ${DS.border}`, borderRadius: 9, overflow: 'hidden' }}>
      <div
        style={{
          padding: '9px 14px',
          background: DS.elevated,
          borderBottom: `1px solid ${DS.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 500, color: DS.textSub }}>Agent Log</span>
        <span style={{ fontSize: 11, color: DS.textMuted, fontFamily: FONT_MONO }}>
          {messages.length} lines
        </span>
      </div>
      <div
        style={{
          background: DS.bg,
          padding: '12px 14px',
          maxHeight,
          overflowY: 'auto',
          fontFamily: FONT_MONO,
          fontSize: 11.5,
        }}
      >
        {messages.length === 0 ? (
          <span style={{ color: DS.textMuted }}>{emptyText}</span>
        ) : (
          messages.map((m, i) => (
            <div
              key={i}
              style={{ color: m.isError ? DS.red : DS.textSub, lineHeight: 1.7 }}
            >
              {m.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
