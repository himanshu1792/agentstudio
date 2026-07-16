"use client";

import Link from "next/link";
import { DS, NavIcon, Card, AgentBar, type AgentBarStep } from "@/components/studio";

export type AgentStep = {
  id: string;
  label: string;
  status: "pending" | "active" | "complete" | "failed";
};

const defaultSteps: AgentStep[] = [
  { id: "analyst", label: "Analyst", status: "pending" },
  { id: "prompt_builder", label: "Prompt Builder", status: "pending" },
  { id: "script_generator", label: "Script Generator", status: "pending" },
  { id: "reviewer", label: "Reviewer", status: "pending" },
  { id: "report_generator", label: "Report Generator", status: "pending" },
  { id: "pr_creator", label: "PR Creator", status: "pending" },
];

interface AgentPipelineBarProps {
  steps?: AgentStep[];
  prUrl?: string | null;
}

export function AgentPipelineBar({ steps = defaultSteps, prUrl }: AgentPipelineBarProps) {
  const barSteps: AgentBarStep[] = steps.map((s) => ({
    key: s.id,
    label: s.label,
    status: s.status,
  }));

  return (
    <Card style={{ padding: "16px 18px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
          gap: 12,
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 500, color: DS.textSub }}>Agent Pipeline</span>
        {prUrl && (
          <Link
            href={prUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 10px",
              borderRadius: 6,
              fontSize: 11,
              fontWeight: 500,
              background: DS.green + "18",
              border: `1px solid ${DS.green}40`,
              color: DS.green,
              textDecoration: "none",
            }}
          >
            <NavIcon type="external" color={DS.green} size={11} />
            View PR
          </Link>
        )}
      </div>
      <AgentBar steps={barSteps} />
    </Card>
  );
}
