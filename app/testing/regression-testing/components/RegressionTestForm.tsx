"use client";

import { useState } from "react";
import type { ApplicationListItem } from "@/lib/applications";
import type { GroupedRepositories } from "@/lib/scenarios";
import { DS, NavIcon, Card, Field, inputStyle } from "@/components/studio";

interface RegressionTestFormProps {
  applications: ApplicationListItem[];
  repositoriesByApp: GroupedRepositories;
  onSubmit: (data: { targetUrl: string; applicationId: string; repositoryId: string }) => void;
  disabled: boolean;
}

export function RegressionTestForm({
  applications,
  repositoriesByApp,
  onSubmit,
  disabled,
}: RegressionTestFormProps) {
  const [selectedAppId, setSelectedAppId] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [repositoryId, setRepositoryId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredRepos = selectedAppId ? repositoriesByApp[selectedAppId] || [] : [];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!targetUrl.trim()) newErrors.targetUrl = "Target URL is required.";
    else {
      try {
        new URL(targetUrl);
      } catch {
        newErrors.targetUrl = "Enter a valid URL (including http:// or https://).";
      }
    }
    if (!selectedAppId) newErrors.applicationId = "Select an application.";
    if (!repositoryId) newErrors.repositoryId = "Select a repository.";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    onSubmit({
      targetUrl: targetUrl.trim(),
      applicationId: selectedAppId,
      repositoryId,
    });
  }

  const accent = DS.green;

  return (
    <Card style={{ padding: "18px 20px" }}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: DS.text }}>
          Describe the exploratory test
        </div>

        <Field
          label="Target URL"
          hint="The AI agent will autonomously explore this page and generate Playwright scripts."
        >
          <input
            type="url"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            disabled={disabled}
            placeholder="https://app.example.com/dashboard"
            style={{
              ...inputStyle,
              borderColor: errors.targetUrl ? DS.red : DS.border,
              opacity: disabled ? 0.5 : 1,
            }}
          />
          {errors.targetUrl && (
            <span style={{ fontSize: 11, color: DS.red, marginTop: 4 }}>{errors.targetUrl}</span>
          )}
        </Field>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Field label="Application">
            <select
              value={selectedAppId}
              onChange={(e) => {
                setSelectedAppId(e.target.value);
                setRepositoryId("");
              }}
              disabled={disabled}
              style={{
                ...inputStyle,
                cursor: disabled ? "not-allowed" : "pointer",
                borderColor: errors.applicationId ? DS.red : DS.border,
                opacity: disabled ? 0.5 : 1,
              }}
            >
              <option value="">Select application…</option>
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name}
                </option>
              ))}
            </select>
            {errors.applicationId && (
              <span style={{ fontSize: 11, color: DS.red, marginTop: 4 }}>
                {errors.applicationId}
              </span>
            )}
          </Field>

          <Field label="Repository">
            <select
              value={repositoryId}
              onChange={(e) => setRepositoryId(e.target.value)}
              disabled={disabled || !selectedAppId}
              style={{
                ...inputStyle,
                cursor: disabled || !selectedAppId ? "not-allowed" : "pointer",
                borderColor: errors.repositoryId ? DS.red : DS.border,
                opacity: disabled || !selectedAppId ? 0.5 : 1,
              }}
            >
              <option value="">
                {selectedAppId ? "Select repository…" : "Select an application first"}
              </option>
              {filteredRepos.map((repo) => (
                <option key={repo.id} value={repo.id}>
                  {repo.repoUrl}
                </option>
              ))}
            </select>
            {errors.repositoryId && (
              <span style={{ fontSize: 11, color: DS.red, marginTop: 4 }}>
                {errors.repositoryId}
              </span>
            )}
          </Field>
        </div>

        <button
          type="submit"
          disabled={disabled}
          style={{
            width: "100%",
            padding: "9px 16px",
            borderRadius: 8,
            border: "none",
            background: accent,
            color: "#fff",
            fontSize: 13,
            fontWeight: 500,
            cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.6 : 1,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
            fontFamily: "inherit",
            transition: "all 0.12s",
          }}
        >
          {disabled ? (
            <>
              <span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>◌</span>
              Generating…
            </>
          ) : (
            <>
              <NavIcon type="play" color="#fff" size={13} />
              Generate Script
            </>
          )}
        </button>
      </form>
    </Card>
  );
}
