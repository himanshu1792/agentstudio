'use client';

import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { DS } from './ds';
import { NavIcon } from './icon';
import { Avatar } from './primitives';

export interface Crumb {
  label: ReactNode;
  href?: string;
}

interface HeaderProps {
  /** Breadcrumb trail; last crumb is shown as "current". */
  crumbs?: Crumb[];
  /** Optional right-side controls (replaces default bell + avatar). */
  actions?: ReactNode;
}

export function Header({ crumbs, actions }: HeaderProps) {
  const trail: Crumb[] = crumbs ?? [{ label: 'AgentStudio', href: '/' }];

  return (
    <div
      style={{
        height: 52,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        borderBottom: `1px solid ${DS.border}`,
        background: DS.surface,
        flexShrink: 0,
      }}
    >
      {/* Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, minWidth: 0 }}>
        {trail.map((c, i) => {
          const isLast = i === trail.length - 1;
          return (
            <Fragment key={i}>
              {i > 0 && <span style={{ color: DS.textMuted, margin: '0 2px' }}>/</span>}
              {c.href && !isLast ? (
                <Link
                  href={c.href}
                  style={{
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    color: DS.textSub,
                    fontSize: 13,
                    padding: '2px 5px',
                    borderRadius: 5,
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                    transition: 'color 0.1s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = DS.text)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = DS.textSub)}
                >
                  {c.label}
                </Link>
              ) : (
                <span
                  style={{
                    color: isLast ? DS.text : DS.textSub,
                    fontWeight: isLast ? 500 : 400,
                    padding: '2px 5px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {c.label}
                </span>
              )}
            </Fragment>
          );
        })}
      </div>

      {/* Right actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {actions ?? (
          <>
            <button
              type="button"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: DS.textMuted,
                padding: 6,
                borderRadius: 7,
                display: 'flex',
                alignItems: 'center',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}
            >
              <NavIcon type="bell" color={DS.textMuted} size={15} />
            </button>
            <Avatar name="U" color={DS.indigo} size={28} />
          </>
        )}
      </div>
    </div>
  );
}
