import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { updateOrchestrationSchema } from '@/lib/validation/orchestration';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string; orchId: string }> }
) {
  try {
    const { appId, orchId } = await params;

    const orch = await prisma.orchestration.findFirst({
      where: { id: orchId, applicationId: appId },
    });

    if (!orch) {
      return NextResponse.json({ error: 'Orchestration not found' }, { status: 404 });
    }

    // Load steps with agent details
    const steps = await prisma.orchestrationStep.findMany({
      where: { orchestrationId: orchId },
      include: {
        agent: {
          select: { name: true, slug: true },
        },
      },
      orderBy: { stepOrder: 'asc' },
    });

    const mappedSteps = steps.map((step) => ({
      id: step.id,
      stepOrder: step.stepOrder,
      agentId: step.agentId,
      agentName: step.agent.name,
      agentSlug: step.agent.slug,
      inputMapping: step.inputMapping,
    }));

    return NextResponse.json({
      ...orch,
      endpointUrl: `/api/orchestrations/${orch.slug}/run`,
      steps: mappedSteps,
    });
  } catch (error) {
    console.error('Failed to get orchestration:', error);
    return NextResponse.json(
      { error: 'Failed to get orchestration' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string; orchId: string }> }
) {
  try {
    const { appId, orchId } = await params;
    const body = await request.json();
    const parsed = updateOrchestrationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', message: parsed.error.message },
        { status: 400 }
      );
    }

    const { steps, ...orchData } = parsed.data;

    const existing = await prisma.orchestration.findFirst({
      where: { id: orchId, applicationId: appId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Orchestration not found' }, { status: 404 });
    }

    // Update orchestration fields
    const updated = await prisma.orchestration.update({
      where: { id: orchId },
      data: {
        ...orchData,
        updatedAt: new Date(),
      },
    });

    // If steps provided, replace all steps
    if (steps) {
      // Delete existing steps
      await prisma.orchestrationStep.deleteMany({
        where: { orchestrationId: orchId },
      });

      // Insert new steps
      const stepValues = steps.map((step) => ({
        orchestrationId: orchId,
        agentId: step.agentId,
        stepOrder: step.stepOrder,
        inputMapping: step.inputMapping ?? undefined,
      }));

      await prisma.orchestrationStep.createMany({ data: stepValues });
    }

    // Load updated steps for response
    const updatedSteps = await prisma.orchestrationStep.findMany({
      where: { orchestrationId: orchId },
      include: {
        agent: {
          select: { name: true },
        },
      },
      orderBy: { stepOrder: 'asc' },
    });

    const mappedSteps = updatedSteps.map((step) => ({
      stepOrder: step.stepOrder,
      agentId: step.agentId,
      agentName: step.agent.name,
      inputMapping: step.inputMapping,
    }));

    return NextResponse.json({
      ...updated,
      endpointUrl: `/api/orchestrations/${updated.slug}/run`,
      steps: mappedSteps,
    });
  } catch (error) {
    console.error('Failed to update orchestration:', error);
    return NextResponse.json(
      { error: 'Failed to update orchestration' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string; orchId: string }> }
) {
  try {
    const { appId, orchId } = await params;

    const existing = await prisma.orchestration.findFirst({
      where: { id: orchId, applicationId: appId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Orchestration not found' }, { status: 404 });
    }

    await prisma.orchestration.delete({
      where: { id: orchId },
    });

    return NextResponse.json({ message: 'Orchestration deleted' });
  } catch (error) {
    console.error('Failed to delete orchestration:', error);
    return NextResponse.json(
      { error: 'Failed to delete orchestration' },
      { status: 500 }
    );
  }
}
