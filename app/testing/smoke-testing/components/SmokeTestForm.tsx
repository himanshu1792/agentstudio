"use client";

import { useState } from "react";
import type { ApplicationListItem } from "@/lib/applications";
import type { GroupedRepositories } from "@/lib/scenarios";
import { DS, NavIcon, Card, Field, inputStyle, FONT_MONO } from "@/components/studio";

interface SmokeTestFormProps {
  applications: ApplicationListItem[];
  repositoriesByApp: GroupedRepositories;
  onSubmit: (data: { inputText: string; applicationId: string; repositoryId: string; adoTicket?: string; testData?: string }) => void;
  disabled: boolean;
}

export function SmokeTestForm({
  applications,
  repositoriesByApp,
  onSubmit,
  disabled,
}: SmokeTestFormProps) {
  const [selectedAppId, setSelectedAppId] = useState("");
  const [inputText, setInputText] = useState("");
  const [testData, setTestData] = useState("");
  const [adoTicket, setAdoTicket] = useState("");
  const [repositoryId, setRepositoryId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredRepos = selectedAppId ? repositoriesByApp[selectedAppId] || [] : [];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    const trimmedInput = inputText.trim();
    const trimmedAdoTicket = adoTicket.trim();

    if (!trimmedAdoTicket && trimmedInput.length < 10) {
      newErrors.inputText = "Provide at least 10 characters, or provide an ADO ticket.";
    }
    if (!selectedAppId) newErrors.applicationId = "Select an application.";
    if (!repositoryId) newErrors.repositoryId = "Select a repository.";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    onSubmit({
      inputText: trimmedInput,
      applicationId: selectedAppId,
      repositoryId,
      adoTicket: trimmedAdoTicket || undefined,
      testData: testData.trim() || undefined,
    });
  }

  const accent = DS.indigo; // Exploratory accent (per redesign)

  return (
    <Card style={{ padding: "18px 20px" }}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: DS.text }}>
          Describe the E2E test or link an ADO work item
        </div>

        <Field label="Additional rules">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={disabled}
            rows={4}
            placeholder="Optional when an ADO ticket is provided. Add extra rules like environment notes, priority flows, or exclusions."
            style={{
              ...inputStyle,
              resize: "vertical",
              lineHeight: 1.6,
              borderColor: errors.inputText ? DS.red : DS.border,
              opacity: disabled ? 0.5 : 1,
            }}
          />
          {errors.inputText && (
            <span style={{ fontSize: 11, color: DS.red, marginTop: 4 }}>{errors.inputText}</span>
          )}
        </Field>

        <Field
          label="Test Data (optional)"
          hint="Concrete values the tests should use — logins, form inputs, sample records. The Analyst and Prompt Builder will use these exact values."
        >
          <textarea
            value={testData}
            onChange={(e) => setTestData(e.target.value)}
            disabled={disabled}
            rows={3}
            placeholder={"e.g.\nusername: qa.user@example.com\nproduct name: Blue Widget\nquantity: 3"}
            style={{
              ...inputStyle,
              resize: "vertical",
              lineHeight: 1.6,
              fontFamily: FONT_MONO,
              opacity: disabled ? 0.5 : 1,
            }}
          />
        </Field>

        <Field
          label="ADO Ticket (optional)"
          hint="Paste a work item ID or URL. If provided, acceptance criteria become the primary scenario source."
        >
          <input
            type="text"
            value={adoTicket}
            onChange={(e) => setAdoTicket(e.target.value)}
            disabled={disabled}
            placeholder="e.g. AB#12345 or https://dev.azure.com/org/project/_workitems/edit/12345"
            style={{
              ...inputStyle,
              fontFamily: FONT_MONO,
              opacity: disabled ? 0.5 : 1,
            }}
          />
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
