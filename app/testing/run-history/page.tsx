import Link from "next/link";
import { listScenarios } from "@/lib/scenarios";

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) return "just now";
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes !== 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
  if (diffDays < 30) return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function RunHistoryPage() {
  const scenarios = await listScenarios();

  const typeBadgeClass = (type: string) =>
    type === "exploratory" || type === "regression"
      ? "border-violet-500/30 bg-violet-500/12 text-violet-300"
      : "border-blue-500/30 bg-blue-500/12 text-blue-300";

  const typeLabel = (type: string) =>
    type === "exploratory" || type === "regression" ? "exploratory" : "e2e";

  const statusMeta = (status: string) => {
    if (status === "completed") {
      return {
        dot: "bg-emerald-400",
        className: "border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
        label: "completed",
      };
    }
    if (status === "failed") {
      return {
        dot: "bg-red-400",
        className: "border-red-500/30 bg-red-500/12 text-red-300",
        label: "failed",
      };
    }
    if (status === "in_progress") {
      return {
        dot: "bg-amber-400",
        className: "border-amber-500/30 bg-amber-500/12 text-amber-300",
        label: "running",
      };
    }
    return {
      dot: "bg-slate-400",
      className: "border-slate-500/30 bg-slate-500/12 text-slate-300",
      label: "queued",
    };
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#1e2a45] bg-[#0d1425]/80 p-4">
        <h1 className="text-xl font-semibold tracking-tight text-slate-100">Run History</h1>
        <p className="mt-1 text-xs text-slate-400">
          All past test generation runs with output and PR links.
        </p>
      </div>

      {scenarios.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#2a3654] bg-[#0f172a]/70 px-6 py-16 text-center">
          <p className="text-sm font-medium text-slate-200">No runs yet</p>
          <p className="mt-1 text-xs text-slate-400">Execute a test run to populate this table.</p>
          <Link
            href="/testing/smoke-testing"
            className="mt-4 inline-flex rounded-md border border-[#2a3654] bg-[#121b30] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#17233d]"
          >
            Go to E2E Testing
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#1e2a45] bg-[#0b1222]/85">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse">
              <thead>
                <tr className="border-b border-[#1e2a45] bg-[#0f172a]/80 text-left">
                  <th className="px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Description
                  </th>
                  <th className="px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Application
                  </th>
                  <th className="px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Type
                  </th>
                  <th className="px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Repo
                  </th>
                  <th className="px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Status
                  </th>
                  <th className="px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    PR
                  </th>
                  <th className="px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((scenario) => {
                  const status = statusMeta(scenario.status);
                  return (
                    <tr
                      key={scenario.id}
                      className="border-b border-[#18233b] text-sm text-slate-300 transition-colors hover:bg-[#121d35]/70"
                    >
                      <td className="max-w-[420px] px-4 py-3">
                        <Link
                          href={`/testing/run-history/${scenario.id}`}
                          className="line-clamp-1 font-medium text-slate-100 hover:text-violet-300"
                        >
                          {scenario.inputText}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-400">{scenario.application.name}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase ${typeBadgeClass(scenario.type)}`}
                        >
                          {typeLabel(scenario.type)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {scenario.repository.provider === "github" ? "GitHub" : "Azure DevOps"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${status.className}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {scenario.prUrl ? (
                          <a
                            href={scenario.prUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-emerald-300 hover:text-emerald-200"
                          >
                            #PR
                          </a>
                        ) : (
                          <span className="text-slate-600">--</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatRelativeTime(scenario.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
