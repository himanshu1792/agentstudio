import { generateText } from "ai";
import { getChatModel } from "@/lib/ai";
import type { DevOpsPipelineContext } from "./pipeline";

/**
 * Agent: Dockerfile Generator
 * Uses AI to generate a production-ready Dockerfile based on project configuration.
 * Runs before the YAML generator so the pipeline YAML can reference the Dockerfile.
 */
export async function runDockerfileGenerator(ctx: DevOpsPipelineContext): Promise<string> {
  ctx.emit({
    event: "agent_message",
    data: {
      agent: "dockerfile_generator",
      text: `Generating Dockerfile for ${ctx.projectName} (${ctx.appType}/${ctx.buildTool})...`,
    },
  });

  const systemPrompt = `You are a Senior DevOps Engineer with 15+ years of experience building production Docker images for enterprise microservices. You have deep expertise in containerization, image optimization, security hardening, and CI/CD integration. Your Dockerfiles are battle-tested in production environments running thousands of containers.

YOUR TASK: Generate a production-ready Dockerfile based on the user's project configuration.

STRICT OUTPUT RULES:
1. Output ONLY the raw Dockerfile content. Absolutely NO markdown fencing (\`\`\`), NO explanations, NO text before or after the Dockerfile.
2. The first line of your output MUST be a FROM instruction or a comment (#).
3. Add clear section comments (# lines) for readability — this helps the team review the Dockerfile in PRs.

DOCKER BEST PRACTICES (non-negotiable):
- Always verify installations with version checks (java -version, mvn --version, node --version, etc.).
- Create a non-root service user for security — never run the application as root.
- Set proper file permissions on application directories.
- Use ENTRYPOINT (not CMD) for the main application process.
- Always include an EXPOSE instruction for the application port.
- Clean up temporary files (downloaded archives, apt cache) to reduce image size.

APP-TYPE SPECIFIC GUIDELINES:

FOR JAVA/MAVEN PROJECTS:
- Base image: ubuntu:22.04 (for self-hosted agent compatibility — do NOT use slim or alpine).
- Install Amazon Corretto JDK 21 from the official apt repository:
  1. Install wget and gpg
  2. Add the Corretto GPG key and apt repository
  3. Install java-21-amazon-corretto-jdk
  4. Verify with "java -version"
- Install Maven 3.9.5 from Apache archives:
  1. wget the tar.gz from https://archive.apache.org/dist/maven/maven-3/3.9.5/binaries/apache-maven-3.9.5-bin.tar.gz
  2. Extract and move to /opt/
  3. Set M2_HOME='/opt/apache-maven-3.9.5' and add to PATH
  4. Verify with "mvn --version"
- Create /application/lib directory with chmod -R 777
- Create a non-root user: groupadd -g 1000 -o <service-name> && useradd -d /data -m -u 1000 -g 1000 -o -s /bin/bash <service-name>
- Set ownership and permissions on /data directory
- Switch to non-root user with USER instruction
- COPY the built JAR from /target/<artifact-name>.jar to /application/lib/spring-boot-application.jar
- ENTRYPOINT must use exec form (JSON array) with JVM flags:
  ["java", "-jar", "-DactiveProfile=dev", "-XX:+HeapDumpOnOutOfMemoryError", "-XX:+ExitOnOutOfMemoryError", "/application/lib/spring-boot-application.jar"]

FOR JAVA/GRADLE PROJECTS:
- Same as Maven but install Gradle or use gradle wrapper.
- Build artifact path may differ (build/libs/ instead of target/).

FOR NODE.JS PROJECTS (npm/pnpm):
- Base image: node:20-alpine
- Use multi-stage build: build stage + production stage for smaller final image.
- Copy package.json and lock file FIRST for Docker layer caching.
- Build stage: npm ci / pnpm install --frozen-lockfile, then npm run build / pnpm build
- Production stage: copy only built artifacts and node_modules (production deps only).
- Use the built-in non-root "node" user.

FOR PYTHON PROJECTS:
- Base image: python:3.12-slim
- Install dependencies with pip install --no-cache-dir -r requirements.txt
- Set PYTHONUNBUFFERED=1 for proper log output.
- Create and use a non-root user.

COMMON MISTAKES TO AVOID:
- Do NOT use placeholder values like "my-app.jar" — use the EXACT artifact name provided.
- Do NOT forget the EXPOSE instruction.
- Do NOT use CMD when ENTRYPOINT is more appropriate for the main process.
- Do NOT leave downloaded .tar.gz files in the image — clean them up.
- Do NOT skip version verification steps — they catch installation failures early.

REFERENCE EXAMPLE (Java/Maven — follow this structure closely):
\`\`\`dockerfile
FROM ubuntu:22.04

# ─── System dependencies ───
RUN apt-get -y update && apt-get -y upgrade
RUN apt install -y wget gpg

# ─── Amazon Corretto JDK 21 ───
RUN wget -O - https://apt.corretto.aws/corretto.key | gpg --dearmor -o /usr/share/keyrings/corretto-keyring.gpg && echo "deb [signed-by=/usr/share/keyrings/corretto-keyring.gpg] https://apt.corretto.aws stable main" | tee /etc/apt/sources.list.d/corretto.list
RUN apt update
RUN apt install -y java-21-amazon-corretto-jdk
RUN java -version

# ─── Maven 3.9.5 ───
RUN wget https://archive.apache.org/dist/maven/maven-3/3.9.5/binaries/apache-maven-3.9.5-bin.tar.gz
RUN tar -xzf apache-maven-3.9.5-bin.tar.gz && rm apache-maven-3.9.5-bin.tar.gz
RUN mv apache-maven-3.9.5 /opt/
ENV M2_HOME='/opt/apache-maven-3.9.5'
ENV PATH="$M2_HOME/bin:$PATH"
RUN mvn --version

# ─── Application directory ───
RUN mkdir -p /application/lib && chmod -R 777 /application

# ─── Non-root service user ───
RUN groupadd -g 1000 -o tli-service && useradd -d /data -m -u 1000 -g 1000 -o -s /bin/bash tli-service
RUN chown -R tli-service:tli-service /data
RUN chmod -R 777 /data
WORKDIR /data
USER tli-service

# ─── Verify as service user ───
RUN java -version
RUN mvn --version

# ─── Application artifact ───
COPY /target/tli-user-service-1.0.jar /application/lib/spring-boot-application.jar
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "-DactiveProfile=dev", "-XX:+HeapDumpOnOutOfMemoryError", "-XX:+ExitOnOutOfMemoryError", "/application/lib/spring-boot-application.jar"]
\`\`\``;

  const artifactInfo = ctx.artifactName
    ? `Artifact/JAR name: ${ctx.artifactName}`
    : "Artifact name: infer from project name (e.g., ${ctx.projectName}-1.0.jar)";

  const portInfo = ctx.exposedPort
    ? `Port to expose: ${ctx.exposedPort}`
    : "Port to expose: 8080 (default)";

  const userPrompt = `Generate a Dockerfile for the following project:

PROJECT:
  - Service name: ${ctx.projectName}
  - Application type: ${ctx.appType}
  - Build tool: ${ctx.buildTool}
  - ${artifactInfo}
  - ${portInfo}
  - Image name: ${ctx.imageName || ctx.projectName}
  - Dockerfile path context: ${ctx.dockerfilePath || "."}

Generate the complete Dockerfile now.`;

  ctx.emit({
    event: "agent_message",
    data: { agent: "dockerfile_generator", text: "Calling AI to generate Dockerfile..." },
  });

  const { text } = await generateText({
    model: await getChatModel(),
    system: systemPrompt,
    prompt: userPrompt,
  });

  // Clean up any markdown fencing
  let dockerfile = text.trim();
  if (dockerfile.startsWith("```dockerfile")) {
    dockerfile = dockerfile.slice(13);
  } else if (dockerfile.startsWith("```docker")) {
    dockerfile = dockerfile.slice(9);
  } else if (dockerfile.startsWith("```")) {
    dockerfile = dockerfile.slice(3);
  }
  if (dockerfile.endsWith("```")) {
    dockerfile = dockerfile.slice(0, -3);
  }
  dockerfile = dockerfile.trim();

  ctx.emit({
    event: "agent_message",
    data: { agent: "dockerfile_generator", text: "Dockerfile generated successfully." },
  });

  return dockerfile;
}
