'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { DS } from './ds';
import { NavIcon, type IconType } from './icon';
import { Avatar } from './primitives';

interface NavItem {
  id: string;
  label: string;
  icon: IconType;
  href: string;
}

interface NavSection {
  label: string | null;
  items: NavItem[];
}

const ICON_COLORS: Record<string, string> = {
  home: DS.textSub,
  testing: DS.green,
  devops: DS.cyan,
  'agent-builder': DS.amber,
  pricing: DS.textSub,
  billing: DS.red,
};

function isItemActive(href: string, pathname: string) {
  if (href === '/') return pathname === '/';
  if (href === '/create-agents') {
    return pathname === '/create-agents' || pathname.startsWith('/create-agents/');
  }
  return pathname === href || pathname.startsWith(href + '/');
}

interface SidebarProps {
  appId?: string;
  appName?: string;
  extraSections?: NavSection[];
}

export function Sidebar({ extraSections }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const homeSection: NavSection = {
    label: null,
    items: [{ id: 'home', label: 'Home', icon: 'grid', href: '/' }],
  };

  const productsSection: NavSection = {
    label: 'Products',
    items: [
      { id: 'testing', label: 'Testing Agent', icon: 'shield', href: '/testing' },
      // { id: 'devops', label: 'DevOps Agent', icon: 'globe', href: '/devops' },
      // { id: 'agent-builder', label: 'Agent Builder', icon: 'cpu', href: '/create-agents' },
    ],
  };

  const settingsSection: NavSection = {
    label: 'Settings',
    items: [
      { id: 'pricing', label: 'Model Pricing', icon: 'dollar', href: '/model-pricing' },
      { id: 'billing', label: 'Billing', icon: 'credit-card', href: '/billing' },
    ],
  };

  const allSections: NavSection[] = [
    homeSection,
    productsSection,
    ...(extraSections ?? []),
    settingsSection,
  ];

  return (
    <aside
      style={{
        width: collapsed ? 60 : 240,
        minWidth: collapsed ? 60 : 240,
        height: '100vh',
        background: DS.surface,
        borderRight: `1px solid ${DS.border}`,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.2s ease, min-width 0.2s ease',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {/* Brand */}
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 16px',
          borderBottom: `1px solid ${DS.border}`,
          flexShrink: 0,
        }}
      >
        {collapsed ? (
          <button
            onClick={() => setCollapsed(false)}
            title="Expand sidebar"
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              flexShrink: 0,
              background: `linear-gradient(135deg, ${DS.amber}, oklch(0.62 0.18 30))`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <NavIcon type="sparkles" color="#fff" size={14} />
          </button>
        ) : (
          <>
            <Link
              href="/"
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                flexShrink: 0,
                background: `linear-gradient(135deg, ${DS.amber}, oklch(0.62 0.18 30))`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textDecoration: 'none',
              }}
            >
              <NavIcon type="sparkles" color="#fff" size={14} />
            </Link>
            <Link href="/" style={{ textDecoration: 'none' }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: DS.text,
                  letterSpacing: '-0.01em',
                  lineHeight: 1,
                }}
              >
                AgentStudio
              </div>
            </Link>
            <button
              onClick={() => setCollapsed(true)}
              style={{
                marginLeft: 'auto',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: DS.textMuted,
                display: 'flex',
                padding: 4,
              }}
              title="Collapse sidebar"
            >
              <NavIcon type="menu" color={DS.textMuted} size={13} />
            </button>
          </>
        )}
      </div>

      {/* Nav */}
      <nav
        className="studio-no-scrollbar"
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '10px 10px',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {allSections.map((section, si) => (
          <div key={si} style={{ marginBottom: 6 }}>
            {section.label && !collapsed && (
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: DS.textMuted,
                  padding: '12px 10px 6px',
                }}
              >
                {section.label}
              </div>
            )}
            {section.items.map((item) => {
              const active = isItemActive(item.href, pathname);
              const color = ICON_COLORS[item.id] ?? DS.textSub;
              return (
                <Link
                  key={item.id + item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: collapsed ? 8 : '8px 10px',
                    borderRadius: 8,
                    border: 'none',
                    cursor: 'pointer',
                    background: active ? color + '14' : 'transparent',
                    color: active ? color : DS.textSub,
                    fontSize: 13,
                    fontWeight: active ? 500 : 400,
                    textAlign: 'left',
                    marginBottom: 2,
                    transition: 'background 0.1s, color 0.1s',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                  }}
                  onMouseLeave={(e) => {
                    if (!active) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <NavIcon type={item.icon} color={active ? color : DS.textMuted} size={15} />
                  </div>
                  {!collapsed && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
                  {!collapsed && active && (
                    <span
                      style={{
                        marginLeft: 'auto',
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: color,
                        flexShrink: 0,
                        boxShadow: `0 0 6px ${color}`,
                      }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom user row */}
      <div style={{ borderTop: `1px solid ${DS.border}`, padding: '12px 12px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px', borderRadius: 7 }}>
          <Avatar name="A" color={DS.indigo} size={30} />
          {!collapsed && (
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: DS.text,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                admin@acme.com
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: DS.textMuted,
                  marginTop: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                Pro Plan
                <span style={{ color: DS.border }}>·</span>
                <span style={{ color: DS.green }}>Active</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
