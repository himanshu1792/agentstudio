import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { saveReportMarkdown } from "@/lib/scenarios";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/runs/[id]/report — Return the markdown report for a run.
 */
export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  const scenario = await prisma.scenario.findUnique({
    where: { id },
    select: { id: true, reportMarkdown: true },
  });

  if (!scenario) {
    return NextResponse.json({ message: "Run not found." }, { status: 404 });
  }

  if (!scenario.reportMarkdown) {
    return NextResponse.json({ message: "No report available for this run." }, { status: 404 });
  }

  return NextResponse.json({ reportMarkdown: scenario.reportMarkdown });
}

/**
 * POST /api/runs/[id]/report — Save a markdown report for a run.
 * Body: { reportMarkdown: string }
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  const scenario = await prisma.scenario.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!scenario) {
    return NextResponse.json({ message: "Run not found." }, { status: 404 });
  }

  const body = await request.json();
  const { reportMarkdown } = body;

  if (typeof reportMarkdown !== "string" || !reportMarkdown.trim()) {
    return NextResponse.json({ message: "reportMarkdown must be a non-empty string." }, { status: 400 });
  }

  await saveReportMarkdown(id, reportMarkdown.trim());

  return NextResponse.json({ success: true }, { status: 200 });
}
