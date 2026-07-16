"use client";

import { useState, useRef, useCallback, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import type { DevOpsProjectListItem } from "@/lib/devops/projects";
import { DS, FONT_MONO, Badge, Button, SectionHeader, NavIcon } from "@/components/studio";

type AgentStatus = "idle" | "active" | "completed" | "error";

interface AgentState {
  dockerfile_generator: AgentStatus;
  deploy_manifest_generator: AgentStatus;
  yaml_generator: AgentStatus;
  pr_creator: AgentStatus;
}

interface EnvVar {
  key: string;
  value: string;
}

const fieldStyle: CSSProperties = {
  width: "100%",
  background: DS.bg,
  border: `1px solid ${DS.border}`,
  borderRadius: 8,
  padding: "8px 12px",
  fontSize: 13,
  color: DS.text,
  outline: "none",
  fontFamily: "inherit",
};

const monoFieldStyle: CSSProperties = { ...fieldStyle, fontFamily: FONT_MONO };

const labelStyle: CSSProperties = {
  display: "block",
  fontSize: 11,
  fontWeight: 500,
  color: DS.textSub,
  marginBottom: 6,
  letterSpacing: "0.02em",
  textTransform: "uppercase",
};

const cardStyle: CSSProperties = {
  background: DS.elevated,
  border: `1px solid ${DS.border}`,
  borderRadius: 12,
  padding: 18,
};

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div
      onClick={() => onChange(!checked)}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        height: 20,
        width: 36,
        borderRadius: 999,
        background: checked ? DS.cyan : DS.border,
        transition: "background 0.15s",
        flexShrink: 0,
        cursor: "pointer",
      }}
    >
      <span
        style={{
          display: "inline-block",
          height: 14,
          width: 14,
          borderRadius: "50%",
          background: "#fff",
          transition: "transform 0.15s",
          transform: checked ? "translateX(19px)" : "translateX(3px)",
        }}
      />
    </div>
  );
}

function SectionCard({
  title,
  enabled,
  onEnabledChange,
  children,
}: {
  title: string;
  enabled?: boolean;
  onEnabledChange?: (v: boolean) => void;
  children?: ReactNode;
}) {
  const isToggle = typeof enabled === "boolean" && onEnabledChange;
  return (
    <div style={cardStyle}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: isToggle && !enabled ? 0 : 14,
        }}
      >
        {isToggle && <Toggle checked={enabled} onChange={onEnabledChange} />}
        <h3 style={{ fontSize: 14, fontWeight: 600, color: DS.text, margin: 0 }}>{title}</h3>
      </div>
      {(!isToggle || enabled) && children}
    </div>
  );
}

function Field({ label, children, span }: { label: ReactNode; children: ReactNode; span?: boolean }) {
  return (
    <div style={{ gridColumn: span ? "1 / -1" : undefined }}>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  );
}

const agentStatusBadge: Record<AgentStatus, { color: "muted" | "amber" | "green" | "red" }> = {
  idle: { color: "muted" },
  active: { color: "amber" },
  completed: { color: "green" },
  error: { color: "red" },
};

