'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { DS } from './ds';
import { NavIcon, type IconType } from './icon';

export interface NavTab {
  id: string;
  label: ReactNode;
  href: string;
  icon?: IconType;
  /** Match exactly (no prefix matching). Useful for the dashboard/root tab. */
  exact?: boolean;
  /** Additional regex source strings that should also activate this tab.
   *  Strings (not RegExp) so the config is serializable across the
   *  Server → Client Component boundary. Compiled client-side. */
  matchPatterns?: string[];
  /** Regex source strings that, if matched, force this tab inactive.
   *  Useful when a broader prefix tab should yield to a nested one. */
  excludePatterns?: string[];
}

interface NavTabsProps {
  tabs: NavTab[];
  accent?: string;
}

function anyMatches(patterns: string[] | undefined, pathname: string) {
  if (!patterns || patterns.length === 0) return false;
  return patterns.some((src) => {
    try {
      return new RegExp(src).test(pathname);
    } catch {
      return false;
    }
  });
}

function isTabActive(tab: NavTab, pathname: string) {
  if (anyMatches(tab.excludePatterns, pathname)) return false;
  if (anyMatches(tab.matchPatterns, pathname)) return true;
  if (tab.exact) return pathname === tab.href;
  return pathname === tab.href || pathname.startsWith(tab.href + '/');
}

export function NavTabs({ tabs, accent = DS.indigo }: NavTabsProps) {
  const pathname = usePathname();
  return (
    <div
      style={{
        display: 'flex',
        gap: 4,
        marginBottom: 24,
        borderBottom: `1px solid ${DS.border}`,
        overflowX: 'auto',
      }}
    >
      {tabs.map((t) => {
        const active = isTabActive(t, pathname);
        return (
          <Link
            key={t.id}
            href={t.href}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 14px',
              fontSize: 13,
              fontWeight: active ? 500 : 400,
              color: active ? accent : DS.textSub,
              borderBottom: `2px solid ${active ? accent : 'transparent'}`,
              transition: 'color 0.12s, border-color 0.12s',
              marginBottom: -1,
              textDecoration: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {t.icon && <NavIcon type={t.icon} color={active ? accent : DS.textMuted} size={13} />}
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
