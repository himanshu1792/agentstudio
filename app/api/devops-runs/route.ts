import { NextRequest, NextResponse } from "next/server";
import { pipelineRunSchema } from "@/lib/schemas/pipeline-run";
import { createPipelineRun } from "@/lib/devops/pipeline-runs";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/devops-runs — Create a new pipeline run and return its ID.
 * The frontend uses this ID to open an SSE stream.
 */
export async function POST(request: NextRequest) {
  const body = await request.json();

  const validated = pipelineRunSchema.safeParse(body);
  if (!validated.success) {
    return NextResponse.json(
      { message: "Validation failed", errors: validated.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Verify project exists
  const project = await prisma.devOpsProject.findUnique({
    where: { id: validated.data.projectId },
  });
  if (!project) {
    return NextResponse.json({ message: "Project not found." }, { status: 404 });
  }

  const run = await createPipelineRun(validated.data);

  return NextResponse.json({ id: run.id }, { status: 201 });
}
