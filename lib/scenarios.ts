import { prisma } from "./prisma";

// --- Types ---

/** Scenario type discriminator */
export type ScenarioType = "e2e" | "exploratory";

/** Input for creating a new scenario */
export type ScenarioInput = {
  inputText: string;
  applicationId: string;
  repositoryId: string;
  type?: ScenarioType;
  adoTicket?: string;
  testData?: string;
};

/** Scenario list item with related application name and repository info */
export type ScenarioListItem = {
  id: string;
  type: string; // "e2e" | "exploratory" (legacy: "smoke" | "regression")
  inputText: string;
  status: string;
  prUrl: string | null;
  applicationId: string;
  repositoryId: string;
  createdAt: Date;
  updatedAt: Date;
  application: { name: string };
  repository: { repoUrl: string; provider: string };
};

/** Full scenario view including nullable fields and detailed relations */
export type ScenarioView = {
  id: string;
  type: string; // "e2e" | "exploratory" (legacy: "smoke" | "regression")
  inputText: string;
  testData: string | null;
  adoTicket: string | null;
  status: string;
  currentAgent: string | null;
  refinedPrompt: string | null;
  testPlan: string | null;
  generatedScript: string | null;
  reportMarkdown: string | null;
  prUrl: string | null;
  errorMessage: string | null;
  applicationId: string;
  repositoryId: string;
  createdAt: Date;
  updatedAt: Date;
  application: { name: string; testUrl: string };
  repository: { repoUrl: string; provider: string; outputFolder: string };
};

/** Repositories grouped by applicationId for dependent dropdown */
export type GroupedRepositories = Record<
  string,
  Array<{ id: string; provider: string; repoUrl: string }>
>;

/** Agent names in the E2E testing pipeline */
export type AgentName =
  | "analyst"
  | "prompt_builder"
  | "script_generator"
  | "reviewer"
  | "report_generator"
  | "pr_creator";

/** Agent names in the exploratory testing pipeline */
export type ExploratoryAgentName =
  | "planner"
  | "generator"
  | "healer";

// --- Service Functions ---

/**
 * Create a new scenario with status "queued".
 * The scenario stores the user's plain-English input text and links to
 * the target application and repository.
 */
export async function createScenario(input: ScenarioInput) {
  return prisma.scenario.create({
    data: {
      type: input.type || "e2e",
      inputText: input.inputText,
      applicationId: input.applicationId,
      repositoryId: input.repositoryId,
      adoTicket: input.adoTicket || null,
      testData: input.testData || null,
      status: "queued",
    },
  });
}

/**
 * List all scenarios with application name and repository info.
 * Ordered by most recently created first.
 */
export async function listScenarios(): Promise<ScenarioListItem[]> {
  return prisma.scenario.findMany({
    select: {
      id: true,
      type: true,
      inputText: true,
      status: true,
      prUrl: true,
      applicationId: true,
      repositoryId: true,
      createdAt: true,
      updatedAt: true,
      application: {
        select: { name: true },
      },
      repository: {
        select: { repoUrl: true, provider: true },
      },
    },
    orderBy: { createdAt: "desc" },
  }) as Promise<ScenarioListItem[]>;
}

/**
 * Get a single scenario by ID with full details.
 * Includes application name/testUrl and repository repoUrl/provider/outputFolder.
 * Returns null if not found.
 */
export async function getScenario(id: string): Promise<ScenarioView | null> {
  const scenario = await prisma.scenario.findUnique({
    where: { id },
    include: {
      application: {
        select: { name: true, testUrl: true },
      },
      repository: {
        select: { repoUrl: true, provider: true, outputFolder: true },
      },
    },
  });

  if (!scenario) return null;

  return scenario as unknown as ScenarioView;
}

/**
 * Fetch all repositories and group them by applicationId.
 * Used by the scenario creation form to populate a dependent dropdown:
 * user selects an application, then sees only that application's repositories.
 */
