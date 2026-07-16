import type { DevOpsAgentName } from "./pipeline-runs";
import {
  updatePipelineRunStatus,
  saveGeneratedYaml,
  saveGeneratedDockerfile,
  saveGeneratedDeployManifest,
  savePipelineRunPrUrl,
  failPipelineRun,
  getPipelineRun,
} from "./pipeline-runs";
import { runDockerfileGenerator } from "./dockerfile-generator";
import { runDeployManifestGenerator } from "./deploy-manifest-generator";
import { runYamlGenerator } from "./yaml-generator";
import { runDevOpsPrCreator } from "./pr-creator";

// --- SSE Event Emitter ---

export type DevOpsSSEEvent =
  | { event: "agent_start"; data: { agent: DevOpsAgentName } }
  | { event: "agent_complete"; data: { agent: DevOpsAgentName } }
  | { event: "agent_message"; data: { agent: DevOpsAgentName; text: string } }
  | { event: "dockerfile_generated"; data: { dockerfile: string } }
  | { event: "deploy_manifest_generated"; data: { manifest: string } }
  | { event: "yaml_generated"; data: { yaml: string } }
  | { event: "pr_created"; data: { url: string } }
  | { event: "error_event"; data: { agent?: DevOpsAgentName; message: string } }
  | { event: "done"; data: Record<string, never> };

export type DevOpsEventEmitter = (event: DevOpsSSEEvent) => void;

// --- Pipeline Context ---

export interface DevOpsPipelineContext {
  runId: string;
  projectName: string;
  provider: string;
  repoUrl: string;
  pat: string;
  organization: string | null;
  triggerBranch: string;
  appType: string;
  buildTool: string;
  agentPoolName: string;
  variableGroup: string | null;
  skipTests: boolean;
  envVariables: string | null;
  dockerEnabled: boolean;
  generateDockerfile: boolean;
  /** The generated Dockerfile content (populated after dockerfile_generator runs) */
  generatedDockerfile: string | null;
  dockerfilePath: string | null;
  registryUrl: string | null;
  registryUser: string | null;
  registryToken: string | null;
  imageName: string | null;
  artifactName: string | null;
  exposedPort: string | null;
  deployEnabled: boolean;
  generateDeployManifest: boolean;
  /** The generated K8s deployment manifest (populated after deploy_manifest_generator runs) */
  generatedDeployManifest: string | null;
  clusterName: string | null;
  namespace: string | null;
  deploymentName: string | null;
  containerName: string | null;
  deploymentFile: string | null;
  replicas: number | null;
  emit: DevOpsEventEmitter;
}

// --- Pipeline Runner ---

export async function runDevOpsPipeline(runId: string, emit: DevOpsEventEmitter) {
  const run = await getPipelineRun(runId);
  if (!run) {
    emit({ event: "error_event", data: { message: "Pipeline run not found" } });
    emit({ event: "done", data: {} });
    return;
  }

  const ctx: DevOpsPipelineContext = {
    runId,
    projectName: run.project.name,
    provider: run.project.provider,
    repoUrl: run.project.repoUrl,
    pat: run.project.pat,
    organization: run.project.organization,
    triggerBranch: run.project.triggerBranch,
    appType: run.project.appType,
    buildTool: run.project.buildTool,
    agentPoolName: run.agentPoolName,
    variableGroup: run.variableGroup,
    skipTests: run.skipTests,
    envVariables: run.envVariables,
    dockerEnabled: run.dockerEnabled,
    generateDockerfile: run.generateDockerfile,
    generatedDockerfile: null,
    dockerfilePath: run.dockerfilePath,
    registryUrl: run.registryUrl,
    registryUser: null, // Already encrypted in DB, not needed for YAML gen
    registryToken: null,
    imageName: run.imageName,
    artifactName: run.artifactName,
    exposedPort: run.exposedPort,
    deployEnabled: run.deployEnabled,
    generateDeployManifest: run.generateDeployManifest,
    generatedDeployManifest: null,
    clusterName: run.clusterName,
    namespace: run.namespace,
    deploymentName: run.deploymentName,
    containerName: run.containerName,
    deploymentFile: run.deploymentFile,
    replicas: run.replicas,
    emit,
  };

  try {
    // --- Agent 1: Dockerfile Generator (if enabled) ---
    if (ctx.dockerEnabled && ctx.generateDockerfile) {
      await updatePipelineRunStatus(runId, "in_progress", "dockerfile_generator");
      emit({ event: "agent_start", data: { agent: "dockerfile_generator" } });
      const dockerfile = await runDockerfileGenerator(ctx);
      ctx.generatedDockerfile = dockerfile;
      await saveGeneratedDockerfile(runId, dockerfile);
      emit({ event: "dockerfile_generated", data: { dockerfile } });
      emit({ event: "agent_complete", data: { agent: "dockerfile_generator" } });
    }

    // --- Agent: Deploy Manifest Generator (if enabled) ---
    if (ctx.deployEnabled && ctx.generateDeployManifest) {
      await updatePipelineRunStatus(runId, "in_progress", "deploy_manifest_generator");
      emit({ event: "agent_start", data: { agent: "deploy_manifest_generator" } });
      const manifest = await runDeployManifestGenerator(ctx);
      ctx.generatedDeployManifest = manifest;
      await saveGeneratedDeployManifest(runId, manifest);
      emit({ event: "deploy_manifest_generated", data: { manifest } });
      emit({ event: "agent_complete", data: { agent: "deploy_manifest_generator" } });
    }

    // --- Agent: YAML Generator ---
    await updatePipelineRunStatus(runId, "in_progress", "yaml_generator");
    emit({ event: "agent_start", data: { agent: "yaml_generator" } });
    const yaml = await runYamlGenerator(ctx);
    await saveGeneratedYaml(runId, yaml);
    emit({ event: "yaml_generated", data: { yaml } });
    emit({ event: "agent_complete", data: { agent: "yaml_generator" } });

    // --- Agent 3: PR Creator ---
    await updatePipelineRunStatus(runId, "in_progress", "pr_creator");
    emit({ event: "agent_start", data: { agent: "pr_creator" } });
    const prUrl = await runDevOpsPrCreator(ctx, yaml);
    await savePipelineRunPrUrl(runId, prUrl);
    emit({ event: "pr_created", data: { url: prUrl } });
    emit({ event: "agent_complete", data: { agent: "pr_creator" } });

    emit({ event: "done", data: {} });
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unexpected error occurred";
    await failPipelineRun(runId, message);
    emit({ event: "error_event", data: { message } });
    emit({ event: "done", data: {} });
  }
}
