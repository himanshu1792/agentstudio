'use client';

import { useParams } from 'next/navigation';
import { useOrchestrations } from '@/hooks/use-orchestrations';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, GitBranch, Bot } from 'lucide-react';
import Link from 'next/link';

export default function OrchestrationListPage() {
  const { appId } = useParams<{ appId: string }>();
  const { orchestrations, isLoading } = useOrchestrations(appId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-600 shadow-sm ring-1 ring-cyan-500/20">
            <GitBranch className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Orchestrations</h1>
            <p className="text-muted-foreground leading-relaxed">Chain agents into sequential pipelines</p>
          </div>
        </div>
        <Link href={`/create-agents/applications/${appId}/orchestrations/new`}>
          <Button>
            <Plus className="mr-2 h-4 w-4" /> New Orchestration
          </Button>
        </Link>
      </div>

      {orchestrations.length === 0 ? (
        <Card className="shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-24 w-24 rounded-full bg-gradient-to-br from-cyan-100 to-teal-50" />
              </div>
              <div className="relative flex items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500/10 to-teal-500/10 ring-1 ring-cyan-500/20">
                  <GitBranch className="h-8 w-8 text-cyan-600" />
                </div>
              </div>
            </div>
            <p className="text-muted-foreground">No orchestrations yet</p>
            <Link href={`/create-agents/applications/${appId}/orchestrations/new`}>
              <Button variant="outline" className="mt-4">
                <Plus className="mr-2 h-4 w-4" /> Create your first orchestration
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {orchestrations.map((orch) => (
            <Link
              key={orch.id}
              href={`/create-agents/applications/${appId}/orchestrations/${orch.id}`}
            >
              <Card className="shadow-sm hover:shadow-md transition-all duration-200 hover:border-cyan-200 hover:-translate-y-0.5 cursor-pointer group">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{orch.name}</h3>
                        <Badge variant={orch.isActive ? 'default' : 'secondary'}>
                          {orch.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      {orch.description && (
                        <p className="text-sm text-muted-foreground">{orch.description}</p>
                      )}
                      <div className="flex items-center gap-1 text-xs text-muted-foreground pt-1">
                        {orch.steps.map((step, i) => (
                          <span key={i} className="flex items-center gap-1 transition-colors duration-200 group-hover:text-cyan-600">
                            {i > 0 && <span className="text-muted-foreground/50 group-hover:text-cyan-400 transition-colors duration-200">→</span>}
                            <Bot className="h-3 w-3" />
                            <span>{step.agentName}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <p>{orch.steps.length} step{orch.steps.length !== 1 ? 's' : ''}</p>
                      <p className="font-mono mt-1">{orch.slug}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
