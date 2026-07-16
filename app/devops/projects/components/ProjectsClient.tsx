"use client";

import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import type { DevOpsProjectListItem } from "@/lib/devops/projects";
import { DS, FONT_MONO, Badge, SectionHeader, Button, NavIcon, Card, EmptyState } from "@/components/studio";

const appTypes = [
  { value: "java", label: "Java" },
  { value: "node", label: "Node.js" },
  { value: "python", label: "Python" },
];

const buildTools: Record<string, Array<{ value: string; label: string }>> = {
  java: [
    { value: "maven", label: "Maven" },
    { value: "gradle", label: "Gradle" },
  ],
  node: [
    { value: "npm", label: "npm" },
    { value: "pnpm", label: "pnpm" },
  ],
  python: [
    { value: "pip", label: "pip" },
  ],
};

const AVATAR_COLORS = [DS.cyan, DS.indigo, DS.amber, DS.green, DS.red];

const fieldStyle: CSSProperties = {
  width: "100%",
  background: DS.bg,
  border: `1px solid ${DS.border}`,
  borderRadius: 8,
  padding: "8px 12px",
  fontSize: 13,
  color: DS.text,
  outline: "none",
};

const labelStyle: CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 500,
  color: DS.textSub,
  marginBottom: 6,
  letterSpacing: "0.02em",
};

const sectionStyle: CSSProperties = {
  background: DS.elevated,
  border: `1px solid ${DS.border}`,
  borderRadius: 12,
  padding: 20,
};

