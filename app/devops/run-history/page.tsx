import Link from "next/link";
import { listPipelineRuns } from "@/lib/devops/pipeline-runs";
import {
  DS,
  FONT_MONO,
  Badge,
  Button,
  Card,
  SectionHeader,
  EmptyState,
  Table,
  Mono,
  NavIcon,
  type AccentColor,
} from "@/components/studio";

function formatRelativeTime(date: Date): string {
  const diffSec = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diffSec < 60) return "just now";
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDuration(start: Date, end: Date): string {
  const sec = Math.max(0, Math.floor((new Date(end).getTime() - new Date(start).getTime()) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

const statusMeta: Record<string, { label: string; color: AccentColor }> = {
  completed:   { label: "completed", color: "green" },
  failed:      { label: "failed",    color: "red" },
  in_progress: { label: "running",   color: "amber" },
  queued:      { label: "queued",    color: "muted" },
};

export default async function DevOpsRunHistoryPage() {
  const runs = await listPipelineRuns();

  return (
    <div>
      <SectionHeader
        title="Run History"
        subtitle="Past pipeline generation runs and their outputs."
      />

      {runs.length === 0 ? (
        <Card>
          <EmptyState
            icon={<NavIcon type="clock" color={DS.cyan} size={22} />}
            title="No runs yet"
            desc="Create a pipeline to see run history here."
            action={
              <Link href="/devops/create-pipeline" style={{ textDecoration: "none" }}>
                <Button size="sm" style={{ background: DS.cyan }}>
                  Create Pipeline
                </Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <Card>
          <Table
            columns={["Project", "Agent Pool", "Docker", "K8s", "Duration", "Status", "Time"]}
            rows={runs.map((run) => {
              const meta = statusMeta[run.status] ?? statusMeta.queued;
              const dockerCell = run.dockerEnabled ? (
                <Badge color="cyan" dot>yes</Badge>
              ) : (
                <span style={{ color: DS.textMuted }}>—</span>
              );
              const k8sCell = run.deployEnabled ? (
                <Badge color="amber" dot>yes</Badge>
              ) : (
                <span style={{ color: DS.textMuted }}>—</span>
              );
              return [
                <Mono key="p">{run.project.name}</Mono>,
                <span key="a" style={{ fontSize: 13, color: DS.textSub }}>{run.agentPoolName}</span>,
                dockerCell,
                k8sCell,
                <span key="d" style={{ fontFamily: FONT_MONO, fontSize: 12, color: DS.textSub }}>
                  {formatDuration(run.createdAt, run.updatedAt)}
                </span>,
                <Badge key="s" color={meta.color} dot>{meta.label}</Badge>,
                <span key="t" style={{ fontFamily: FONT_MONO, fontSize: 11, color: DS.textMuted }}>
                  {formatRelativeTime(run.createdAt)}
                </span>,
              ];
            })}
          />
        </Card>
      )}
    </div>
  );
}
