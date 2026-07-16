import { prisma } from "../prisma";
import { encrypt, decrypt } from "../encryption";

// --- Types ---

export type DevOpsAgentName = "dockerfile_generator" | "deploy_manifest_generator" | "yaml_generator" | "pr_creator";

export type PipelineRunInput = {
  projectId: string;
  agentPoolName: string;
  variableGroup: string | null;
  skipTests: boolean;
  envVariables: string | null;
  dockerEnabled: boolean;
  generateDockerfile: boolean;
  dockerfilePath: string | null;
  registryUrl: string | null;
  registryUser: string | null;
  registryToken: string | null;
  imageName: string | null;
  artifactName: string | null;
  exposedPort: string | null;
  deployEnabled: boolean;
  generateDeployManifest: boolean;
  clusterName: string | null;
  namespace: string | null;
  deploymentName: string | null;
  containerName: string | null;
  deploymentFile: string | null;
  replicas: number | null;
};

export type PipelineRunListItem = {
  id: string;
  status: string;
  currentAgent: string | null;
  agentPoolName: string;
  dockerEnabled: boolean;
  deployEnabled: boolean;
  generatedYaml: string | null;
  prUrl: string | null;
  errorMessage: string | null;
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
  project: { name: string; appType: string; buildTool: string };
};

export type PipelineRunView = {
  id: string;
  status: string;
  currentAgent: string | null;
  agentPoolName: string;
  variableGroup: string | null;
  skipTests: boolean;
  envVariables: string | null;
  dockerEnabled: boolean;
  generateDockerfile: boolean;
  generatedDockerfile: string | null;
  dockerfilePath: string | null;
  registryUrl: string | null;
  imageName: string | null;
  artifactName: string | null;
  exposedPort: string | null;
  deployEnabled: boolean;
  generateDeployManifest: boolean;
  generatedDeployManifest: string | null;
  clusterName: string | null;
  namespace: string | null;
  deploymentName: string | null;
  containerName: string | null;
  deploymentFile: string | null;
  replicas: number | null;
  generatedYaml: string | null;
  prUrl: string | null;
  errorMessage: string | null;
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
  project: {
    name: string;
    provider: string;
    repoUrl: string;
    pat: string;
    organization: string | null;
    triggerBranch: string;
    appType: string;
    buildTool: string;
  };
};

// --- CRUD ---

export async function createPipelineRun(input: PipelineRunInput) {
  return prisma.pipelineRun.create({
    data: {
      projectId: input.projectId,
      agentPoolName: input.agentPoolName,
      variableGroup: input.variableGroup,
      skipTests: input.skipTests,
      envVariables: input.envVariables,
      dockerEnabled: input.dockerEnabled,
      generateDockerfile: input.generateDockerfile,
      dockerfilePath: input.dockerfilePath,
      registryUrl: input.registryUrl,
      registryUser: input.registryUser ? encrypt(input.registryUser) : null,
      registryToken: input.registryToken ? encrypt(input.registryToken) : null,
      imageName: input.imageName,
      artifactName: input.artifactName,
      exposedPort: input.exposedPort,
      deployEnabled: input.deployEnabled,
      generateDeployManifest: input.generateDeployManifest,
      clusterName: input.clusterName,
      namespace: input.namespace,
      deploymentName: input.deploymentName,
      containerName: input.containerName,
      deploymentFile: input.deploymentFile,
      replicas: input.replicas,
      status: "queued",
    },
  });
}

export async function saveGeneratedDockerfile(id: string, generatedDockerfile: string) {
  return prisma.pipelineRun.update({
    where: { id },
    data: { generatedDockerfile },
  });
}

export async function saveGeneratedDeployManifest(id: string, generatedDeployManifest: string) {
  return prisma.pipelineRun.update({
    where: { id },
    data: { generatedDeployManifest },
  });
}

export async function listPipelineRuns(): Promise<PipelineRunListItem[]> {
  return prisma.pipelineRun.findMany({
    select: {
      id: true,
      status: true,
      currentAgent: true,
      agentPoolName: true,
      dockerEnabled: true,
      deployEnabled: true,
      generatedYaml: true,
      prUrl: true,
      errorMessage: true,
      projectId: true,
      createdAt: true,
      updatedAt: true,
      project: {
        select: { name: true, appType: true, buildTool: true },
      },
    },
    orderBy: { createdAt: "desc" },
  }) as Promise<PipelineRunListItem[]>;
}

export async function getPipelineRun(id: string): Promise<PipelineRunView | null> {
  const run = await prisma.pipelineRun.findUnique({
    where: { id },
    include: {
      project: true,
    },
  });

  if (!run) return null;

  return {
    ...run,
    registryUrl: run.registryUrl,
    imageName: run.imageName,
    project: {
      ...run.project,
      pat: decrypt(run.project.pat),
    },
  } as unknown as PipelineRunView;
}

export async function updatePipelineRunStatus(
  id: string,
  status: string,
  currentAgent?: DevOpsAgentName | null
) {
  return prisma.pipelineRun.update({
    where: { id },
    data: {
      status,
      ...(currentAgent !== undefined && { currentAgent }),
    },
  });
}

export async function saveGeneratedYaml(id: string, generatedYaml: string) {
  return prisma.pipelineRun.update({
    where: { id },
    data: { generatedYaml },
  });
}

export async function savePipelineRunPrUrl(id: string, prUrl: string) {
  return prisma.pipelineRun.update({
    where: { id },
    data: {
      prUrl,
      status: "completed",
      currentAgent: null,
    },
  });
}

export async function failPipelineRun(id: string, errorMessage: string) {
  return prisma.pipelineRun.update({
    where: { id },
    data: {
      status: "failed",
      currentAgent: null,
      errorMessage,
    },
  });
}

// --- Dashboard Stats ---

export type DevOpsDashboardStats = {
  totalRuns: number;
  completedRuns: number;
  failedRuns: number;
  inProgressRuns: number;
  yamlsGenerated: number;
  successRate: number | null;
};

export async function getDevOpsDashboardStats(): Promise<DevOpsDashboardStats> {
  const [totalRuns, completedRuns, failedRuns, inProgressRuns, yamlsGenerated] =
    await Promise.all([
      prisma.pipelineRun.count(),
      prisma.pipelineRun.count({ where: { status: "completed" } }),
      prisma.pipelineRun.count({ where: { status: "failed" } }),
      prisma.pipelineRun.count({ where: { status: "in_progress" } }),
      prisma.pipelineRun.count({ where: { generatedYaml: { not: null } } }),
    ]);

  const successRate =
    totalRuns > 0 ? Math.round((completedRuns / totalRuns) * 100) : null;

  return { totalRuns, completedRuns, failedRuns, inProgressRuns, yamlsGenerated, successRate };
}

export async function getLastPipelineRun() {
  const run = await prisma.pipelineRun.findFirst({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      project: { select: { name: true, appType: true } },
    },
  });
  return run;
}

export async function getRecentPipelineRuns(limit = 5) {
  return prisma.pipelineRun.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      status: true,
      prUrl: true,
      createdAt: true,
      updatedAt: true,
      project: { select: { name: true, appType: true, buildTool: true } },
    },
  });
}
