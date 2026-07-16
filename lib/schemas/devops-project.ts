import { z } from "zod";
import { parseAdoUrl, parseGitHubUrl } from "@/lib/repository-utils";

function isValidGitHubRepoUrl(repoUrl: string): boolean {
  try {
    parseGitHubUrl(repoUrl);
    return true;
  } catch {
    return false;
  }
}

function isValidAdoRepoUrl(repoUrl: string): boolean {
  try {
    parseAdoUrl(repoUrl);
    return true;
  } catch {
    return false;
  }
}

export const devOpsProjectSchema = z
  .object({
    name: z.string().min(1, { error: "Service name is required" }).max(100),
    provider: z.enum(["github", "ado"], { error: "Select a provider" }),
    repoUrl: z.string().url({ error: "Must be a valid URL" }),
    pat: z.string().min(1, { error: "Personal Access Token is required" }),
    organization: z.string().nullable().optional(),
    triggerBranch: z.string().min(1, { error: "Trigger branch is required" }),
    appType: z.enum(["java", "node", "python"], { error: "Select an application type" }),
    buildTool: z.string().min(1, { error: "Build tool is required" }),
  })
  .refine(
    (data) => {
      if (data.provider === "github") return isValidGitHubRepoUrl(data.repoUrl);
      if (data.provider === "ado") return isValidAdoRepoUrl(data.repoUrl);
      return false;
    },
    { message: "Invalid repository URL for the selected provider", path: ["repoUrl"] }
  )
  .refine(
    (data) => {
      if (data.provider === "ado" && (!data.organization || data.organization.trim() === "")) {
        return false;
      }
      return true;
    },
    { message: "Organization name is required for Azure DevOps", path: ["organization"] }
  );

export type DevOpsProjectSchemaInput = z.infer<typeof devOpsProjectSchema>;
