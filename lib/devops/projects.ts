import { prisma } from "../prisma";
import { encrypt, decrypt } from "../encryption";

// --- Types ---

export type DevOpsProjectInput = {
  name: string;
  provider: string;
  repoUrl: string;
  pat: string;
  organization: string | null;
  triggerBranch: string;
  appType: string;
  buildTool: string;
};

export type DevOpsProjectView = {
  id: string;
  name: string;
  provider: string;
  repoUrl: string;
  pat: string;
  organization: string | null;
  triggerBranch: string;
  appType: string;
  buildTool: string;
  createdAt: Date;
  updatedAt: Date;
};

export type DevOpsProjectListItem = {
  id: string;
  name: string;
  provider: string;
  repoUrl: string;
  organization: string | null;
  triggerBranch: string;
  appType: string;
  buildTool: string;
  monitoringEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
};

// --- CRUD ---

export async function createDevOpsProject(input: DevOpsProjectInput) {
  return prisma.devOpsProject.create({
    data: {
      name: input.name,
      provider: input.provider,
      repoUrl: input.repoUrl,
      pat: encrypt(input.pat),
      organization: input.organization,
      triggerBranch: input.triggerBranch,
      appType: input.appType,
      buildTool: input.buildTool,
    },
  });
}

export async function listDevOpsProjects(): Promise<DevOpsProjectListItem[]> {
  return prisma.devOpsProject.findMany({
    select: {
      id: true,
      name: true,
      provider: true,
      repoUrl: true,
      organization: true,
      triggerBranch: true,
      appType: true,
      buildTool: true,
      monitoringEnabled: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getDevOpsProject(id: string): Promise<DevOpsProjectView | null> {
  const project = await prisma.devOpsProject.findUnique({ where: { id } });
  if (!project) return null;
  return {
    ...project,
    pat: decrypt(project.pat),
  };
}

export async function updateDevOpsProject(
  id: string,
  input: Partial<DevOpsProjectInput>
) {
  const data: Record<string, unknown> = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.provider !== undefined) data.provider = input.provider;
  if (input.repoUrl !== undefined) data.repoUrl = input.repoUrl;
  if (input.pat !== undefined) data.pat = encrypt(input.pat);
  if (input.organization !== undefined) data.organization = input.organization;
  if (input.triggerBranch !== undefined) data.triggerBranch = input.triggerBranch;
  if (input.appType !== undefined) data.appType = input.appType;
  if (input.buildTool !== undefined) data.buildTool = input.buildTool;

  return prisma.devOpsProject.update({ where: { id }, data });
}

export async function deleteDevOpsProject(id: string) {
  return prisma.devOpsProject.delete({ where: { id } });
}
