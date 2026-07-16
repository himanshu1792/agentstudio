"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { connectRepositoryAction } from "@/lib/actions/repositories";
import type { ActionState } from "@/lib/actions/applications";
import { PasswordField } from "@/app/testing/applications/components/PasswordField";
import { slugify } from "@/lib/repository-utils";

interface ConnectRepoModalProps {
  applicationId: string;
  applicationName: string;
  isOpen: boolean;
  onClose: () => void;
}

const initialState: ActionState = {
  success: false,
};

export function ConnectRepoModal({
  applicationId,
  applicationName,
  isOpen,
  onClose,
}: ConnectRepoModalProps) {
  const [provider, setProvider] = useState<"github" | "ado">("github");
  const action = connectRepositoryAction.bind(null, applicationId);
  const [state, formAction, pending] = useActionState(action, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  // Close modal on success
  useEffect(() => {
    if (state.success) {
      onClose();
    }
  }, [state.success, onClose]);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !pending) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, pending, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === backdropRef.current && !pending) onClose();
      }}
    >
      <div className="relative mx-4 w-full max-w-lg rounded-xl border border-[#1e2a45] bg-[#0d1425] p-6 shadow-xl">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-md p-1 text-slate-500 transition-colors hover:bg-[#16233f] hover:text-slate-200"
          aria-label="Close modal"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M15 5L5 15M5 5L15 15"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Title */}
        <h2 className="mb-6 text-lg font-semibold text-slate-100">
          Connect Repository
        </h2>

        {/* General error message (PAT validation errors) */}
        {state.message && !state.success && (
          <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200">
            {state.message}
          </div>
        )}

        {/* Form */}
        <form ref={formRef} action={formAction} className="space-y-4">
          {/* Hidden provider input */}
          <input type="hidden" name="provider" value={provider} />

          {/* Provider Toggle */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-200">
              Provider
            </label>
            <div className="flex rounded-lg border border-[#24324e] bg-[#0b1222] p-0.5">
              <button
                type="button"
                onClick={() => setProvider("github")}
                className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
                  provider === "github"
                    ? "bg-[#16233f] text-slate-100 shadow-sm"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                GitHub
              </button>
              <button
                type="button"
                onClick={() => setProvider("ado")}
                className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
                  provider === "ado"
                    ? "bg-[#16233f] text-slate-100 shadow-sm"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                Azure DevOps
              </button>
            </div>
          </div>

          {/* Repository URL */}
          <div>
            <label
              htmlFor="repoUrl"
              className="mb-1.5 block text-sm font-medium text-slate-200"
            >
              Repository URL
            </label>
            <input
              id="repoUrl"
              name="repoUrl"
              type="text"
              className={`w-full rounded-lg border bg-[#0b1222] px-3 py-2 text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${
                state.errors?.repoUrl
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                  : "border-[#24324e] hover:border-[#2f4266]"
              }`}
              placeholder={
                provider === "github"
                  ? "https://github.com/org/repo"
                  : "https://dev.azure.com/org/project/_git/repo"
              }
            />
            {state.errors?.repoUrl && (
              <p className="mt-1.5 text-xs text-rose-300">
                {state.errors.repoUrl[0]}
              </p>
            )}
          </div>

          {/* Organization (ADO only) */}
          {provider === "ado" && (
            <div>
              <label
                htmlFor="organization"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                Organization
              </label>
              <input
                id="organization"
                name="organization"
                type="text"
                className={`w-full rounded-lg border bg-[#0b1222] px-3 py-2 text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${
                  state.errors?.organization
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                    : "border-[#24324e] hover:border-[#2f4266]"
                }`}
                placeholder="Organization name"
              />
              {state.errors?.organization && (
                  <p className="mt-1.5 text-xs text-rose-300">
                  {state.errors.organization[0]}
                </p>
              )}
            </div>
          )}

          {/* Personal Access Token */}
          <PasswordField
            name="pat"
            label="Personal Access Token"
            error={state.errors?.pat}
          />

          {/* Output Folder */}
          <div>
            <label
              htmlFor="outputFolder"
              className="mb-1.5 block text-sm font-medium text-slate-200"
            >
              Output Folder
            </label>
            <input
              id="outputFolder"
              name="outputFolder"
              type="text"
              defaultValue={`tests/${slugify(applicationName)}`}
              className={`w-full rounded-lg border bg-[#0b1222] px-3 py-2 text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${
                state.errors?.outputFolder
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                  : "border-[#24324e] hover:border-[#2f4266]"
              }`}
              placeholder="tests/my-web-app"
            />
            {state.errors?.outputFolder && (
              <p className="mt-1.5 text-xs text-rose-300">
                {state.errors.outputFolder[0]}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#24324e] px-4 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-[#16233f]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-2 rounded-md border border-blue-500/40 bg-blue-500/25 px-4 py-2 text-sm font-medium text-blue-100 transition-colors hover:bg-blue-500/35 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending && (
                <svg
                  className="h-4 w-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              )}
              {pending ? "Connecting..." : "Connect Repository"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
