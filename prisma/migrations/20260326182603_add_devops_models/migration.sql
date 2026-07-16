-- CreateTable
CREATE TABLE "DevOpsProject" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "repoUrl" TEXT NOT NULL,
    "pat" TEXT NOT NULL,
    "organization" TEXT,
    "triggerBranch" TEXT NOT NULL DEFAULT 'main',
    "appType" TEXT NOT NULL,
    "buildTool" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DevOpsProject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PipelineRun" (
    "id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'queued',
    "currentAgent" TEXT,
    "agentPoolName" TEXT NOT NULL,
    "skipTests" BOOLEAN NOT NULL DEFAULT false,
    "envVariables" TEXT,
    "dockerEnabled" BOOLEAN NOT NULL DEFAULT false,
    "dockerfilePath" TEXT DEFAULT '.',
    "registryUrl" TEXT,
    "registryUser" TEXT,
    "registryToken" TEXT,
    "imageName" TEXT,
    "deployEnabled" BOOLEAN NOT NULL DEFAULT false,
    "clusterName" TEXT,
    "namespace" TEXT,
    "deploymentFile" TEXT,
    "generatedYaml" TEXT,
    "prUrl" TEXT,
    "errorMessage" TEXT,
    "projectId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PipelineRun_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PipelineRun" ADD CONSTRAINT "PipelineRun_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "DevOpsProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
