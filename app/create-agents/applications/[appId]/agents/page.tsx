'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useAgents, deleteAgent } from '@/hooks/use-agents';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Plus, Loader2, Trash2, ExternalLink, Bot } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

export default function AgentsPage() {
  const { appId } = useParams<{ appId: string }>();
  const { agents, isLoading, mutate } = useAgents(appId);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteAgent(appId, deleteId);
      mutate();
      toast.success('Agent deleted');
    } catch {
      toast.error('Failed to delete agent');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-sm ring-1 ring-violet-400/30">
            <Bot className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Agents</h1>
            <p className="text-muted-foreground leading-relaxed">AI agents in this application</p>
          </div>
        </div>
        <Link href={`/create-agents/applications/${appId}/agents/new`}>
          <Button className="group transition-all active:scale-[0.98]">
            <Plus className="mr-2 h-4 w-4 transition-transform group-hover:rotate-90" /> New Agent
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : agents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
          <div className="relative mb-6">
            <div className="absolute inset-0 h-20 w-20 rounded-full bg-gradient-to-br from-violet-100 to-purple-100" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-50 to-purple-50 ring-1 ring-violet-200/50">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-purple-600 shadow-sm">
                <Bot className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
          <p className="mb-4 text-muted-foreground">No agents yet</p>
          <Link href={`/create-agents/applications/${appId}/agents/new`}>
            <Button className="group transition-all active:scale-[0.98]">
              <Plus className="mr-2 h-4 w-4 transition-transform group-hover:rotate-90" /> Create Agent
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => (
            <Card key={agent.id} className="group relative shadow-sm transition-all hover:shadow-md hover:border-violet-200">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <CardTitle className="truncate">{agent.name}</CardTitle>
                    <CardDescription className="mt-1 line-clamp-2">
                      {agent.description || 'No description'}
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={() => setDeleteId(agent.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant={agent.isActive ? 'default' : 'secondary'}>
                      {agent.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{agent.model}</span>
                  </div>
                  <Link href={`/create-agents/applications/${appId}/agents/${agent.id}`}>
                    <Button variant="outline" size="sm" className="transition-all active:scale-[0.98]">
                      Open <ExternalLink className="ml-1 h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete Agent"
        description="This will permanently delete the agent and all its execution logs. This action cannot be undone."
        confirmLabel="Delete Agent"
        onConfirm={handleDelete}
      />
    </div>
  );
}
