import { parseGitHubUrl, parseAdoUrl } from "@/lib/repository-utils";

export interface PrCreationResult {
  prUrl: string;
}

// ──────────────── GitHub ────────────────

/**
 * Create a branch, commit a file, and open a PR on GitHub.
 * Uses the GitHub REST API with a Personal Access Token (Bearer auth).
 */
export async function createGitHubPr(
  repoUrl: string,
  pat: string,
  branchName: string,
  filePath: string,
  fileContent: string,
  prTitle: string,
  prBody: string
): Promise<PrCreationResult> {
  const { owner, repo } = parseGitHubUrl(repoUrl);
  const headers: Record<string, string> = {
    Authorization: `Bearer ${pat}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
  const baseUrl = `https://api.github.com/repos/${owner}/${repo}`;

  // 1. Get default branch and its HEAD SHA
  const repoRes = await fetch(baseUrl, { headers });
  if (!repoRes.ok) {
    throw new Error(`GitHub: Failed to get repo info (${repoRes.status})`);
  }
  const repoData = (await repoRes.json()) as { default_branch: string };
  const defaultBranch = repoData.default_branch;

  const refRes = await fetch(
    `${baseUrl}/git/ref/heads/${defaultBranch}`,
    { headers }
  );
  if (!refRes.ok) {
    throw new Error(`GitHub: Failed to get HEAD ref (${refRes.status})`);
  }
  const refData = (await refRes.json()) as { object: { sha: string } };
  const baseSha = refData.object.sha;

  // 2. Create branch
  const createRefRes = await fetch(`${baseUrl}/git/refs`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      ref: `refs/heads/${branchName}`,
      sha: baseSha,
    }),
  });
  // 422 = branch already exists, which is OK (idempotent)
  if (!createRefRes.ok && createRefRes.status !== 422) {
    throw new Error(`GitHub: Failed to create branch (${createRefRes.status})`);
  }

  // 3. Create file on branch
  const contentB64 = Buffer.from(fileContent, "utf-8").toString("base64");
  const createFileRes = await fetch(`${baseUrl}/contents/${filePath}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message: `test: add ${filePath.split("/").pop()} via TestAgent`,
      content: contentB64,
      branch: branchName,
    }),
  });
  if (!createFileRes.ok) {
    throw new Error(`GitHub: Failed to create file (${createFileRes.status})`);
  }

  // 4. Create pull request
  const prRes = await fetch(`${baseUrl}/pulls`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      title: prTitle,
      body: prBody,
      head: branchName,
      base: defaultBranch,
    }),
  });
  if (!prRes.ok) {
    throw new Error(`GitHub: Failed to create PR (${prRes.status})`);
  }
  const prData = (await prRes.json()) as { html_url: string };

  return { prUrl: prData.html_url };
}

// ──────────────── Azure DevOps ────────────────

/**
 * Create a branch, push a file, and open a PR on Azure DevOps.
 * Uses the ADO REST API with a Personal Access Token (Basic auth with :PAT).
 */
export async function createAdoPr(
  repoUrl: string,
  pat: string,
  organization: string,
  branchName: string,
  filePath: string,
  fileContent: string,
  prTitle: string,
  prBody: string
): Promise<PrCreationResult> {
  const { project, repoName } = parseAdoUrl(repoUrl);
  const ZERO_SHA = "0000000000000000000000000000000000000000";
  const credentials = Buffer.from(`:${pat}`).toString("base64");
  const headers: Record<string, string> = {
    Authorization: `Basic ${credentials}`,
    "Content-Type": "application/json",
  };
  const baseUrl = project
    ? `https://dev.azure.com/${organization}/${project}/_apis/git/repositories/${repoName}`
    : `https://dev.azure.com/${organization}/_apis/git/repositories/${repoName}`;

  // 1. Get default branch ref (try main first, then master)
  let defaultRef = await findDefaultRef(baseUrl, headers, "main");
  if (!defaultRef) {
    defaultRef = await findDefaultRef(baseUrl, headers, "master");
  }
  if (!defaultRef) {
    throw new Error("ADO: Could not find default branch (main or master)");
  }
  const defaultBranchName = defaultRef.name; // e.g., refs/heads/main

  // If a rerun uses the same branch name, update from current branch tip.
  const existingSourceRef = await findDefaultRef(baseUrl, headers, branchName);
  const sourceOldObjectId = existingSourceRef?.objectId ?? ZERO_SHA;

  // 2. Create branch + push file in a single push operation
  const pushRes = await fetch(`${baseUrl}/pushes?api-version=7.1`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      refUpdates: [
        {
          name: `refs/heads/${branchName}`,
          oldObjectId: sourceOldObjectId,
        },
      ],
      commits: [
        {
          comment: `test: add ${filePath.split("/").pop()} via TestAgent`,
          changes: [
            {
              changeType: "add",
              item: { path: `/${filePath}` },
              newContent: { content: fileContent, contentType: "rawtext" },
            },
          ],
        },
      ],
    }),
  });

  if (!pushRes.ok) {
    const errBody = await pushRes.text();
    throw new Error(`ADO: Failed to push (${pushRes.status}) — ${errBody}`);
  }

  // 3. Create pull request
  const prRes = await fetch(`${baseUrl}/pullrequests?api-version=7.1`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      sourceRefName: `refs/heads/${branchName}`,
      targetRefName: defaultBranchName,
      title: prTitle,
      description: prBody,
    }),
  });

  if (!prRes.ok) {
    const errBody = await prRes.text();
    throw new Error(`ADO: Failed to create PR (${prRes.status}) — ${errBody}`);
  }

  const prData = (await prRes.json()) as { pullRequestId: number };
  const prUrl = project
    ? `https://dev.azure.com/${organization}/${project}/_git/${repoName}/pullrequest/${prData.pullRequestId}`
    : `https://dev.azure.com/${organization}/_git/${repoName}/pullrequest/${prData.pullRequestId}`;
  return { prUrl };
}

