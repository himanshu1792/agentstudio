'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { DS, NavIcon, type IconType } from '@/components/studio';

// ─── Tile data ──────────────────────────────────────────────────────────────

interface AgentTile {
  id: string;
  headline: string;
  desc: string;
  color: string;
  icon: IconType;
  features: string[];
  stat: { label: string; value: string };
  href: string;
}

const AGENT_TILES: AgentTile[] = [
  {
    id: 'testing',
    headline: 'Testing Agent',
    desc: 'Describe what to test in plain English. Get Playwright scripts + a ready-to-merge PR in seconds.',
    color: DS.green,
    icon: 'shield',
    features: ['E2E', 'Exploratory', 'Auto PR', 'Multi-Agent'],
    stat: { label: 'scripts\ngenerated', value: '2,481' },
    href: '/testing',
  },
  {
    id: 'devops',
    headline: 'DevOps Agent',
    desc: 'Manage CI/CD pipelines, monitor infrastructure, and trigger deployments with AI-driven control.',
    color: DS.cyan,
    icon: 'globe',
    features: ['Pipeline YAML', 'Auto PR', 'Multi-App', 'Run History'],
    stat: { label: 'deployments\nmanaged', value: '847' },
    href: '/devops',
  },
  {
    id: 'apps',
    headline: 'Custom Agents',
    desc: 'Define prompts, chain agents into orchestrations, expose them as versioned API endpoints.',
    color: DS.amber,
    icon: 'layers',
    features: ['Agent Builder', 'Orchestrations', 'API Endpoints', 'Cost Tracking'],
    stat: { label: 'active\nagents', value: '34' },
    href: '/create-agents',
  },
];

// ─── Tiny sparkline ──────────────────────────────────────────────────────────

function Sparkline({ color }: { color: string }) {
  return (
    <svg width="56" height="20" viewBox="0 0 56 20" fill="none" style={{ display: 'block' }}>
      <path
        d="M1 15 L8 12 L15 14 L22 9 L29 11 L36 6 L43 8 L50 3 L55 5"
        stroke={color}
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Agent card ──────────────────────────────────────────────────────────────

function AgentCard({ tile, onNavigate }: { tile: AgentTile; onNavigate: (href: string) => void }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onClick={() => onNavigate(tile.href)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: DS.elevated,
        border: `1px solid ${hov ? tile.color + '44' : DS.border}`,
        borderRadius: 12,
        padding: '22px 20px',
        cursor: 'pointer',
        transition: 'border-color 0.18s, box-shadow 0.18s, transform 0.18s',
        boxShadow: hov
          ? `0 0 0 1px ${tile.color}22, 0 8px 32px rgba(0,0,0,0.5)`
          : '0 2px 12px rgba(0,0,0,0.3)',
        transform: hov ? 'translateY(-2px)' : 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        minHeight: 0,
      }}
    >
      {/* Top row: icon + active badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 9,
            background: tile.color + '16',
            border: `1px solid ${tile.color}30`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <NavIcon type={tile.icon} color={tile.color} size={15} />
        </div>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: 10.5,
            color: DS.green,
            letterSpacing: '0.02em',
          }}
        >
          <span
            style={{
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: DS.green,
              boxShadow: `0 0 5px ${DS.green}`,
            }}
          />
          active
        </span>
      </div>

      {/* Title + desc */}
      <div>
        <div
          style={{
            fontSize: 15,
            fontWeight: 600,
            color: DS.text,
            marginBottom: 8,
            letterSpacing: '-0.01em',
          }}
        >
          {tile.headline}
        </div>
        <div style={{ fontSize: 12.5, color: DS.textSub, lineHeight: 1.55 }}>{tile.desc}</div>
      </div>

      {/* Feature chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {tile.features.map((f) => (
          <span
            key={f}
            style={{
              fontSize: 10.5,
              padding: '2px 7px',
              borderRadius: 4,
              background: 'rgba(255,255,255,0.04)',
              border: `1px solid ${DS.border}`,
              color: DS.textMuted,
              fontFamily: "'DM Mono', monospace",
            }}
          >
            {f}
          </span>
        ))}
      </div>

      {/* Stat + sparkline + launch */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          paddingTop: 10,
          borderTop: `1px solid ${DS.border}`,
          marginTop: 'auto',
        }}
      >
        <div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: tile.color,
              letterSpacing: '-0.02em',
              lineHeight: 1,
              fontFamily: "'DM Mono', monospace",
            }}
          >
            {tile.stat.value}
          </div>
          <div
            style={{
              fontSize: 10,
              color: DS.textMuted,
              marginTop: 4,
              lineHeight: 1.25,
              whiteSpace: 'pre-line',
            }}
          >
            {tile.stat.label}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <Sparkline color={tile.color} />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 12,
              fontWeight: 500,
              color: hov ? tile.color : DS.textSub,
              transition: 'color 0.15s',
            }}
          >
            Launch
            <div
              style={{
                transform: hov ? 'translateX(3px)' : 'none',
                transition: 'transform 0.15s',
                display: 'flex',
              }}
            >
              <NavIcon type="arrow" color={hov ? tile.color : DS.textMuted} size={12} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Quick link pill ─────────────────────────────────────────────────────────

