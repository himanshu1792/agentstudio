import type { ReactNode } from 'react';
import {
  StudioShell,
  PageHeader,
  NavIcon,
  NavTabs,
  DS,
  type NavTab,
} from '@/components/studio';

const DEVOPS_TABS: NavTab[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', href: '/devops', exact: true },
  { id: 'create-pipeline', label: 'Create Pipeline', icon: 'zap', href: '/devops/create-pipeline' },
  { id: 'projects', label: 'Projects', icon: 'layers', href: '/devops/projects' },
  { id: 'run-history', label: 'Run History', icon: 'clock', href: '/devops/run-history' },
];

export default function DevOpsLayout({ children }: { children: ReactNode }) {
  return (
    <StudioShell
      crumbs={[
        { label: 'AgentStudio', href: '/' },
        { label: 'Products' },
        { label: 'DevOps Agent' },
      ]}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <PageHeader
          icon={<NavIcon type="globe" color={DS.cyan} size={15} />}
          iconColor={DS.cyan}
          title="DevOps AI Agent"
          subtitle="Pipeline generation · K8s deployment · Monitoring · Auto PR"
        />
        <NavTabs tabs={DEVOPS_TABS} accent={DS.cyan} />
        {children}
      </div>
    </StudioShell>
  );
}
