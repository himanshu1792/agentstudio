'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Bot,
  GitBranch,
  Play,
  Receipt,
  Settings,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';
import { useState, useRef, useCallback, useEffect } from 'react';

interface SidebarProps {
  appId?: string;
  appName?: string;
}

const iconColors: Record<string, { bg: string; text: string; glow: string }> = {
  Dashboard:      { bg: 'bg-blue-500/10',    text: 'text-blue-400',    glow: 'rgba(59,130,246,0.3)'  },
  Agents:         { bg: 'bg-emerald-500/10',  text: 'text-emerald-400', glow: 'rgba(16,185,129,0.3)'  },
  Orchestrations: { bg: 'bg-amber-500/10',    text: 'text-amber-400',   glow: 'rgba(245,158,11,0.3)'  },
  Playground:     { bg: 'bg-violet-500/10',   text: 'text-violet-400',  glow: 'rgba(139,92,246,0.3)'  },
  Marketplace:    { bg: 'bg-cyan-500/10',     text: 'text-cyan-400',    glow: 'rgba(6,182,212,0.3)'   },
  Billing:        { bg: 'bg-rose-500/10',     text: 'text-rose-400',    glow: 'rgba(244,63,94,0.3)'   },
  Applications:   { bg: 'bg-indigo-500/10',   text: 'text-indigo-400',  glow: 'rgba(99,102,241,0.3)'  },
  'Model Pricing':{ bg: 'bg-slate-500/10',    text: 'text-slate-400',   glow: 'rgba(100,116,139,0.3)' },
};

export function Sidebar({ appId, appName }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  const globalLinks = [
    { href: '/create-agents', label: 'Applications', icon: LayoutDashboard },
    { href: '/create-agents/settings/model-pricing', label: 'Model Pricing', icon: Settings },
  ];

  const appLinks = appId
    ? [
        { href: `/create-agents/applications/${appId}`, label: 'Dashboard', icon: LayoutDashboard },
        { href: `/create-agents/applications/${appId}/agents`, label: 'Agents', icon: Bot },
        { href: `/create-agents/applications/${appId}/orchestrations`, label: 'Orchestrations', icon: GitBranch },
        { href: `/create-agents/applications/${appId}/playground`, label: 'Playground', icon: Play },
        { href: `/create-agents/applications/${appId}/marketplace`, label: 'Marketplace', icon: Store },
        { href: `/create-agents/applications/${appId}/billing`, label: 'Billing', icon: Receipt },
      ]
    : [];

  const isActive = (href: string) => {
    if (href === '/create-agents') return pathname === '/create-agents';
    if (appId && href === `/create-agents/applications/${appId}`) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  // Subtle 3D tilt on sidebar hover
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const el = sidebarRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const y = (e.clientY - rect.top) / rect.height;
      const rx = (y - 0.5) * -1.5;
      el.style.transform = `perspective(1200px) rotateX(${rx}deg)`;
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    if (sidebarRef.current) {
      sidebarRef.current.style.transform = 'perspective(1200px) rotateX(0deg)';
    }
  }, []);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const renderLink = (link: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }) => {
    const active = isActive(link.href);
    const colors = iconColors[link.label] ?? { bg: 'bg-gray-500/10', text: 'text-gray-400', glow: 'rgba(156,163,175,0.3)' };
    return (
      <Link
        key={link.href}
        href={link.href}
        className={cn(
          'group/nav relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
          active
            ? 'ab-nav-active text-white'
            : 'text-white/65 hover:text-white hover:bg-white/[0.06] hover:translate-x-0.5 hover:shadow-sm active:scale-[0.98]'
        )}
        title={collapsed ? link.label : undefined}
      >
        <div
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg shrink-0 transition-all duration-200',
            active
              ? 'ab-icon-active bg-white/20 shadow-lg backdrop-blur-sm'
              : cn(colors.bg, colors.text, 'group-hover/nav:scale-110 group-hover/nav:bg-white/10')
          )}
          style={active ? { boxShadow: `0 0 15px ${colors.glow}` } : undefined}
        >
          <link.icon className={cn('h-4 w-4', active && 'text-white')} />
        </div>
        {!collapsed && <span className="transition-colors duration-150">{link.label}</span>}
        {active && !collapsed && (
          <span className="ml-auto h-2 w-2 rounded-full bg-white ab-active-dot shadow-[0_0_6px_rgba(255,255,255,0.5)]" />
        )}
      </Link>
    );
  };

  return (
    <aside
      className={cn(
        'ab-sidebar relative flex h-screen flex-col transition-all duration-300',
        collapsed ? 'w-[72px]' : 'w-64'
      )}
    >
      {/* Gradient background with depth */}
      <div className="absolute inset-0 ab-sidebar-bg rounded-r-2xl" />

      {/* Noise texture overlay */}
      <div className="absolute inset-0 rounded-r-2xl opacity-[0.03]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.5\'/%3E%3C/svg%3E")' }}
      />

      {/* Glassmorphism inner border */}
      <div className="absolute inset-0 rounded-r-2xl border border-white/[0.08] pointer-events-none" />

      {/* Brand header — click toggles sidebar */}
      <div
        ref={sidebarRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative z-10 flex h-16 items-center px-4"
        style={{ transformStyle: 'preserve-3d', transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 text-lg font-bold tracking-tight text-white group cursor-pointer w-full"
        >
          <div className="ab-brand-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 shadow-lg shadow-orange-500/25 transition-transform duration-200 group-hover:scale-105">
            <Sparkles className="h-5 w-5 text-white drop-shadow-sm" />
          </div>
          {!collapsed && (
            <div className="flex flex-col text-left">
              <span className="leading-tight">Agent Builder</span>
              <span className="text-[10px] font-medium text-white/40 tracking-widest uppercase">Studio</span>
            </div>
          )}
        </button>
      </div>

      {/* Separator */}
      <div className="relative z-10 mx-4 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Navigation */}
      <nav className="relative z-10 flex-1 space-y-1 overflow-y-auto px-3 py-3 ab-sidebar-scrollbar">
        {/* Global */}
        {!collapsed && (
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-white/30">
            Navigation
          </p>
        )}
        {globalLinks.map(renderLink)}

        {/* App-scoped */}
        {appLinks.length > 0 && (
          <>
            <div className="my-3 mx-1 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            {!collapsed && appName && (
              <div className="mb-2 px-3 flex items-center gap-2">
                <Zap className="h-3 w-3 text-amber-400/60" />
                <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-white/50 truncate">
                  {appName}
                </p>
              </div>
            )}
            {appLinks.map(renderLink)}
          </>
        )}
      </nav>

      {/* Bottom glow accent */}
      <div className="relative z-10 p-3">
        <div className="ab-sidebar-bottom-card rounded-xl bg-white/[0.04] border border-white/[0.06] p-3">
          {!collapsed ? (
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400/20 to-orange-500/20">
                <Zap className="h-3.5 w-3.5 text-amber-400" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-white/70 truncate">Powered by AI</p>
                <p className="text-[10px] text-white/30">AgentStudio v2.0</p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <Zap className="h-4 w-4 text-amber-400/60" />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