function QuickPill({
  icon,
  label,
  href,
  onNavigate,
}: {
  icon: IconType;
  label: string;
  href: string;
  onNavigate: (href: string) => void;
}) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={() => onNavigate(href)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        padding: '7px 14px',
        borderRadius: 8,
        background: hov ? 'rgba(255,255,255,0.04)' : 'transparent',
        border: `1px solid ${DS.border}`,
        color: DS.textSub,
        fontSize: 12.5,
        cursor: 'pointer',
        transition: 'all 0.12s',
        fontFamily: 'inherit',
      }}
    >
      <NavIcon type={icon} color={DS.textMuted} size={13} />
      {label}
    </button>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function AgentStudioLanding() {
  const router = useRouter();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: DS.bg,
        color: DS.text,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle grid background */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage: `linear-gradient(${DS.border} 1px, transparent 1px), linear-gradient(90deg, ${DS.border} 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
          opacity: 0.35,
        }}
      />

      {/* Top strip: brand + breadcrumb label */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '18px 32px',
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          borderBottom: `1px solid ${DS.border}55`,
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: DS.textMuted,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            fontWeight: 500,
          }}
        >
          Select a product to get started
        </div>
      </div>

      {/* Main content — two columns */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)',
          gap: 48,
          padding: '56px 48px',
          maxWidth: 1400,
          margin: '0 auto',
          width: '100%',
          alignItems: 'center',
        }}
      >
        {/* Left: Hero */}
        <div style={{ maxWidth: 520 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 40 }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 16,
                background: `linear-gradient(135deg, ${DS.amber}, oklch(0.62 0.18 30))`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <NavIcon type="sparkles" color="#fff" size={24} />
            </div>
            <span style={{ fontSize: 22, fontWeight: 700, color: DS.text, letterSpacing: '-0.01em' }}>
              AgentStudio
            </span>
          </div>
          <h1
            style={{
              fontSize: 'clamp(40px, 4.6vw, 64px)',
              fontWeight: 700,
              color: DS.text,
              margin: 0,
              lineHeight: 1.05,
              letterSpacing: '-0.035em',
            }}
          >
            Build &<br />
            orchestrate<br />
            <span style={{ color: DS.textSub, fontWeight: 400 }}>intelligent agents</span>
          </h1>

          <p
            style={{
              fontSize: 14.5,
              color: DS.textSub,
              marginTop: 22,
              maxWidth: 460,
              lineHeight: 1.65,
            }}
          >
            A unified platform for AI agents that automate your software lifecycle — from commit
            to production.
          </p>

          {/* Stats row */}
          <div style={{ display: 'flex', gap: 32, marginTop: 36 }}>
            <HeroStat value="99.2%"  label="uptime"       color={DS.amber}  />
            <HeroStat value="3,328"  label="executions"   color={DS.indigo} />
            <HeroStat value="118ms"  label="avg latency"  color={DS.amber}  />
          </div>

          {/* Status + version line */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 56,
              paddingTop: 20,
              borderTop: `1px solid ${DS.border}`,
              maxWidth: 460,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: DS.textMuted }}>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: DS.green,
                  boxShadow: `0 0 8px ${DS.green}`,
                }}
              />
              All systems operational
            </div>
            <span
              style={{
                fontSize: 11,
                color: DS.textMuted,
                fontFamily: "'DM Mono', monospace",
              }}
            >
              v1.0
            </span>
          </div>
        </div>

        {/* Right: Cards + quick pills */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 14,
              alignItems: 'stretch',
            }}
          >
            {AGENT_TILES.map((tile) => (
              <AgentCard key={tile.id} tile={tile} onNavigate={router.push} />
            ))}
          </div>

          {/* Quick access pills */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            <QuickPill
              icon="play"
              label="Playground"
              href="/create-agents"
              onNavigate={router.push}
            />
            <QuickPill
              icon="store"
              label="Marketplace"
              href="/create-agents"
              onNavigate={router.push}
            />
            <QuickPill
              icon="credit-card"
              label="Billing"
              href="/create-agents"
              onNavigate={router.push}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroStat({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 700,
          color,
          letterSpacing: '-0.02em',
          lineHeight: 1,
          fontFamily: "'DM Mono', monospace",
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 10.5,
          color: DS.textMuted,
          marginTop: 6,
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          fontWeight: 500,
        }}
      >
        {label}
      </div>
    </div>
  );
}
