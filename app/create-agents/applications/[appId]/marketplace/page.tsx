'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Store, Loader2, Cpu, Thermometer, ArrowRight } from 'lucide-react';
import { templates, type AgentTemplate } from '@/lib/templates';
import { createAgent } from '@/hooks/use-agents';
import { toast } from 'sonner';

export default function MarketplacePage() {
  const { appId } = useParams<{ appId: string }>();
  const router = useRouter();
  const [installingId, setInstallingId] = useState<string | null>(null);

  const handleInstall = async (template: AgentTemplate) => {
    setInstallingId(template.id);
    try {
      const agent = await createAgent(appId, {
        name: template.name,
        description: template.description,
        systemPrompt: template.systemPrompt,
        taskPrompt: template.taskPrompt,
        outputSchema: template.outputSchema,
        model: template.model,
        temperature: template.temperature,
      });
      toast.success(`${template.name} installed successfully`);
      router.push(`/create-agents/applications/${appId}/agents/${agent.id}`);
    } catch {
      toast.error(`Failed to install ${template.name}`);
    } finally {
      setInstallingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-600 shadow-sm ring-1 ring-cyan-400/30">
          <Store className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Marketplace</h1>
          <p className="text-muted-foreground leading-relaxed">
            Pre-built agent templates ready to install
          </p>
        </div>
      </div>

      {/* Template Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template, index) => (
          <Card
            key={template.id}
            className={`ab-chain-fade-in group relative overflow-hidden shadow-sm transition-all duration-300 hover:shadow-lg hover:border-primary/20 hover:-translate-y-0.5`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${template.iconGradient.from} ${template.iconGradient.to} shadow-sm ring-1 ring-white/20`}
                >
                  <Store className="h-5 w-5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold tracking-tight">
                    {template.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed line-clamp-2">
                    {template.description}
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Tags */}
              <div className="flex flex-wrap gap-1.5">
                {template.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="text-xs font-medium"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* Model Info */}
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>{template.model}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Thermometer className="h-3.5 w-3.5" />
                  <span>Temp {template.temperature}</span>
                </div>
              </div>

              {/* Install Button */}
              <Button
                className="w-full group/btn transition-all active:scale-[0.98]"
                onClick={() => handleInstall(template)}
                disabled={installingId !== null}
              >
                {installingId === template.id ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Installing...
                  </>
                ) : (
                  <>
                    Install
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
