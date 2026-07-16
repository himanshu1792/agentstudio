import {
  StudioShell,
  PageHeader,
  NavIcon,
  DS,
  SectionHeader,
  Card,
  EmptyState,
} from '@/components/studio';

export default function MarketplacePage() {
  return (
    <StudioShell
      crumbs={[
        { label: 'AgentStudio', href: '/' },
        { label: 'Marketplace' },
      ]}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <PageHeader
          icon={<NavIcon type="store" color={DS.cyan} size={15} />}
          iconColor={DS.cyan}
          title="Marketplace"
          subtitle="Discover and install community agents, tools, and integrations."
        />
        <SectionHeader title="Featured" subtitle="Curated picks from the community." />
        <Card>
          <EmptyState
            icon={<NavIcon type="store" color={DS.cyan} size={22} />}
            title="Marketplace is empty"
            desc="Community items will appear here once published."
          />
        </Card>
      </div>
    </StudioShell>
  );
}