function avatarColor(name: string): string {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

export function ProjectsClient({ projects }: { projects: DevOpsProjectListItem[] }) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    provider: "github" as "github" | "ado",
    repoUrl: "",
    pat: "",
    organization: "",
    triggerBranch: "main",
    appType: "java",
    buildTool: "maven",
    monitoringEnabled: false,
    clusterApiUrl: "",
    clusterAuthToken: "",
    monitorNamespace: "default",
    monitorDeployments: "",
    pollIntervalSec: 60,
  });

  function handleAppTypeChange(appType: string) {
    const tools = buildTools[appType] || [];
    setForm((f) => ({
      ...f,
      appType,
      buildTool: tools[0]?.value || "",
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/devops-projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          provider: form.provider,
          repoUrl: form.repoUrl,
          pat: form.pat,
          organization: form.provider === "ado" ? form.organization : null,
          triggerBranch: form.triggerBranch,
          appType: form.appType,
          buildTool: form.buildTool,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to create project");
      }

      const projectData = await res.json();

      if (form.monitoringEnabled && projectData.id) {
        await fetch(`/api/devops-monitoring/${projectData.id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            monitoringEnabled: true,
            clusterApiUrl: form.clusterApiUrl,
            clusterAuthToken: form.clusterAuthToken,
            monitorNamespace: form.monitorNamespace,
            monitorDeployments: form.monitorDeployments
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            pollIntervalSec: form.pollIntervalSec,
          }),
        });
      }

      setShowForm(false);
      setForm({
        name: "", provider: "github", repoUrl: "", pat: "", organization: "",
        triggerBranch: "main", appType: "java", buildTool: "maven",
        monitoringEnabled: false, clusterApiUrl: "", clusterAuthToken: "",
        monitorNamespace: "default", monitorDeployments: "", pollIntervalSec: 60,
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this project? All pipeline runs will be lost.")) return;
    await fetch(`/api/devops-projects/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div>
      <SectionHeader
        title="Projects"
        subtitle="Register projects for pipeline generation."
        action={
          <Button
            size="sm"
            style={{ background: DS.cyan }}
            onClick={() => setShowForm(!showForm)}
          >
            <NavIcon type="plus" color="#fff" size={12} />
            {showForm ? "Cancel" : "Register Project"}
          </Button>
        }
      />

      {/* Add Project Form */}
      {showForm && (
        <form onSubmit={handleSubmit} style={{ ...sectionStyle, marginBottom: 16 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: DS.text, margin: 0, marginBottom: 16 }}>
            Register New Project
          </h3>

          {error && (
            <div
              style={{
                background: DS.redLt,
                border: `1px solid ${DS.red}44`,
                borderRadius: 8,
                padding: "10px 14px",
                fontSize: 13,
                color: DS.red,
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
            <div>
              <label style={labelStyle}>Service Name</label>
              <input
                type="text"
                required
                placeholder="e.g., tli-case-service"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                style={fieldStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Git Provider</label>
              <select
                value={form.provider}
                onChange={(e) => setForm((f) => ({ ...f, provider: e.target.value as "github" | "ado" }))}
                style={fieldStyle}
              >
                <option value="github">GitHub</option>
                <option value="ado">Azure DevOps</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Repository URL</label>
              <input
                type="url"
                required
                placeholder={form.provider === "github" ? "https://github.com/org/repo" : "https://dev.azure.com/org/project/_git/repo"}
                value={form.repoUrl}
                onChange={(e) => setForm((f) => ({ ...f, repoUrl: e.target.value }))}
                style={fieldStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Personal Access Token</label>
              <input
                type="password"
                required
                placeholder="ghp_xxxx or ADO PAT"
                value={form.pat}
                onChange={(e) => setForm((f) => ({ ...f, pat: e.target.value }))}
                style={fieldStyle}
              />
            </div>

            {form.provider === "ado" && (
              <div>
                <label style={labelStyle}>Organization</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., my-org"
                  value={form.organization}
                  onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
                  style={fieldStyle}
                />
              </div>
            )}

            <div>
              <label style={labelStyle}>Trigger Branch</label>
              <input
                type="text"
                required
                placeholder="e.g., main, development"
                value={form.triggerBranch}
                onChange={(e) => setForm((f) => ({ ...f, triggerBranch: e.target.value }))}
                style={fieldStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Application Type</label>
              <select
                value={form.appType}
                onChange={(e) => handleAppTypeChange(e.target.value)}
                style={fieldStyle}
              >
                {appTypes.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Build Tool</label>
              <select
                value={form.buildTool}
                onChange={(e) => setForm((f) => ({ ...f, buildTool: e.target.value }))}
                style={fieldStyle}
              >
                {(buildTools[form.appType] || []).map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 16 }}>
            <Button variant="secondary" size="sm" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              type="submit"
              disabled={loading}
              style={{ background: DS.cyan }}
            >
              {loading ? "Creating..." : "Create Project"}
            </Button>
          </div>
        </form>
      )}

      {/* Projects List */}
      {projects.length === 0 && !showForm ? (
        <Card>
          <EmptyState
            icon={<NavIcon type="folder" color={DS.cyan} size={22} />}
            title="No projects yet"
            desc="Register your first application to generate pipeline YAML."
            action={
              <Button size="sm" style={{ background: DS.cyan }} onClick={() => setShowForm(true)}>
                Register Project
              </Button>
            }
          />
        </Card>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
          {projects.map((project) => {
            const color = avatarColor(project.name);
            return (
              <div
                key={project.id}
                style={{
                  background: DS.elevated,
                  border: `1px solid ${DS.border}`,
                  borderRadius: 12,
                  padding: 18,
                  position: "relative",
                  transition: "border-color 0.15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = DS.borderHi)}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = DS.border)}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 8,
                      background: `${color}22`,
                      border: `1px solid ${color}44`,
                      color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 16,
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {project.name.charAt(0).toUpperCase()}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: FONT_MONO,
                          fontSize: 14,
                          fontWeight: 500,
                          color: DS.text,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {project.name}
                      </span>
                      <Badge color={project.monitoringEnabled ? "green" : "muted"} dot>
                        {project.monitoringEnabled ? "active" : "paused"}
                      </Badge>
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: DS.textSub,
                        marginTop: 4,
                        textTransform: "capitalize",
                      }}
                    >
                      {project.appType}/{project.buildTool}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    marginTop: 18,
                    paddingTop: 14,
                    borderTop: `1px solid ${DS.border}`,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 20,
                        fontWeight: 600,
                        color: DS.text,
                        lineHeight: 1,
                      }}
                    >
                      {project.provider === "github" ? "GH" : "ADO"}
                    </div>
                    <div style={{ fontSize: 10, color: DS.textMuted, marginTop: 4, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      Provider
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 12,
                        color: DS.textSub,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {project.triggerBranch}
                    </div>
                    <div style={{ fontSize: 10, color: DS.textMuted, marginTop: 4, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      Branch
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(project.id)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: DS.textMuted,
                      cursor: "pointer",
                      padding: 4,
                      display: "flex",
                    }}
                    title="Delete project"
                    onMouseEnter={(e) => (e.currentTarget.style.color = DS.red)}
                    onMouseLeave={(e) => (e.currentTarget.style.color = DS.textMuted)}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M2 4H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M5 4V2H11V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M3 4L4 14H12L13 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
