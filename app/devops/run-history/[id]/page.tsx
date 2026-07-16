import Link from "next/link";
import { notFound } from "next/navigation";
import { getPipelineRun } from "@/lib/devops/pipeline-runs";

const statusConfig: Record<string, { label: string; dotColor: string; bg: string; text: string }> = {
  completed:   { label: "Completed", dotColor: "#10B981", bg: "bg-emerald-50",  text: "text-emerald-700" },
  failed:      { label: "Failed",    dotColor: "#EF4444", bg: "bg-red-50",      text: "text-red-700" },
  in_progress: { label: "Running",   dotColor: "#F59E0B", bg: "bg-amber-50",    text: "text-amber-700" },
  queued:      { label: "Queued",    dotColor: "#6B7280", bg: "bg-gray-50",     text: "text-gray-600" },
};

export default async function PipelineRunDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const run = await getPipelineRun(id);

  if (!run) notFound();

  const cfg = statusConfig[run.status] ?? statusConfig.queued;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link href="/devops/run-history" className="text-sm text-gray-400 hover:text-gray-600">
              Run History
            </Link>
            <span className="text-gray-300">/</span>
            <span className="text-sm font-medium text-gray-900">{run.project.name}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Pipeline Run
          </h1>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${cfg.bg} ${cfg.text}`}>
          <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: cfg.dotColor }} />
          {cfg.label}
        </span>
      </div>

      {/* Config Summary */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Configuration</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-xs text-gray-400">App Type</span>
            <p className="font-medium text-gray-900">{run.project.appType}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400">Build Tool</span>
            <p className="font-medium text-gray-900">{run.project.buildTool}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400">Agent Pool</span>
            <p className="font-medium text-gray-900">{run.agentPoolName}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400">Skip Tests</span>
            <p className="font-medium text-gray-900">{run.skipTests ? "Yes" : "No"}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400">Docker</span>
            <p className="font-medium text-gray-900">{run.dockerEnabled ? "Enabled" : "Disabled"}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400">Deployment</span>
            <p className="font-medium text-gray-900">{run.deployEnabled ? "Enabled" : "Disabled"}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400">Trigger Branch</span>
            <p className="font-medium text-gray-900">{run.project.triggerBranch}</p>
          </div>
          <div>
            <span className="text-xs text-gray-400">Provider</span>
            <p className="font-medium text-gray-900">{run.project.provider === "github" ? "GitHub" : "Azure DevOps"}</p>
          </div>
        </div>
      </div>

      {/* Error */}
      {run.errorMessage && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          <strong>Error:</strong> {run.errorMessage}
        </div>
      )}

      {/* PR Link */}
      {run.prUrl && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M6 10L9 13L14 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-emerald-900">PR Created</p>
              <a href={run.prUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-emerald-700 hover:underline break-all">
                {run.prUrl}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Generated YAML */}
      {run.generatedYaml && (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">Generated YAML</h3>
            <button
              onClick={undefined}
              className="text-xs font-medium text-teal-600 hover:text-teal-700"
            >
              Copy
            </button>
          </div>
          <pre className="p-4 text-xs overflow-x-auto max-h-[600px] bg-gray-950 text-gray-300">
            {run.generatedYaml}
          </pre>
        </div>
      )}
    </div>
  );
}
