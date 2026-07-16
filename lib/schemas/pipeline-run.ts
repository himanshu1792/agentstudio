import { z } from "zod";

export const pipelineRunSchema = z.object({
  projectId: z.string().min(1, { error: "Please select a project" }),
  agentPoolName: z.string().min(1, { error: "Agent pool name is required" }),
  variableGroup: z.string().nullable().optional().transform((v) => v || null),
  skipTests: z.boolean().default(false),
  envVariables: z
    .string()
    .nullable()
    .optional()
    .transform((v) => v || null),

  // Docker
  dockerEnabled: z.boolean().default(false),
  generateDockerfile: z.boolean().default(false),
  dockerfilePath: z.string().nullable().optional().default("."),
  registryUrl: z.string().nullable().optional().transform((v) => v || null),
  registryUser: z.string().nullable().optional().transform((v) => v || null),
  registryToken: z.string().nullable().optional().transform((v) => v || null),
  imageName: z.string().nullable().optional().transform((v) => v || null),
  artifactName: z.string().nullable().optional().transform((v) => v || null),
  exposedPort: z.string().nullable().optional().transform((v) => v || null),

  // Deploy
  deployEnabled: z.boolean().default(false),
  generateDeployManifest: z.boolean().default(false),
  clusterName: z.string().nullable().optional().transform((v) => v || null),
  namespace: z.string().nullable().optional().transform((v) => v || null),
  deploymentName: z.string().nullable().optional().transform((v) => v || null),
  containerName: z.string().nullable().optional().transform((v) => v || null),
  deploymentFile: z.string().nullable().optional().transform((v) => v || null),
  replicas: z.number().int().min(1).nullable().optional().default(1),
});

export type PipelineRunSchemaInput = z.infer<typeof pipelineRunSchema>;
