import type { ReactNode } from 'react';
import '@/app/create-agents/agent-builder.css';
import {
  StudioShell,
  PageHeader,
  NavIcon,
  NavTabs,
  DS,
  type NavTab,
} from '@/components/studio';

// Regex source strings (not RegExp) so this config is serializable when
// it flows from this Server Component into the client <NavTabs />.
const AGENTS_NESTED_RE = '^/create-agents/applications/[^/]+/agents(?:/|$)';
const ORCH_NESTED_RE = '^/create-agents/applications/[^/]+/orchestrations(?:/|$)';
const MARKETPLACE_NESTED_RE = '^/create-agents/applications/[^/]+/marketplace(?:/|$)';

const CUSTOM_AGENTS_TABS: NavTab[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', href: '/create-agents', exact: true },
  {
    id: 'applications',
    label: 'Applications',
    icon: 'layers',
    href: '/create-agents/applications',
    // Yield to Agents / Orchestrations / Marketplace tabs for their nested routes.
    excludePatterns: [AGENTS_NESTED_RE, ORCH_NESTED_RE, MARKETPLACE_NESTED_RE],
  },
  {
    id: 'agents',
    label: 'Agents',
    icon: 'cpu',
    href: '/create-agents/agents',
    matchPatterns: [AGENTS_NESTED_RE],
  },
  {
    id: 'orchestrations',
    label: 'Orchestrations',
    icon: 'git-branch',
    href: '/create-agents/orchestrations',
    matchPatterns: [ORCH_NESTED_RE],
  },
  { id: 'playground', label: 'Playground', icon: 'play', href: '/create-agents/playground' },
  {
    id: 'marketplace',
    label: 'Marketplace',
    icon: 'store',
    href: '/create-agents/marketplace',
    matchPatterns: [MARKETPLACE_NESTED_RE],
  },
];

export default function CreateAgentsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <StudioShell
      crumbs={[
        { label: 'AgentStudio', href: '/' },
        { label: 'Agent Builder' },
      ]}
    >
      <div className="agent-builder-theme" style={{ maxWidth: 1200, margin: '0 auto' }}>
        <PageHeader
          icon={<NavIcon type="sparkles" color={DS.amber} size={15} />}
          iconColor={DS.amber}
          title="Agent Builder"
          subtitle="Build, configure, and orchestrate AI agents across your applications."
        />
        <NavTabs tabs={CUSTOM_AGENTS_TABS} accent={DS.amber} />
        {children}
      </div>
    </StudioShell>
  );
}
