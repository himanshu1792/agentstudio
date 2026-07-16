import Link from "next/link";
import type { ApplicationListItem } from "@/lib/applications";

interface ApplicationCardProps {
  application: ApplicationListItem;
}

export function ApplicationCard({ application }: ApplicationCardProps) {
  const host = (() => {
    try {
      return new URL(application.testUrl).host;
    } catch {
      return application.testUrl;
    }
  })();

  return (
    <Link
      href={`/testing/applications/${application.id}`}
      className="group block cursor-pointer rounded-xl border border-[#1e2a45] bg-[#0d1425]/85 p-4 transition-colors duration-150 hover:border-[#2e3f62] hover:bg-[#101a31]"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 text-xs font-semibold text-emerald-300">
            {application.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-100">{application.name}</h3>
            <p className="mt-0.5 truncate text-[11px] text-slate-500">{host}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          active
        </span>
      </div>

      <div>
        <div className="text-2xl font-semibold leading-none tracking-tight text-slate-100">{application.runCount}</div>
        <div className="mt-1 text-[11px] text-slate-500">Test Runs</div>
      </div>
    </Link>
  );
}
