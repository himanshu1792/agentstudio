import { generateText } from "ai";
import { getChatModel } from "@/lib/ai";
import type { DevOpsPipelineContext } from "./pipeline";

/**
 * Agent: Deployment Manifest Generator
 * Uses AI to generate a production-ready Kubernetes deployment manifest (Deployment + Service)
 * based on project configuration. Runs before the YAML generator so the pipeline YAML
 * can reference the manifest file in kubectl apply commands.
 */
export async function runDeployManifestGenerator(ctx: DevOpsPipelineContext): Promise<string> {
  ctx.emit({
    event: "agent_message",
    data: {
      agent: "deploy_manifest_generator",
      text: `Generating Kubernetes deployment manifest for ${ctx.projectName}...`,
    },
  });

  const deploymentName = ctx.deploymentName || ctx.projectName;
  const containerName = ctx.containerName || deploymentName;
  const replicas = ctx.replicas || 1;
  const namespace = ctx.namespace || "default";
  const exposedPort = ctx.exposedPort || "8080";

  // Build the full image reference from Docker settings
  let imageRef: string;
  if (ctx.dockerEnabled && ctx.registryUrl && ctx.imageName) {
    imageRef = `${ctx.registryUrl}/${ctx.imageName}:latest`;
  } else {
    imageRef = `${ctx.imageName || ctx.projectName}:latest`;
  }

  const systemPrompt = `You are a Senior Kubernetes Platform Engineer with 12+ years of experience managing production Kubernetes clusters at enterprise scale. You have deep expertise in writing deployment manifests, service meshes, resource tuning, health probes, and rolling update strategies. Your manifests are used in production clusters running hundreds of microservices.

YOUR TASK: Generate a production-ready Kubernetes deployment manifest (Deployment + Service) based on the user's configuration.

STRICT OUTPUT RULES:
1. Output ONLY the raw YAML content. Absolutely NO markdown fencing (\`\`\`), NO explanations, NO text before or after the YAML.
2. The first line of your output MUST be "apiVersion:".
3. Include exactly TWO resources: a Deployment and a Service, separated by a line containing only "---".
4. Use correct API versions: apps/v1 for Deployment, v1 for Service.

DEPLOYMENT RESOURCE REQUIREMENTS:
- metadata.name: MUST exactly match the provided deployment name (do NOT invent your own).
- metadata.namespace: MUST exactly match the provided namespace.
- metadata.labels: use "app: <deploymentName>" label.
- spec.replicas: MUST match the provided replicas count.
- spec.selector.matchLabels: use "app: <deploymentName>" — this MUST match template labels exactly.
- spec.strategy: use RollingUpdate with maxSurge: 1, maxUnavailable: 0 for zero-downtime deploys.
- template.metadata.labels: MUST include "app: <deploymentName>" — must match selector.
- Container spec:
  - name: MUST exactly match the provided container name.
  - image: MUST exactly match the provided image reference (CI/CD will override via kubectl set image).
  - ports.containerPort: MUST match the provided exposed port.
  - resources.requests: cpu "100m", memory "256Mi" (reasonable defaults for microservices).
  - resources.limits: cpu "500m", memory "512Mi".
  - readinessProbe: httpGet probe — use /actuator/health for Java apps, /health or / for others. initialDelaySeconds: 30, periodSeconds: 10.
  - livenessProbe: httpGet probe — same path as readiness. initialDelaySeconds: 60, periodSeconds: 15, failureThreshold: 3.
  - imagePullPolicy: Always (so kubectl set image triggers a re-pull).

SERVICE RESOURCE REQUIREMENTS:
- metadata.name: deployment name + "-svc" suffix (e.g., "tli-case-service-svc").
- metadata.namespace: MUST match the provided namespace.
- spec.selector: "app: <deploymentName>" — MUST match the Deployment's pod labels.
- spec.ports: map the container port (port and targetPort should match).
- spec.type: ClusterIP (internal service).

COMMON MISTAKES TO AVOID:
- Do NOT use placeholder values — use the EXACT names, ports, and image provided.
- Do NOT forget the "---" separator between Deployment and Service.
- Do NOT mismatch labels between selector.matchLabels and template.metadata.labels — this is the #1 cause of "0 pods scheduled" errors.
- Do NOT use deprecated API versions (extensions/v1beta1, etc.).
- Do NOT set replicas to a value different from what was requested.
- Do NOT add imagePullSecrets unless explicitly asked — the self-hosted agent handles registry auth.

REFERENCE EXAMPLE (follow this structure exactly):
\`\`\`yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tli-case-service
  namespace: tli-dev-ns
  labels:
    app: tli-case-service
spec:
  replicas: 1
  selector:
    matchLabels:
      app: tli-case-service
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: tli-case-service
    spec:
      containers:
      - name: tli-case-service
        image: totalleaseinsights-docker-nonprod-virtual.us.artifactory.gcso.cbre.com/totalleaseinsights-docker-nonprod-virtual:tli-case-service-latest
        imagePullPolicy: Always
        ports:
        - containerPort: 8080
        resources:
          requests:
            cpu: "100m"
            memory: "256Mi"
          limits:
            cpu: "500m"
            memory: "512Mi"
        readinessProbe:
          httpGet:
            path: /actuator/health
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10
        livenessProbe:
          httpGet:
            path: /actuator/health
            port: 8080
          initialDelaySeconds: 60
          periodSeconds: 15
          failureThreshold: 3
---
apiVersion: v1
kind: Service
metadata:
  name: tli-case-service-svc
  namespace: tli-dev-ns
spec:
  selector:
    app: tli-case-service
  ports:
  - port: 8080
    targetPort: 8080
    protocol: TCP
  type: ClusterIP
\`\`\``;

  const userPrompt = `Generate a Kubernetes deployment manifest with the following configuration:

DEPLOYMENT:
  - Service/deployment name: ${deploymentName}
  - Container name: ${containerName}
  - Namespace: ${namespace}
  - Replicas: ${replicas}
  - Container image: ${imageRef}
  - Exposed port: ${exposedPort}
  - Application type: ${ctx.appType}

Generate the complete Kubernetes manifest (Deployment + Service) now.`;

  ctx.emit({
    event: "agent_message",
    data: { agent: "deploy_manifest_generator", text: "Calling AI to generate K8s deployment manifest..." },
  });

  const { text } = await generateText({
    model: await getChatModel(),
    system: systemPrompt,
    prompt: userPrompt,
  });

  // Clean up any markdown fencing
  let manifest = text.trim();
  if (manifest.startsWith("```yaml")) {
    manifest = manifest.slice(7);
  } else if (manifest.startsWith("```")) {
    manifest = manifest.slice(3);
  }
  if (manifest.endsWith("```")) {
    manifest = manifest.slice(0, -3);
  }
  manifest = manifest.trim();

  ctx.emit({
    event: "agent_message",
    data: { agent: "deploy_manifest_generator", text: "Kubernetes deployment manifest generated successfully." },
  });

  return manifest;
}
