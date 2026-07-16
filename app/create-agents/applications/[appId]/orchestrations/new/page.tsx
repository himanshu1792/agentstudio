'use client';

import { useParams } from 'next/navigation';
import { OrchestrationForm } from '@/components/orchestrations/orchestration-form';
import { SectionHeader } from '@/components/studio';

export default function NewOrchestrationPage() {
  const { appId } = useParams<{ appId: string }>();

  return (
    <div>
      <SectionHeader
        title="Create Orchestration"
        subtitle="Build an agent chain — output from each step feeds into the next."
      />
      <OrchestrationForm appId={appId} />
    </div>
  );
}
