"use client";

import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ScenarioView } from "@/lib/scenarios";

/** Strip wrapping ```markdown ... ``` code fences from AI output */
function stripCodeFence(text: string): string {
  return text.replace(/^```(?:markdown)?\s*\n?/, "").replace(/\n?```\s*$/, "");
}

interface RunDetailClientProps {
  scenario: ScenarioView;
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function RunDetailClient({ scenario }: RunDetailClientProps) {
  const isExploratory = ["regression", "exploratory"].includes(scenario.type);
  const runTypeLabel = isExploratory ? "Exploratory Test" : "E2E Test";
  const runTypeClass = isExploratory
    ? "border-violet-500/30 bg-violet-500/12 text-violet-300"
    : "border-blue-500/30 bg-blue-500/12 text-blue-300";

  const statusMeta = (() => {
    if (scenario.status === "completed") {
      return {
        dot: "bg-emerald-400",
        className: "border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
        label: "completed",
      };
    }
    if (scenario.status === "failed") {
      return {
        dot: "bg-red-400",
        className: "border-red-500/30 bg-red-500/12 text-red-300",
        label: "failed",
      };
    }
    if (scenario.status === "in_progress") {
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
  })();

  return (
    <div className="space-y-4">
      <Link
        href="/testing/run-history"
        className="group inline-flex items-center gap-1.5 rounded-md border border-[#24324e] bg-[#10182c] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-[#16233f] hover:text-slate-100"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform group-hover:-translate-x-0.5">
          <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to Run History
      </Link>

      <div className="rounded-xl border border-[#1e2a45] bg-[#0d1425]/80 p-5">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-white">
                <path d="M12 8V12L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-100">Run Details</h1>
            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase ${runTypeClass}`}>
              {runTypeLabel}
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${statusMeta.className}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
            {statusMeta.label}
          </span>
        </div>

        <div className="mb-4 h-px bg-gradient-to-r from-[#2a3a5c] via-[#1a2742] to-transparent" />

        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
          <span className="flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="1.5" y="1.5" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.2" />
              <path d="M1.5 4.5H12.5" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            {scenario.application.name}
          </span>
          <span className="text-slate-600">&middot;</span>
          <span>{scenario.repository.provider === "github" ? "GitHub" : "Azure DevOps"}</span>
          <span className="text-slate-600">&middot;</span>
          <span>{formatDate(scenario.createdAt)}</span>
        </div>
      </div>

      <div className="rounded-xl border border-[#1e2a45] bg-[#0d1425]/80 p-5">
        <div className="mb-4 flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-amber-500">
            <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 2V8H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h2 className="text-lg font-semibold text-slate-100">Original Input</h2>
        </div>
        <div className="whitespace-pre-wrap rounded-lg border border-[#24324e] bg-[#0b1222] p-4 text-sm text-slate-200">
          {scenario.inputText}
        </div>
      </div>

      {["regression", "exploratory"].includes(scenario.type) && (
        <div className="rounded-xl border border-[#1e2a45] bg-[#0d1425]/80 p-5">
          <div className="mb-4 flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-violet-500">
              <path d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5C15 6.10457 14.1046 7 13 7H11C9.89543 7 9 6.10457 9 5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h2 className="text-lg font-semibold text-slate-100">Test Plan</h2>
          </div>
          {scenario.testPlan ? (
            <div className="prose prose-sm prose-invert max-w-none rounded-lg border border-[#24324e] bg-[#0b1222] p-4 prose-headings:text-slate-100 prose-strong:text-slate-100 prose-li:text-slate-300">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{stripCodeFence(scenario.testPlan)}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-sm italic text-slate-400">No test plan generated.</p>
          )}
        </div>
      )}

      {!["regression", "exploratory"].includes(scenario.type) && (
        <div className="rounded-xl border border-[#1e2a45] bg-[#0d1425]/80 p-5">
          <div className="mb-4 flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-sky-500">
              <path d="M12 20H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M16.5 3.50023C16.8978 3.1024 17.4374 2.87891 18 2.87891C18.2786 2.87891 18.5544 2.93378 18.8118 3.04038C19.0692 3.14699 19.303 3.30317 19.5 3.50023C19.697 3.69729 19.8532 3.93106 19.9598 4.18849C20.0665 4.44591 20.1213 4.72168 20.1213 5.00023C20.1213 5.27878 20.0665 5.55455 19.9598 5.81197C19.8532 6.0694 19.697 6.30317 19.5 6.50023L7 19.0002L3 20.0002L4 16.0002L16.5 3.50023Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h2 className="text-lg font-semibold text-slate-100">Refined Prompt</h2>
          </div>
          {scenario.refinedPrompt ? (
            <div className="prose prose-sm prose-invert max-w-none rounded-lg border border-[#24324e] bg-[#0b1222] p-4 prose-headings:text-slate-100 prose-strong:text-slate-100 prose-li:text-slate-300">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{stripCodeFence(scenario.refinedPrompt)}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-sm italic text-slate-400">No refined prompt generated.</p>
          )}
        </div>
      )}

      <div className="rounded-xl border border-[#1e2a45] bg-[#0d1425]/80 p-5">
        <div className="mb-4 flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-amber-500">
            <path d="M16 18L22 12L16 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8 6L2 12L8 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h2 className="text-lg font-semibold text-slate-100">Generated Script</h2>
        </div>
        {scenario.generatedScript ? (
          <pre className="overflow-x-auto rounded-lg border border-[#24324e] bg-[#0b1222] p-4 text-sm text-slate-200">
            <code>{scenario.generatedScript}</code>
          </pre>
        ) : (
          <p className="text-sm italic text-slate-400">No script generated.</p>
        )}
      </div>

      {scenario.reportMarkdown && (
        <div className="rounded-xl border border-[#1e2a45] bg-[#0d1425]/80 p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-indigo-400">
                <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M14 2V8H20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M16 13H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M16 17H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M10 9H9H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h2 className="text-lg font-semibold text-slate-100">Test Report</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(scenario.reportMarkdown ?? "");
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#24324e] bg-[#10182c] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-[#16233f] hover:text-slate-100"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M5 15H4C2.89543 15 2 14.1046 2 13V4C2 2.89543 2.89543 2 4 2H13C14.1046 2 15 2.89543 15 4V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Copy
              </button>
              <a
                href={`data:text/markdown;charset=utf-8,${encodeURIComponent(scenario.reportMarkdown ?? "")}`}
                download={`report-${scenario.id}.md`}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#24324e] bg-[#10182c] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-[#16233f] hover:text-slate-100"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M12 15V3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Download
              </a>
            </div>
          </div>
          <div className="prose prose-sm prose-invert max-w-none rounded-lg border border-[#24324e] bg-[#0b1222] p-4 prose-headings:text-slate-100 prose-strong:text-slate-100 prose-li:text-slate-300 prose-code:text-indigo-300">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{stripCodeFence(scenario.reportMarkdown)}</ReactMarkdown>
          </div>
        </div>
      )}

      {scenario.prUrl && (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-green-600">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-white">
                <path d="M18 15L18 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M15 18H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6 9V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="6" cy="6" r="3" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-emerald-200">Pull Request</h2>
          </div>
          <a
            href={scenario.prUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/20 px-4 py-2 text-sm font-medium text-emerald-100 transition-colors hover:bg-emerald-500/30"
          >
            View Pull Request
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5.25 2.33H2.33V11.67H11.67V8.75" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M7.58 1.17H12.83V6.42" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12.83 1.17L5.83 8.17" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      )}

      {scenario.status === "failed" && (
        <div className="rounded-xl border border-rose-500/25 bg-rose-500/8 p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-red-600">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-white">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                <path d="M15 9L9 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 9L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-rose-200">Error Details</h2>
          </div>
          <div className="rounded-lg border border-rose-500/30 bg-[#2a0f19]/60 p-4 text-sm text-rose-200">
            {scenario.errorMessage || "An unknown error occurred."}
          </div>
        </div>
      )}
    </div>
  );
}