export function CreatePipelineClient({ projects }: { projects: DevOpsProjectListItem[] }) {
  const [projectId, setProjectId] = useState("");
  const [agentPoolName, setAgentPoolName] = useState("");
  const [variableGroup, setVariableGroup] = useState("");
  const [skipTests, setSkipTests] = useState(false);
  const [envVars, setEnvVars] = useState<EnvVar[]>([]);

  // Docker
  const [dockerEnabled, setDockerEnabled] = useState(false);
  const [generateDockerfile, setGenerateDockerfile] = useState(false);
  const [dockerfilePath, setDockerfilePath] = useState(".");
  const [registryUrl, setRegistryUrl] = useState("");
  const [registryUser, setRegistryUser] = useState("");
  const [registryToken, setRegistryToken] = useState("");
  const [imageName, setImageName] = useState("");
  const [artifactName, setArtifactName] = useState("");
  const [exposedPort, setExposedPort] = useState("");

  // Deploy
  const [deployEnabled, setDeployEnabled] = useState(false);
  const [generateDeployManifest, setGenerateDeployManifest] = useState(false);
  const [clusterName, setClusterName] = useState("");
  const [namespace, setNamespace] = useState("");
  const [deploymentName, setDeploymentName] = useState("");
  const [containerName, setContainerName] = useState("");
  const [deploymentFile, setDeploymentFile] = useState("");
  const [replicas, setReplicas] = useState("1");

  // Pipeline state
  const [running, setRunning] = useState(false);
  const [agents, setAgents] = useState<AgentState>({
    dockerfile_generator: "idle",
    deploy_manifest_generator: "idle",
    yaml_generator: "idle",
    pr_creator: "idle",
  });
  const [messages, setMessages] = useState<string[]>([]);
  const [generatedDockerfile, setGeneratedDockerfile] = useState<string | null>(null);
  const [generatedDeployManifest, setGeneratedDeployManifest] = useState<string | null>(null);
  const [generatedYaml, setGeneratedYaml] = useState<string | null>(null);
  const [prUrl, setPrUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const addMessage = useCallback((msg: string) => {
    setMessages((prev) => [...prev, msg]);
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }, []);

  function addEnvVar() {
    setEnvVars((prev) => [...prev, { key: "", value: "" }]);
  }

  function removeEnvVar(index: number) {
    setEnvVars((prev) => prev.filter((_, i) => i !== index));
  }

  function updateEnvVar(index: number, field: "key" | "value", val: string) {
    setEnvVars((prev) => prev.map((v, i) => (i === index ? { ...v, [field]: val } : v)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!projectId) return;

    setRunning(true);
    setError(null);
    setGeneratedDockerfile(null);
    setGeneratedDeployManifest(null);
    setGeneratedYaml(null);
    setPrUrl(null);
    setMessages([]);
    setAgents({
      dockerfile_generator: "idle",
      deploy_manifest_generator: "idle",
      yaml_generator: "idle",
      pr_creator: "idle",
    });

    try {
      const res = await fetch("/api/devops-runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          agentPoolName,
          variableGroup: variableGroup || null,
          skipTests,
          envVariables: envVars.length > 0 ? JSON.stringify(envVars) : null,
          dockerEnabled,
          generateDockerfile: dockerEnabled ? generateDockerfile : false,
          dockerfilePath: dockerEnabled ? dockerfilePath : null,
          registryUrl: dockerEnabled ? registryUrl : null,
          registryUser: dockerEnabled ? registryUser : null,
          registryToken: dockerEnabled ? registryToken : null,
          imageName: dockerEnabled ? imageName : null,
          artifactName: dockerEnabled ? artifactName || null : null,
          exposedPort: dockerEnabled ? exposedPort || null : null,
          deployEnabled,
          generateDeployManifest: deployEnabled ? generateDeployManifest : false,
          clusterName: deployEnabled ? clusterName : null,
          namespace: deployEnabled ? namespace : null,
          deploymentName: deployEnabled ? deploymentName || null : null,
          containerName: deployEnabled ? containerName || null : null,
          deploymentFile: deployEnabled ? deploymentFile || null : null,
          replicas: deployEnabled ? parseInt(replicas) || 1 : null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to create pipeline run");
      }

      const { id } = await res.json();
      const eventSource = new EventSource(`/api/devops-runs/${id}/stream`);

      eventSource.addEventListener("agent_start", (e) => {
        const { agent } = JSON.parse(e.data);
        setAgents((prev) => ({ ...prev, [agent]: "active" }));
        addMessage(`[${agent}] Started...`);
      });
      eventSource.addEventListener("agent_complete", (e) => {
        const { agent } = JSON.parse(e.data);
        setAgents((prev) => ({ ...prev, [agent]: "completed" }));
        addMessage(`[${agent}] Completed.`);
      });
      eventSource.addEventListener("agent_message", (e) => {
        const { agent, text } = JSON.parse(e.data);
        addMessage(`[${agent}] ${text}`);
      });
      eventSource.addEventListener("dockerfile_generated", (e) => {
        const { dockerfile } = JSON.parse(e.data);
        setGeneratedDockerfile(dockerfile);
        addMessage("Dockerfile generated successfully.");
      });
      eventSource.addEventListener("deploy_manifest_generated", (e) => {
        const { manifest } = JSON.parse(e.data);
        setGeneratedDeployManifest(manifest);
        addMessage("Kubernetes deployment manifest generated successfully.");
      });
      eventSource.addEventListener("yaml_generated", (e) => {
        const { yaml } = JSON.parse(e.data);
        setGeneratedYaml(yaml);
        addMessage("Pipeline YAML generated successfully.");
      });
      eventSource.addEventListener("pr_created", (e) => {
        const { url } = JSON.parse(e.data);
        setPrUrl(url);
        addMessage(`PR created: ${url}`);
      });
      eventSource.addEventListener("error_event", (e) => {
        const { message } = JSON.parse(e.data);
        setError(message);
        addMessage(`Error: ${message}`);
        eventSource.close();
        setRunning(false);
      });
      eventSource.addEventListener("done", () => {
        eventSource.close();
        setRunning(false);
      });
      eventSource.onerror = () => {
        eventSource.close();
        setRunning(false);
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setRunning(false);
    }
  }

  const agentLabels: Record<keyof AgentState, string> = {
    dockerfile_generator: "Dockerfile",
    deploy_manifest_generator: "K8s Manifest",
    yaml_generator: "Pipeline YAML",
    pr_creator: "PR Creator",
  };

  const visibleAgents = (Object.keys(agents) as Array<keyof AgentState>).filter((a) => {
    if (a === "dockerfile_generator" && !(dockerEnabled && generateDockerfile)) return false;
    if (a === "deploy_manifest_generator" && !(deployEnabled && generateDeployManifest)) return false;
    return true;
  });

  return (
    <div>
      <SectionHeader
        title="Create Pipeline"
        subtitle="Configure your build, Docker, and deployment settings. AI will generate an azure-pipelines.yml and open a PR."
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Left: Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
          {/* Docker */}
          <SectionCard title="Docker Build & Push" enabled={dockerEnabled} onEnabledChange={(v) => {
            setDockerEnabled(v);
            if (!v) setGenerateDockerfile(false);
          }}>
            {/* Generate Dockerfile sub */}
            <div
              style={{
                background: DS.surface,
                border: `1px solid ${DS.border}`,
                borderRadius: 10,
                padding: 14,
                marginBottom: 14,
              }}
            >
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                <Toggle checked={generateDockerfile} onChange={setGenerateDockerfile} />
                <span style={{ fontSize: 13, fontWeight: 500, color: DS.text }}>
                  Generate Dockerfile with AI
                </span>
              </label>
              <p style={{ fontSize: 11, color: DS.textMuted, marginTop: 8, lineHeight: 1.5 }}>
                AI will generate a production-ready Dockerfile based on your project type. The Dockerfile and pipeline YAML will be committed together.
              </p>

              {generateDockerfile && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, marginTop: 12 }}>
                  <Field label="Artifact / JAR Name">
                    <input type="text" placeholder="e.g., tli-user-service-1.0.jar" value={artifactName}
                      onChange={(e) => setArtifactName(e.target.value)} style={fieldStyle} />
                  </Field>
                  <Field label="Exposed Port">
                    <input type="text" placeholder="e.g., 8080" value={exposedPort}
                      onChange={(e) => setExposedPort(e.target.value)} style={fieldStyle} />
                  </Field>
                </div>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
              <Field label="Dockerfile Path">
                <input type="text" value={dockerfilePath} onChange={(e) => setDockerfilePath(e.target.value)} style={fieldStyle} />
              </Field>
              <Field label="Registry URL">
                <input type="text" placeholder="myregistry.azurecr.io" value={registryUrl} onChange={(e) => setRegistryUrl(e.target.value)} style={fieldStyle} />
              </Field>
              <Field label="Registry Username Var">
                <input type="text" placeholder="$(username)" value={registryUser} onChange={(e) => setRegistryUser(e.target.value)} style={monoFieldStyle} />
              </Field>
              <Field label="Registry Token Var">
                <input type="text" placeholder="$(token)" value={registryToken} onChange={(e) => setRegistryToken(e.target.value)} style={monoFieldStyle} />
              </Field>
              <Field label="Image Name" span>
                <input type="text" placeholder="my-service" value={imageName} onChange={(e) => setImageName(e.target.value)} style={fieldStyle} />
              </Field>
            </div>
          </SectionCard>

          {/* Project & Build */}
          <SectionCard title="Project & Build">
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Field label="Project">
                <select required value={projectId} onChange={(e) => setProjectId(e.target.value)} style={fieldStyle}>
                  <option value="">Select a project...</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.appType}/{p.buildTool})</option>
                  ))}
                </select>
                {projects.length === 0 && (
                  <p style={{ marginTop: 6, fontSize: 11, color: DS.textMuted }}>
                    No projects yet.{" "}
                    <Link href="/devops/projects" style={{ color: DS.cyan, textDecoration: "none" }}>
                      Add one first
                    </Link>.
                  </p>
                )}
              </Field>

              <Field label="Agent Pool Name">
                <input type="text" required placeholder="e.g., TLI-Agent-Linux" value={agentPoolName}
                  onChange={(e) => setAgentPoolName(e.target.value)} style={fieldStyle} />
              </Field>

              <Field label={<>Variable Group <span style={{ textTransform: "none", color: DS.textMuted, fontWeight: 400 }}>(optional)</span></>}>
                <input type="text" placeholder="e.g., TLI-Service" value={variableGroup}
                  onChange={(e) => setVariableGroup(e.target.value)} style={fieldStyle} />
                <p style={{ marginTop: 6, fontSize: 11, color: DS.textMuted }}>
                  ADO Library variable group for shared secrets.
                </p>
              </Field>

              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                <Toggle checked={skipTests} onChange={setSkipTests} />
                <span style={{ fontSize: 13, color: DS.text }}>Skip Tests</span>
              </label>
            </div>
          </SectionCard>

          {/* Env vars */}
          <div style={cardStyle}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: DS.text, margin: 0 }}>
                Environment Variables
              </h3>
              <button
                type="button"
                onClick={addEnvVar}
                style={{
                  background: "transparent",
                  border: "none",
                  color: DS.cyan,
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                + Add
              </button>
            </div>

            {envVars.length === 0 ? (
              <p style={{ fontSize: 12, color: DS.textMuted, margin: 0 }}>
                No variables configured.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {envVars.map((v, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input type="text" placeholder="KEY" value={v.key}
                      onChange={(e) => updateEnvVar(i, "key", e.target.value)}
                      style={{ ...monoFieldStyle, flex: 1 }} />
                    <input type="text" placeholder="$(VALUE)" value={v.value}
                      onChange={(e) => updateEnvVar(i, "value", e.target.value)}
                      style={{ ...monoFieldStyle, flex: 1 }} />
                    <button
                      type="button"
                      onClick={() => removeEnvVar(i)}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: DS.textMuted,
                        cursor: "pointer",
                        padding: 4,
                        display: "flex",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = DS.red)}
                      onMouseLeave={(e) => (e.currentTarget.style.color = DS.textMuted)}
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* K8s Deploy */}
          <SectionCard title="Kubernetes Deployment" enabled={deployEnabled} onEnabledChange={(v) => {
            setDeployEnabled(v);
            if (!v) setGenerateDeployManifest(false);
          }}>
            <div
              style={{
                background: DS.surface,
                border: `1px solid ${DS.border}`,
                borderRadius: 10,
                padding: 14,
                marginBottom: 14,
              }}
            >
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                <Toggle checked={generateDeployManifest} onChange={setGenerateDeployManifest} />
                <span style={{ fontSize: 13, fontWeight: 500, color: DS.text }}>
                  Generate K8s Deployment Manifest with AI
                </span>
              </label>
              <p style={{ fontSize: 11, color: DS.textMuted, marginTop: 8, lineHeight: 1.5 }}>
                AI will generate a Kubernetes Deployment + Service manifest.
              </p>
              {generateDeployManifest && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, marginTop: 12 }}>
                  <Field label="Replicas">
                    <input type="number" min="1" placeholder="1" value={replicas}
                      onChange={(e) => setReplicas(e.target.value)} style={fieldStyle} />
                  </Field>
                </div>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
              <Field label="Cluster Name">
                <input type="text" placeholder="e.g., flounder-nonprod-use2-aks" value={clusterName}
                  onChange={(e) => setClusterName(e.target.value)} style={fieldStyle} />
              </Field>
              <Field label="Namespace">
                <input type="text" placeholder="e.g., tli-dev-ns" value={namespace}
                  onChange={(e) => setNamespace(e.target.value)} style={fieldStyle} />
              </Field>
              <Field label="Deployment Name">
                <input type="text" placeholder="e.g., tli-case-service" value={deploymentName}
                  onChange={(e) => setDeploymentName(e.target.value)} style={fieldStyle} />
              </Field>
              <Field label="Container Name">
                <input type="text" placeholder="e.g., tli-case-service" value={containerName}
                  onChange={(e) => setContainerName(e.target.value)} style={fieldStyle} />
              </Field>
              <Field label="Deployment Manifest Filename" span>
                <input type="text" placeholder="e.g., tli-case-service-deployment-svc-dev.yaml" value={deploymentFile}
                  onChange={(e) => setDeploymentFile(e.target.value)} style={fieldStyle} />
              </Field>
            </div>
          </SectionCard>

          {/* Submit */}
          <Button
            type="submit"
            size="lg"
            disabled={running || !projectId || !agentPoolName}
            style={{
              background: DS.cyan,
              width: "100%",
              justifyContent: "center",
              opacity: running || !projectId || !agentPoolName ? 0.5 : 1,
            }}
          >
            <NavIcon type="zap" color="#fff" size={14} />
            {running ? "Generating Pipeline..." : "Generate Pipeline & Create PR"}
          </Button>
        </form>

        {/* Right: Progress + Log */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
          {/* Pipeline Progress */}
          <div style={cardStyle}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: DS.text, margin: 0, marginBottom: 14 }}>
              Pipeline Progress
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              {visibleAgents.map((agent, i) => (
                <div key={agent} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {i > 0 && (
                    <div
                      style={{
                        width: 24,
                        height: 1,
                        background: agents[agent] !== "idle" ? DS.cyan : DS.border,
                      }}
                    />
                  )}
                  <Badge color={agentStatusBadge[agents[agent]].color} dot={agents[agent] !== "idle"}>
                    {agentLabels[agent]}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Agent Log */}
          <div style={{ ...cardStyle, padding: 0, overflow: "hidden" }}>
            <div
              style={{
                padding: "14px 18px",
                borderBottom: `1px solid ${DS.border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h3 style={{ fontSize: 14, fontWeight: 600, color: DS.text, margin: 0 }}>
                Agent Log
              </h3>
              <span style={{ fontSize: 11, color: DS.textMuted, fontFamily: FONT_MONO }}>
                {messages.length} lines
              </span>
            </div>
            <div
              style={{
                padding: 16,
                maxHeight: 280,
                overflowY: "auto",
                background: DS.bg,
                fontFamily: FONT_MONO,
                fontSize: 12,
              }}
            >
              {messages.length === 0 ? (
                <p style={{ color: DS.textMuted, margin: 0 }}>Waiting for pipeline to start...</p>
              ) : (
                messages.map((msg, i) => (
                  <div key={i} style={{ color: DS.textSub, lineHeight: 1.6 }}>
                    {msg}
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {error && (
            <div
              style={{
                background: DS.redLt,
                border: `1px solid ${DS.red}44`,
                borderRadius: 8,
                padding: "10px 14px",
                fontSize: 13,
                color: DS.red,
              }}
            >
              {error}
            </div>
          )}

          {generatedDockerfile && (
            <CodePanel title="Generated Dockerfile" code={generatedDockerfile} />
          )}
          {generatedDeployManifest && (
            <CodePanel title="Generated K8s Manifest" code={generatedDeployManifest} />
          )}
          {generatedYaml && (
            <CodePanel title="Generated YAML" code={generatedYaml} />
          )}

          {prUrl && (
            <div
              style={{
                background: DS.greenLt,
                border: `1px solid ${DS.green}44`,
                borderRadius: 12,
                padding: 16,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: `${DS.green}22`,
                  color: DS.green,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <NavIcon type="check" color={DS.green} size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: DS.text, margin: 0 }}>
                  PR Created Successfully
                </p>
                <a
                  href={prUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: 12,
                    color: DS.green,
                    textDecoration: "none",
                    wordBreak: "break-all",
                  }}
                >
                  {prUrl}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CodePanel({ title, code }: { title: string; code: string }) {
  return (
    <div style={{ ...cardStyle, padding: 0, overflow: "hidden" }}>
      <div
        style={{
          padding: "14px 18px",
          borderBottom: `1px solid ${DS.border}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <h3 style={{ fontSize: 14, fontWeight: 600, color: DS.text, margin: 0 }}>{title}</h3>
        <button
          onClick={() => navigator.clipboard.writeText(code)}
          style={{
            background: "transparent",
            border: "none",
            color: DS.cyan,
            fontSize: 12,
            fontWeight: 500,
            cursor: "pointer",
            padding: 0,
          }}
        >
          Copy
        </button>
      </div>
      <pre
        style={{
          margin: 0,
          padding: 16,
          fontFamily: FONT_MONO,
          fontSize: 12,
          color: DS.textSub,
          background: DS.bg,
          maxHeight: 320,
          overflow: "auto",
          whiteSpace: "pre",
        }}
      >
        {code}
      </pre>
    </div>
  );
}
