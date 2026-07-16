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

export const repositorySchema = z
  .object({
    provider: z.enum(["github", "ado"], { error: "Select a provider" }),
    repoUrl: z.string().url({ error: "Must be a valid URL" }),
    pat: z.string().min(1, { error: "Personal Access Token is required" }),
    // For GitHub this will be null from FormData; for ADO we enforce it via a refine below.
    organization: z.string().nullable().optional(),
    outputFolder: z.string().min(1, { error: "Output folder is required" }),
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
      if (data.provider !== "ado") {
        return true;
      }

      if (data.organization && data.organization.trim() !== "") {
        return true;
      }

      try {
        return !!parseAdoUrl(data.repoUrl).organization;
      } catch {
        return false;
      }
    },
    { message: "Organization name is required for Azure DevOps", path: ["organization"] }
  );

export type RepositoryInput = z.infer<typeof repositorySchema>;
