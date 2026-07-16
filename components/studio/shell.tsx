'use client';

import type { ReactNode } from 'react';
import { DS } from './ds';
import { Sidebar } from './sidebar';
import { Header, type Crumb } from './header';

interface StudioShellProps {
  children: ReactNode;
  crumbs?: Crumb[];
  headerActions?: ReactNode;
  appId?: string;
  appName?: string;
  /** When true, content uses full width with no padding (e.g. playground). */
  bare?: boolean;
}

export function StudioShell({
  children,
  crumbs,
  headerActions,
  appId,
  appName,
  bare = false,
}: StudioShellProps) {
  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        background: DS.bg,
        color: DS.text,
      }}
    >
      <Sidebar appId={appId} appName={appName} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        <Header crumbs={crumbs} actions={headerActions} />
        <main
          className="studio-no-scrollbar"
          style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: bare ? 0 : 28,
            minHeight: 0,
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
