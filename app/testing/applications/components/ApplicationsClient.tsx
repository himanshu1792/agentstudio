"use client";

import { useState } from "react";
import type { ApplicationListItem } from "@/lib/applications";
import { ApplicationCard } from "./ApplicationCard";
import { ApplicationModal } from "./ApplicationModal";

interface ApplicationsClientProps {
  applications: ApplicationListItem[];
}

export function ApplicationsClient({
  applications,
}: ApplicationsClientProps) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100">Applications</h1>
          <p className="mt-1 text-xs text-slate-400">
            Register applications to run AI-generated tests against.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-500/20 px-3 py-1.5 text-xs font-medium text-blue-100 transition-colors hover:bg-blue-500/30"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M8 3.33337V12.6667"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3.33301 8H12.6663"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Add Application
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#2a3654] bg-[#0f172a]/70 px-6 py-16">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/15">
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-blue-300"
            >
              <rect
                x="4"
                y="6"
                width="24"
                height="20"
                rx="3"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M4 12H28"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="8" cy="9" r="1" fill="currentColor" />
              <circle cx="11" cy="9" r="1" fill="currentColor" />
              <circle cx="14" cy="9" r="1" fill="currentColor" />
              <path
                d="M16 18V22"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M14 20H18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h2 className="mb-1 text-lg font-semibold text-slate-200">No applications registered yet</h2>
          <p className="mb-6 text-sm text-slate-400">
            Add your first application to start generating tests.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-500/20 px-3 py-1.5 text-xs font-medium text-blue-100 transition-colors hover:bg-blue-500/30"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8 3.33337V12.6667"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M3.33301 8H12.6663"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Add Application
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {applications.map((app) => (
            <ApplicationCard
              key={app.id}
              application={app}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <ApplicationModal
        mode="create"
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </>
  );
}
