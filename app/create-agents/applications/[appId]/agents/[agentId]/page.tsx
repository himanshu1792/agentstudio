'use client';

import { useParams, useRouter } from 'next/navigation';
import { useAgent, deleteAgent } from '@/hooks/use-agents';
import { EndpointDisplay } from '@/components/agents/endpoint-display';
import { SchemaViewer } from '@/components/agents/schema-viewer';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Pencil, Trash2, FileText, Braces, Settings, Terminal, FileCode } from 'lucide-react';
import { SectionHeader } from '@/components/studio';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import Link from 'next/link';
import { toast } from 'sonner';
import { useState } from 'react';

export default function AgentDetailPage() {
  const { appId, agentId } = useParams<{ appId: string; agentId: string }>();
  const { agent, isLoading } = useAgent(appId, agentId);
  const router = useRouter();
  const [showDelete, setShowDelete] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteAgent(appId, agentId);
      toast.success('Agent deleted');
      router.push(`/create-agents/applications/${appId}/agents`);
    } catch {
      toast.error('Failed to delete agent');
    }
  };

  if (isLoading || !agent) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title={agent.name}
        subtitle={agent.description || 'No description'}
        action={
          <div className="flex gap-2">
            <Link href={`/create-agents/applications/${appId}/agents/${agentId}/logs`}>
              <Button variant="outline" size="sm" className="transition-all active:scale-[0.98]">
                <FileText className="mr-2 h-4 w-4" /> Logs
              </Button>
            </Link>
            <Link href={`/create-agents/applications/${appId}/agents/${agentId}/edit`}>
              <Button variant="outline" size="sm" className="transition-all active:scale-[0.98]">
                <Pencil className="mr-2 h-4 w-4" /> Edit
              </Button>
            </Link>
            <Button
              variant="destructive"
              size="sm"
              className="transition-all active:scale-[0.98]"
              onClick={() => setShowDelete(true)}
            >
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </Button>
          </div>
        }
      />

      <EndpointDisplay slug={agent.slug} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Settings className="h-4 w-4 text-muted-foreground" />
              Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <Badge variant={agent.isActive ? 'default' : 'secondary'}>
                {agent.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Model</span>
              <span className="font-mono">{agent.model}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Temperature</span>
              <span>{agent.temperature}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Slug</span>
              <span className="font-mono">{agent.slug}</span>
            </div>
            {agent.promptPlaceholders && agent.promptPlaceholders.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Braces className="h-3.5 w-3.5" />
                  <span>Placeholders</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {agent.promptPlaceholders.map((p) => (
                    <Badge key={p} variant="secondary" className="font-mono text-xs">
                      {`{${p}}`}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Terminal className="h-4 w-4 text-muted-foreground" />
              System Prompt
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-xs font-mono max-h-48 overflow-y-auto">
              {agent.systemPrompt}
            </pre>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <FileCode className="h-4 w-4 text-muted-foreground" />
            Task Prompt
          </CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-xs font-mono max-h-48 overflow-y-auto">
            {agent.taskPrompt}
          </pre>
        </CardContent>
      </Card>

      {agent.outputSchema !== null && agent.outputSchema !== undefined && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Braces className="h-4 w-4 text-muted-foreground" />
              Output Schema
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SchemaViewer schema={agent.outputSchema} />
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={showDelete}
        onOpenChange={setShowDelete}
        title="Delete Agent"
        description="This will permanently delete the agent and all its execution logs. This action cannot be undone."
        confirmLabel="Delete Agent"
        onConfirm={handleDelete}
      />
    </div>
  );
}
