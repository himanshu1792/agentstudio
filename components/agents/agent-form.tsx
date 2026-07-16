'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Loader2, Braces, Plus, Trash2 } from 'lucide-react';
import { createAgent, updateAgent, type Agent } from '@/hooks/use-agents';
import { useModelPricing } from '@/hooks/use-model-pricing';
import { toast } from 'sonner';
import { extractAllPlaceholders } from '@/lib/utils/prompt-placeholders';

interface AgentFormProps {
  appId: string;
  agent?: Agent;
}

type SchemaFieldType = 'string' | 'number' | 'boolean' | 'object' | 'array';
type SchemaArrayItemType = 'string' | 'number' | 'boolean' | 'object';

interface BuilderField {
  id: string;
  name: string;
  type: SchemaFieldType;
  description: string;
  required: boolean;
  itemsType?: SchemaArrayItemType;
}

export function AgentForm({ appId, agent }: AgentFormProps) {
  const router = useRouter();
  const isEditing = !!agent;
  const [loading, setLoading] = useState(false);

  // Fetch available models from database
  const { models: availableModels, isLoading: modelsLoading } = useModelPricing();
  const activeModels = availableModels.filter((m) => m.isActive);

  const [name, setName] = useState(agent?.name ?? '');
  const [description, setDescription] = useState(agent?.description ?? '');
  const [systemPrompt, setSystemPrompt] = useState(agent?.systemPrompt ?? '');
  const [taskPrompt, setTaskPrompt] = useState(agent?.taskPrompt ?? '');
  const [outputSchema, setOutputSchema] = useState(
    agent?.outputSchema ? JSON.stringify(agent.outputSchema, null, 2) : ''
  );
  const [schemaMode, setSchemaMode] = useState<'json' | 'builder'>(
    outputSchema.trim() ? 'json' : 'builder'
  );
  const [builderFields, setBuilderFields] = useState<BuilderField[]>([]);
  const [model, setModel] = useState(agent?.model ?? (activeModels[0]?.modelId || 'gpt-4o-mini'));
  const [temperature, setTemperature] = useState(String(agent?.temperature ?? 0.7));

  // Live placeholder detection
  const detectedPlaceholders = useMemo(
    () => extractAllPlaceholders(systemPrompt, taskPrompt),
    [systemPrompt, taskPrompt]
  );

  const buildSchemaFromFields = (fields: BuilderField[]) => {
    const properties: Record<string, unknown> = {};
    const required: string[] = [];

    fields.forEach((field) => {
      if (!field.name.trim()) {
        return;
      }

      const base: Record<string, unknown> = {
        type: field.type,
      };

      if (field.description.trim()) {
        base.description = field.description.trim();
      }

      if (field.type === 'array') {
        base.items = {
          type: field.itemsType ?? 'string',
        };
      }

      properties[field.name.trim()] = base;

      if (field.required) {
        required.push(field.name.trim());
      }
    });

    const schema: Record<string, unknown> = {
      type: 'object',
      properties,
      additionalProperties: false,
    };

    if (required.length > 0) {
      schema.required = required;
    }

    return schema;
  };

  const tryLoadBuilderFromJson = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object') return;
      const properties = (parsed as Record<string, unknown>).properties;
      if (!properties || typeof properties !== 'object') return;

      const required = new Set<string>((parsed as { required?: string[] }).required || []);
      const fields: BuilderField[] = Object.entries(properties as Record<string, unknown>).map(([fieldName, schema]) => {
        const schemaNode = (schema ?? {}) as {
          type?: SchemaFieldType;
          description?: string;
          items?: { type?: SchemaArrayItemType };
        };

        return {
          id: `${fieldName}-${Math.random().toString(36).slice(2)}`,
          name: fieldName,
          type: schemaNode.type || 'string',
          description: schemaNode.description || '',
          required: required.has(fieldName),
          itemsType: schemaNode.items?.type,
        };
      });

      setBuilderFields(fields);
    } catch {
      // Ignore JSON parse errors for builder hydration.
    }
  };

  useEffect(() => {
    if (schemaMode !== 'builder') return;
    const schema = buildSchemaFromFields(builderFields);
    setOutputSchema(JSON.stringify(schema, null, 2));
  }, [schemaMode, builderFields]);

  useEffect(() => {
    if (schemaMode !== 'builder') return;
    if (builderFields.length > 0) return;
    if (!outputSchema.trim()) return;
    tryLoadBuilderFromJson(outputSchema);
  }, [schemaMode, builderFields.length, outputSchema]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !systemPrompt.trim() || !taskPrompt.trim()) {
      toast.error('Name, system prompt, and task prompt are required');
      return;
    }

    let parsedSchema = null;
    if (outputSchema.trim()) {
      try {
        parsedSchema = JSON.parse(outputSchema);
      } catch {
        toast.error('Invalid JSON in output schema');
        return;
      }
    }

    setLoading(true);
    try {
      const data = {
        name: name.trim(),
        description: description.trim() || null,
        systemPrompt: systemPrompt.trim(),
        taskPrompt: taskPrompt.trim(),
        outputSchema: parsedSchema,
        model,
        temperature: parseFloat(temperature),
      };

      if (isEditing) {
        await updateAgent(appId, agent.id, data);
        toast.success('Agent updated');
        router.push(`/create-agents/applications/${appId}/agents/${agent.id}`);
      } else {
        const created = await createAgent(appId, data);
        toast.success('Agent created');
        router.push(`/create-agents/applications/${appId}/agents/${created.id}`);
      }
    } catch {
      toast.error(isEditing ? 'Failed to update agent' : 'Failed to create agent');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mx-auto max-w-2xl overflow-hidden">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Agent' : 'Create Agent'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4 overflow-hidden">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Email Classifier"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Classifies incoming emails by category"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="systemPrompt">System Prompt</Label>
            <Textarea
              id="systemPrompt"
              placeholder="You are an email classification agent..."
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              rows={4}
              className="font-mono text-sm resize-y overflow-x-hidden"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="taskPrompt">Task Prompt</Label>
            <Textarea
              id="taskPrompt"
              placeholder="Classify the following email and return the category..."
              value={taskPrompt}
              onChange={(e) => setTaskPrompt(e.target.value)}
              rows={4}
              className="font-mono text-sm resize-y overflow-x-hidden"
              required
            />
          </div>

          {detectedPlaceholders.length > 0 && (
            <div className="rounded-md border border-dashed border-primary/40 bg-primary/5 p-3 space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <Braces className="h-4 w-4" />
                Detected Placeholders
              </div>
              <div className="flex flex-wrap gap-1.5">
                {detectedPlaceholders.map((p) => (
                  <Badge key={p} variant="secondary" className="font-mono text-xs">
                    {`{${p}}`}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                These placeholders will be required in the payload when executing this agent.
              </p>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="outputSchema">Output Schema (JSON, optional)</Label>
            </div>
            <Tabs value={schemaMode} onValueChange={(v) => setSchemaMode(v as 'json' | 'builder')}>
              <TabsList className="w-fit">
                <TabsTrigger value="json">JSON</TabsTrigger>
                <TabsTrigger value="builder">Builder</TabsTrigger>
              </TabsList>
              <TabsContent value="json" className="mt-3">
                <Textarea
                  id="outputSchema"
                  placeholder='{"type": "object", "properties": {...}}'
                  value={outputSchema}
                  onChange={(e) => setOutputSchema(e.target.value)}
                  rows={6}
                  className="font-mono text-sm"
                />
              </TabsContent>
              <TabsContent value="builder" className="mt-3 space-y-3">
                <div className="rounded-md border bg-muted/30 p-3">
                  <div className="grid grid-cols-[1.5fr_1fr_1fr_2fr_auto] gap-2 text-xs text-muted-foreground">
                    <span>Field name</span>
                    <span>Type</span>
                    <span>Required</span>
                    <span>Description</span>
                    <span></span>
                  </div>
                  <div className="mt-2 space-y-2">
                    {builderFields.map((field) => (
                      <div key={field.id} className="grid grid-cols-[1.5fr_1fr_1fr_2fr_auto] gap-2 items-center">
                        <Input
                          value={field.name}
                          onChange={(e) =>
                            setBuilderFields((prev) =>
                              prev.map((f) => (f.id === field.id ? { ...f, name: e.target.value } : f))
                            )
                          }
                          placeholder="fieldName"
                        />
                        <Select
                          value={field.type}
                          onValueChange={(value) =>
                            setBuilderFields((prev) =>
                              prev.map((f) =>
                                f.id === field.id
                                  ? {
                                      ...f,
                                      type: value as SchemaFieldType,
                                      itemsType: value === 'array' ? (f.itemsType ?? 'string') : undefined,
                                    }
                                  : f
                              )
                            )
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="string">string</SelectItem>
                            <SelectItem value="number">number</SelectItem>
                            <SelectItem value="boolean">boolean</SelectItem>
                            <SelectItem value="object">object</SelectItem>
                            <SelectItem value="array">array</SelectItem>
                          </SelectContent>
                        </Select>
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={field.required}
                            onChange={(e) =>
                              setBuilderFields((prev) =>
                                prev.map((f) => (f.id === field.id ? { ...f, required: e.target.checked } : f))
                              )
                            }
                          />
                          Required
                        </label>
                        <div className="space-y-2">
                          <Input
                            value={field.description}
                            onChange={(e) =>
                              setBuilderFields((prev) =>
                                prev.map((f) =>
                                  f.id === field.id ? { ...f, description: e.target.value } : f
                                )
                              )
                            }
                            placeholder="Short description"
                          />
                          {field.type === 'array' && (
                            <Select
                              value={field.itemsType ?? 'string'}
                              onValueChange={(value) =>
                                setBuilderFields((prev) =>
                                  prev.map((f) =>
                                    f.id === field.id
                                      ? { ...f, itemsType: value as SchemaArrayItemType }
                                      : f
                                  )
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="string">array of string</SelectItem>
                                <SelectItem value="number">array of number</SelectItem>
                                <SelectItem value="boolean">array of boolean</SelectItem>
                                <SelectItem value="object">array of object</SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            setBuilderFields((prev) => prev.filter((f) => f.id !== field.id))
                          }
                          aria-label="Remove field"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setBuilderFields((prev) => [
                          ...prev,
                          {
                            id: `field-${Math.random().toString(36).slice(2)}`,
                            name: '',
                            type: 'string',
                            description: '',
                            required: false,
                          },
                        ])
                      }
                    >
                      <Plus className="mr-2 h-4 w-4" /> Add field
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Generated JSON</Label>
                  <Textarea value={outputSchema} readOnly rows={6} className="font-mono text-sm" />
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Model</Label>
              <Select value={model} onValueChange={setModel} disabled={modelsLoading}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {activeModels.map((m) => (
                    <SelectItem key={m.modelId} value={m.modelId}>
                      {m.displayName}
                    </SelectItem>
                  ))}
                  {activeModels.length === 0 && !modelsLoading && (
                    <SelectItem value="gpt-4o-mini" disabled>
                      No models available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="temperature">Temperature ({temperature})</Label>
              <Input
                id="temperature"
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? 'Update' : 'Create'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
