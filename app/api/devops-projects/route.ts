import { NextRequest, NextResponse } from "next/server";
import { devOpsProjectSchema } from "@/lib/schemas/devops-project";
import {
  createDevOpsProject,
  listDevOpsProjects,
} from "@/lib/devops/projects";

export async function GET() {
  const projects = await listDevOpsProjects();
  return NextResponse.json(projects);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const validated = devOpsProjectSchema.safeParse(body);
  if (!validated.success) {
    return NextResponse.json(
      { message: "Validation failed", errors: validated.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const project = await createDevOpsProject({
    ...validated.data,
    organization: validated.data.organization ?? null,
  });

  return NextResponse.json(project, { status: 201 });
}
