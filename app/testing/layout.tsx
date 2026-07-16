import type { ReactNode } from 'react';
import {
  StudioShell,
  PageHeader,
  NavIcon,
  NavTabs,
  DS,
  type NavTab,
} from '@/components/studio';

const TESTING_TABS: NavTab[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', href: '/testing', exact: true },
  { id: 'e2e', label: 'Exploratory', icon: 'shield', href: '/testing/regression-testing' },
  { id: 'exploratory', label: 'E2E Testing', icon: 'eye', href: '/testing/smoke-testing' },
  { id: 'run-history', label: 'Run History', icon: 'clock', href: '/testing/run-history' },
  { id: 'applications', label: 'Applications', icon: 'layers', href: '/testing/applications' },
];

export default function TestingLayout({ children }: { children: ReactNode }) {
  return (
    <StudioShell
      crumbs={[
        { label: 'AgentStudio', href: '/' },
        { label: 'Products' },
        { label: 'AI Testing' },
      ]}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <PageHeader
          icon={<NavIcon type="shield" color={DS.green} size={15} />}
          iconColor={DS.green}
          title="AI Testing Agent"
          subtitle="Playwright script generation · Auto PR · Multi-agent pipeline"
        />
        <NavTabs tabs={TESTING_TABS} accent={DS.green} />
        {children}
      </div>
    </StudioShell>
  );
}