export async function listAllRepositoriesGrouped(): Promise<GroupedRepositories> {
  const repos = await prisma.repository.findMany({
    select: {
      id: true,
      provider: true,
      repoUrl: true,
      applicationId: true,
    },
  });

  const grouped: GroupedRepositories = {};

  for (const repo of repos) {
    if (!grouped[repo.applicationId]) {
      grouped[repo.applicationId] = [];
    }
    grouped[repo.applicationId].push({
      id: repo.id,
      provider: repo.provider,
      repoUrl: repo.repoUrl,
    });
  }

  return grouped;
}

// --- Phase 5: Pipeline Update Functions ---

/**
 * Update the pipeline status and current agent for a scenario run.
 */
export async function updateScenarioStatus(
  id: string,
  status: string,
  currentAgent?: AgentName | ExploratoryAgentName | null
) {
  return prisma.scenario.update({
    where: { id },
    data: {
      status,
      ...(currentAgent !== undefined && { currentAgent }),
    },
  });
}

/**
 * Save the refined prompt after user accepts it.
 */
export async function saveRefinedPrompt(id: string, refinedPrompt: string) {
  return prisma.scenario.update({
    where: { id },
    data: { refinedPrompt },
  });
}

/**
 * Save the approved test plan (regression testing).
 */
export async function saveTestPlan(id: string, testPlan: string) {
  return prisma.scenario.update({
    where: { id },
    data: { testPlan },
  });
}

/**
 * Save the generated script after reviewer approves it.
 */
export async function saveGeneratedScript(id: string, generatedScript: string) {
  return prisma.scenario.update({
    where: { id },
    data: { generatedScript },
  });
}

/**
 * Save the generated markdown report after Report Generator agent completes.
 */
export async function saveReportMarkdown(id: string, reportMarkdown: string) {
  return prisma.scenario.update({
    where: { id },
    data: { reportMarkdown },
  });
}

/**
 * Save the PR URL after PR Creator agent completes.
 */
export async function savePrUrl(id: string, prUrl: string) {
  return prisma.scenario.update({
    where: { id },
    data: {
      prUrl,
      status: "completed",
      currentAgent: null,
    },
  });
}

/**
 * Mark a scenario run as failed with an error message.
 */
export async function failScenario(id: string, errorMessage: string) {
  return prisma.scenario.update({
    where: { id },
    data: {
      status: "failed",
      currentAgent: null,
      errorMessage,
    },
  });
}

// --- Dashboard Stats ---

export type DashboardStats = {
  totalRuns: number;
  completedRuns: number;
  failedRuns: number;
  inProgressRuns: number;
  scriptsGenerated: number;
  successRate: number | null; // null when no runs
};

export type RecentScript = {
  id: string;
  type: string;
  inputText: string;
  updatedAt: Date;
  application: { name: string };
};

export type LastRunInfo = {
  id: string;
  type: string;
  inputText: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  application: { name: string };
} | null;

/**
 * Aggregate dashboard statistics from the scenario table.
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const [totalRuns, completedRuns, failedRuns, inProgressRuns, scriptsGenerated] =
    await Promise.all([
      prisma.scenario.count(),
      prisma.scenario.count({ where: { status: "completed" } }),
      prisma.scenario.count({ where: { status: "failed" } }),
      prisma.scenario.count({ where: { status: "in_progress" } }),
      prisma.scenario.count({
        where: { generatedScript: { not: null } },
      }),
    ]);

  const successRate =
    totalRuns > 0
      ? Math.round((completedRuns / totalRuns) * 100)
      : null;

  return {
    totalRuns,
    completedRuns,
    failedRuns,
    inProgressRuns,
    scriptsGenerated,
    successRate,
  };
}

/**
 * Get the most recent scenario run (regardless of status).
 */
export async function getLastRun(): Promise<LastRunInfo> {
  const run = await prisma.scenario.findFirst({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      type: true,
      inputText: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      application: { select: { name: true } },
    },
  });

  return run as LastRunInfo;
}

/**
 * Get recent scenarios that have a generated script.
 */
export async function getRecentScripts(
  limit = 5
): Promise<RecentScript[]> {
  return prisma.scenario.findMany({
    where: { generatedScript: { not: null } },
    orderBy: { updatedAt: "desc" },
    take: limit,
    select: {
      id: true,
      type: true,
      inputText: true,
      updatedAt: true,
      application: { select: { name: true } },
    },
  }) as Promise<RecentScript[]>;
}