// ──────────────── Multi-File PRs ────────────────

export interface FileChange {
  path: string;
  content: string;
}

/**
 * Create a branch, commit multiple files, and open a PR on GitHub.
 * Uses the Git Data API (trees + commits) for atomic multi-file commits.
 */
export async function createGitHubPrMultiFile(
  repoUrl: string,
  pat: string,
  branchName: string,
  files: FileChange[],
  commitMessage: string,
  prTitle: string,
  prBody: string
): Promise<PrCreationResult> {
  const { owner, repo } = parseGitHubUrl(repoUrl);
  const headers: Record<string, string> = {
    Authorization: `Bearer ${pat}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
  const baseUrl = `https://api.github.com/repos/${owner}/${repo}`;

  // 1. Get default branch and HEAD SHA
  const repoRes = await fetch(baseUrl, { headers });
  if (!repoRes.ok) throw new Error(`GitHub: Failed to get repo info (${repoRes.status})`);
  const repoData = (await repoRes.json()) as { default_branch: string };
  const defaultBranch = repoData.default_branch;

  const refRes = await fetch(`${baseUrl}/git/ref/heads/${defaultBranch}`, { headers });
  if (!refRes.ok) throw new Error(`GitHub: Failed to get HEAD ref (${refRes.status})`);
  const refData = (await refRes.json()) as { object: { sha: string } };
  const baseSha = refData.object.sha;

  // 2. Get base commit's tree SHA
  const commitRes = await fetch(`${baseUrl}/git/commits/${baseSha}`, { headers });
  if (!commitRes.ok) throw new Error(`GitHub: Failed to get base commit (${commitRes.status})`);
  const commitData = (await commitRes.json()) as { tree: { sha: string } };
  const baseTreeSha = commitData.tree.sha;

  // 3. Create blobs for each file
  const treeItems = [];
  for (const file of files) {
    const blobRes = await fetch(`${baseUrl}/git/blobs`, {
      method: "POST",
      headers,
      body: JSON.stringify({ content: file.content, encoding: "utf-8" }),
    });
    if (!blobRes.ok) throw new Error(`GitHub: Failed to create blob for ${file.path} (${blobRes.status})`);
    const blobData = (await blobRes.json()) as { sha: string };
    treeItems.push({
      path: file.path,
      mode: "100644" as const,
      type: "blob" as const,
      sha: blobData.sha,
    });
  }

  // 4. Create tree
  const treeRes = await fetch(`${baseUrl}/git/trees`, {
    method: "POST",
    headers,
    body: JSON.stringify({ base_tree: baseTreeSha, tree: treeItems }),
  });
  if (!treeRes.ok) throw new Error(`GitHub: Failed to create tree (${treeRes.status})`);
  const treeData = (await treeRes.json()) as { sha: string };

  // 5. Create commit
  const newCommitRes = await fetch(`${baseUrl}/git/commits`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      message: commitMessage,
      tree: treeData.sha,
      parents: [baseSha],
    }),
  });
  if (!newCommitRes.ok) throw new Error(`GitHub: Failed to create commit (${newCommitRes.status})`);
  const newCommitData = (await newCommitRes.json()) as { sha: string };

  // 6. Create or update branch ref
  const createRefRes = await fetch(`${baseUrl}/git/refs`, {
    method: "POST",
    headers,
    body: JSON.stringify({ ref: `refs/heads/${branchName}`, sha: newCommitData.sha }),
  });
  if (!createRefRes.ok && createRefRes.status === 422) {
    // Branch exists — update it
    await fetch(`${baseUrl}/git/refs/heads/${branchName}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ sha: newCommitData.sha, force: true }),
    });
  } else if (!createRefRes.ok) {
    throw new Error(`GitHub: Failed to create branch (${createRefRes.status})`);
  }

  // 7. Create PR
  const prRes = await fetch(`${baseUrl}/pulls`, {
    method: "POST",
    headers,
    body: JSON.stringify({ title: prTitle, body: prBody, head: branchName, base: defaultBranch }),
  });
  if (!prRes.ok) throw new Error(`GitHub: Failed to create PR (${prRes.status})`);
  const prData = (await prRes.json()) as { html_url: string };
  return { prUrl: prData.html_url };
}

/**
 * Create a branch, commit multiple files, and open a PR on Azure DevOps.
 * ADO push API natively supports multiple file changes in a single commit.
 */
export async function createAdoPrMultiFile(
  repoUrl: string,
  pat: string,
  organization: string,
  branchName: string,
  files: FileChange[],
  commitMessage: string,
  prTitle: string,
  prBody: string
): Promise<PrCreationResult> {
  const { project, repoName } = parseAdoUrl(repoUrl);
  const ZERO_SHA = "0000000000000000000000000000000000000000";
  const credentials = Buffer.from(`:${pat}`).toString("base64");
  const headers: Record<string, string> = {
    Authorization: `Basic ${credentials}`,
    "Content-Type": "application/json",
  };
  const baseUrl = project
    ? `https://dev.azure.com/${organization}/${project}/_apis/git/repositories/${repoName}`
    : `https://dev.azure.com/${organization}/_apis/git/repositories/${repoName}`;

  // 1. Get default branch
  let defaultRef = await findDefaultRef(baseUrl, headers, "main");
  if (!defaultRef) defaultRef = await findDefaultRef(baseUrl, headers, "master");
  if (!defaultRef) throw new Error("ADO: Could not find default branch (main or master)");
  const defaultBranchName = defaultRef.name;

  const existingSourceRef = await findDefaultRef(baseUrl, headers, branchName);
  const sourceOldObjectId = existingSourceRef?.objectId ?? ZERO_SHA;

  // 2. Push all files in single commit
  const changes = files.map((file) => ({
    changeType: "add",
    item: { path: `/${file.path}` },
    newContent: { content: file.content, contentType: "rawtext" },
  }));

  const pushRes = await fetch(`${baseUrl}/pushes?api-version=7.1`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      refUpdates: [{ name: `refs/heads/${branchName}`, oldObjectId: sourceOldObjectId }],
      commits: [{ comment: commitMessage, changes }],
    }),
  });
  if (!pushRes.ok) {
    const errBody = await pushRes.text();
    throw new Error(`ADO: Failed to push (${pushRes.status}) — ${errBody}`);
  }

  // 3. Create PR
  const prRes = await fetch(`${baseUrl}/pullrequests?api-version=7.1`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      sourceRefName: `refs/heads/${branchName}`,
      targetRefName: defaultBranchName,
      title: prTitle,
      description: prBody,
    }),
  });
  if (!prRes.ok) {
    const errBody = await prRes.text();
    throw new Error(`ADO: Failed to create PR (${prRes.status}) — ${errBody}`);
  }

  const prData = (await prRes.json()) as { pullRequestId: number };
  const prUrl = project
    ? `https://dev.azure.com/${organization}/${project}/_git/${repoName}/pullrequest/${prData.pullRequestId}`
    : `https://dev.azure.com/${organization}/_git/${repoName}/pullrequest/${prData.pullRequestId}`;
  return { prUrl };
}

// ──────────────── Helpers ────────────────

interface AdoRef {
  name: string;
  objectId: string;
}

async function findDefaultRef(
  baseUrl: string,
  headers: Record<string, string>,
  branchName: string
): Promise<AdoRef | null> {
  const res = await fetch(
    `${baseUrl}/refs?filter=heads/${branchName}&api-version=7.1`,
    { headers }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { value: AdoRef[] };
  return data.value?.[0] ?? null;
}
