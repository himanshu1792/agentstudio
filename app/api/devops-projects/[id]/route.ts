import { NextRequest, NextResponse } from "next/server";
import {
  getDevOpsProject,
  updateDevOpsProject,
  deleteDevOpsProject,
} from "@/lib/devops/projects";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await getDevOpsProject(id);
  if (!project) {
    return NextResponse.json({ message: "Project not found" }, { status: 404 });
  }
  // Don't expose decrypted PAT in GET response
  return NextResponse.json({ ...project, pat: "••••••••" });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const updated = await updateDevOpsProject(id, body);
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await deleteDevOpsProject(id);
  return NextResponse.json({ message: "Deleted" });
}
