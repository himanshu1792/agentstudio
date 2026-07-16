import { generateText } from "ai";
import { getChatModel } from "@/lib/ai";
import type { DevOpsPipelineContext } from "./pipeline";

/**
 * Agent 1: YAML Generator
 * Uses AI to generate an Azure DevOps pipeline YAML based on user configuration.
 * Returns the raw YAML string.
 */
export async function runYamlGenerator(ctx: DevOpsPipelineContext): Promise<string> {
  ctx.emit({
    event: "agent_message",
    data: {
      agent: "yaml_generator",
      text: `Generating Azure Pipeline YAML for ${ctx.projectName} (${ctx.appType}/${ctx.buildTool})...`,
    },
  });

  // Build environment variables section for the prompt
  let envVarsDescription = "No environment variables configured.";
  if (ctx.envVariables) {
    try {
      const vars = JSON.parse(ctx.envVariables) as Array<{ key: string; value: string }>;
      if (vars.length > 0) {
        envVarsDescription = vars
          .map((v) => `  - ${v.key}: ${v.value}`)
          .join("\n");
      }
    } catch {
      envVarsDescription = "No environment variables configured.";
    }
  }

  let dockerSection: string;
  if (ctx.dockerEnabled) {
    const dockerfileNote = ctx.generatedDockerfile
      ? "A Dockerfile has been generated and will be committed alongside this pipeline YAML. The pipeline should use 'docker build' referencing this Dockerfile."
      : `Existing Dockerfile at path: ${ctx.dockerfilePath || "."}`;

    dockerSection = `Docker is ENABLED:
  - ${dockerfileNote}
  - Dockerfile path: ${ctx.dockerfilePath || "."}
  - Registry URL: ${ctx.registryUrl || "N/A"}
  - Registry username variable: ${ctx.registryUser || "N/A"}
  - Registry token variable: ${ctx.registryToken || "N/A"}
  - Image name pattern: ${ctx.imageName || ctx.projectName}
  - The pipeline MUST include docker build, docker login, docker tag, and docker push steps.
  - Use the image name with $(buildNumber) tag for versioning.`;
  } else {
    dockerSection = "Docker is DISABLED — skip all Docker steps.";
  }

  let deploySection: string;
  if (ctx.deployEnabled) {
    const deploymentName = ctx.deploymentName || ctx.projectName;
    const containerName = ctx.containerName || deploymentName;
    const imageRef = ctx.dockerEnabled && ctx.registryUrl && ctx.imageName
      ? `${ctx.registryUrl}/${ctx.imageName}:${ctx.imageName}-$(buildNumber)`
      : `${ctx.imageName || ctx.projectName}:$(buildNumber)`;

    deploySection = `Deployment is ENABLED:
  - Cluster name: ${ctx.clusterName || "N/A"}
  - Kubernetes namespace: ${ctx.namespace || "N/A"}
  - Deployment manifest file: ${ctx.deploymentFile || "N/A"}
  - Deployment name (kubectl resource): ${deploymentName}
  - Container name (in pod spec): ${containerName}
  - Full Docker image reference for kubectl set image: ${imageRef}
  - The deployment stage MUST include these 3 kubectl commands in order:
    1. kubectl apply -f <deploymentFile> -n <namespace>
    2. kubectl set image deployment/<deploymentName> -n <namespace> <containerName>=<imageRef>
    3. kubectl rollout status deployment <deploymentName> -n <namespace>`;
  } else {
    deploySection = "Deployment is DISABLED — do not add a deployment stage.";
  }

  const systemPrompt = `You are a Senior DevOps Architect with 15+ years of experience building CI/CD pipelines for enterprise applications on Azure DevOps. You have managed pipelines for hundreds of microservices across Java, Node.js, and Python stacks. Your pipelines are reliable, well-structured, and follow industry best practices. You have deep expertise in self-hosted agents, Docker workflows, Kubernetes deployments, and Azure DevOps YAML syntax.

YOUR TASK: Generate a production-ready azure-pipelines.yml file based on the user's configuration.

STRICT OUTPUT RULES:
1. Output ONLY the raw YAML content. Absolutely NO markdown fencing (\`\`\`), NO explanations, NO text before or after the YAML.
2. The first line of your output MUST be "trigger:" or a YAML comment (#).
3. Do NOT add filler comments like "# Add more steps here" or "# TODO".
4. Do NOT use placeholder values — use EXACTLY the names, URLs, variables, and paths provided.

PIPELINE STRUCTURE (follow this order):
1. trigger: the branch that triggers the pipeline
2. resources: always include "- repo: self"
3. variables: include variable group (if provided) + buildNumber variable
4. stages: Build stage first, then Deploy stage (if enabled)

BUILD STAGE RULES:
- Use the provided self-hosted agent pool name (NOT Microsoft-hosted agents like "ubuntu-latest").
- Start every script block with "set -e" for fail-fast error handling.
- Use "displayName:" for every step — use clear, descriptive names.
- Use "continueOnError: false" for all critical steps.
- Add echo statements with separator lines (***) between major sections for clear build logs.

BUILD COMMANDS BY APP TYPE:
- Java/Maven:
  1. Set M2_HOME='/opt/apache-maven-3.9.5' and add to PATH, export PATH
  2. Verify: "mvn --version"
  3. Build: "mvn clean install" (add -DskipTests=true if skip tests is enabled)
  4. Pass environment variables as -D flags: mvn clean install -DvarName=$(VAR_NAME)
- Java/Gradle:
  1. Use "./gradlew build" or "gradle build"
  2. Pass env vars as -P flags
- Node/npm:
  1. "npm ci" (NOT npm install — ci is faster and deterministic)
  2. "npm run build"
  3. "npm test" (unless skip tests)
- Node/pnpm:
  1. "pnpm install --frozen-lockfile"
  2. "pnpm build"
  3. "pnpm test" (unless skip tests)
- Python/pip:
  1. "pip install -r requirements.txt"
  2. "python -m pytest" (unless skip tests)

DOCKER STEPS (when Docker is enabled — add AFTER the build commands in the same stage):
1. "docker build -t <imageName>:$(buildNumber) ."
2. "docker login <registryUrl> -u <registryUserVar> -p <registryTokenVar>"
3. "docker tag <imageName>:$(buildNumber) <registryUrl>/<imageName>:<imageName>-$(buildNumber)"
4. "docker push <registryUrl>/<imageName>:<imageName>-$(buildNumber)"
- Add echo statements before each Docker step for log clarity.
- Use the EXACT registry URL, username variable, and token variable provided — do NOT substitute or invent values.

DEPLOY STAGE (when deployment is enabled — separate stage AFTER Build):
- Use the SAME agent pool as the build stage.
- The deploy script MUST contain these commands in this EXACT order:
  1. "kubectl apply -f <deploymentFile> -n <namespace>"
  2. "kubectl set image deployment/<deploymentName> -n <namespace> <containerName>=<fullImageRef>"
  3. "kubectl get pods -n <namespace>"
  4. "kubectl rollout status deployment <deploymentName> -n <namespace>"
- Add echo statements before and after deployment for log clarity.
- The full image reference for kubectl set image is provided in the DEPLOYMENT section below.

COMMON MISTAKES TO AVOID:
- Do NOT use "pool: vmImage: 'ubuntu-latest'" — always use "pool: name: <agentPoolName>" for self-hosted agents.
- Do NOT hardcode variable values — use $(VARIABLE_NAME) syntax for ADO library variables.
- Do NOT forget the variable group in the variables section if one is provided.
- Do NOT add stages/steps that weren't requested (no SonarQube, no security scans, etc. unless in env vars).
- Do NOT use "npm install" — always use "npm ci" for CI/CD pipelines.
- Do NOT invent registry URLs or image names — use exactly what's provided.

REFERENCE EXAMPLE (Java/Maven with Docker + Deploy — follow this structure):
\`\`\`yaml
trigger:
- development

resources:
- repo: self

variables:
  - group: TLI-Service
  - name: buildNumber
    value: $(Build.BuildNumber)

stages:
- stage: Build
  jobs:
  - job: BuildAndDockerPush
    pool:
      name: TLI-Agent-Linux
    steps:
    - script: |
        set -e
        M2_HOME='/opt/apache-maven-3.9.5'
        PATH="$M2_HOME/bin:$PATH"
        export PATH
        echo "******************************************************************************************************************"
        echo "MAVEN VERSION"
        echo "******************************************************************************************************************"
        mvn --version
        echo "******************************************************************************************************************"
        echo "MAVEN BUILD"
        echo "******************************************************************************************************************"
        mvn clean install -DskipTests=false -Delasticsearch_username=$(ELASTICSEARCH_USERNAME) -Delasticsearch_password=$(ELASTICSEARCH_PASSWORD)
        echo "******************************************************************************************************************"
        echo "Docker Image Creation"
        echo "******************************************************************************************************************"
        docker build -t tli-case-service:$(buildNumber) .
        echo "******************************************************************************************************************"
        echo "Docker Login"
        echo "******************************************************************************************************************"
        docker login totalleaseinsights-docker-nonprod-virtual.us.artifactory.gcso.cbre.com -u $(username) -p $(jfrogtoken)
        echo "******************************************************************************************************************"
        echo "Docker Image TAG"
        echo "******************************************************************************************************************"
        docker tag tli-case-service:$(buildNumber) totalleaseinsights-docker-nonprod-virtual.us.artifactory.gcso.cbre.com/totalleaseinsights-docker-nonprod-virtual:tli-case-service-$(buildNumber)
        echo "******************************************************************************************************************"
        echo "Docker Image Push"
        echo "******************************************************************************************************************"
        docker push totalleaseinsights-docker-nonprod-virtual.us.artifactory.gcso.cbre.com/totalleaseinsights-docker-nonprod-virtual:tli-case-service-$(buildNumber)
      displayName: BuildAndDockerPush
      continueOnError: false

- stage: Deploy
  jobs:
  - job: DeployToCluster
    pool:
      name: TLI-Agent-Linux
    steps:
    - script: |
        set -e
        echo "******************************************************************************************************************"
        echo "Deployment started"
        echo "******************************************************************************************************************"
        kubectl apply -f tli-case-service-deployment-svc-dev.yaml -n tli-dev-ns
        kubectl set image deployment/tli-case-service -n tli-dev-ns tli-case-service=totalleaseinsights-docker-nonprod-virtual.us.artifactory.gcso.cbre.com/totalleaseinsights-docker-nonprod-virtual:tli-case-service-$(buildNumber)
        echo "******************************************************************************************************************"
        echo "Deployment Completed"
        echo "******************************************************************************************************************"
        kubectl get pods -n tli-dev-ns
        echo "******************************************************************************************************************"
        echo "Pod Status"
        echo "******************************************************************************************************************"
        kubectl rollout status deployment tli-case-service -n tli-dev-ns
      displayName: DeployToCluster
      continueOnError: false
\`\`\``;

  const variableGroupLine = ctx.variableGroup
    ? `  - Variable group: ${ctx.variableGroup} (include as "- group: ${ctx.variableGroup}" in variables section)`
    : "  - Variable group: none";

  const userPrompt = `Generate an Azure DevOps pipeline YAML with the following configuration:

PROJECT:
  - Service name: ${ctx.projectName}
  - Application type: ${ctx.appType}
  - Build tool: ${ctx.buildTool}
  - Trigger branch: ${ctx.triggerBranch}
  - Agent pool: ${ctx.agentPoolName}
  - Skip tests: ${ctx.skipTests ? "Yes" : "No"}
${variableGroupLine}

ENVIRONMENT VARIABLES:
${envVarsDescription}

DOCKER:
${dockerSection}

DEPLOYMENT:
${deploySection}

Generate the complete azure-pipelines.yml now.`;

  ctx.emit({
    event: "agent_message",
    data: { agent: "yaml_generator", text: "Calling AI to generate pipeline YAML..." },
  });

  const { text } = await generateText({
    model: await getChatModel(),
    system: systemPrompt,
    prompt: userPrompt,
  });

  // Clean up any markdown fencing the model might have added
  let yaml = text.trim();
  if (yaml.startsWith("```yaml")) {
    yaml = yaml.slice(7);
  } else if (yaml.startsWith("```")) {
    yaml = yaml.slice(3);
  }
  if (yaml.endsWith("```")) {
    yaml = yaml.slice(0, -3);
  }
  yaml = yaml.trim();

  ctx.emit({
    event: "agent_message",
    data: { agent: "yaml_generator", text: "Pipeline YAML generated successfully." },
  });

  return yaml;
}
