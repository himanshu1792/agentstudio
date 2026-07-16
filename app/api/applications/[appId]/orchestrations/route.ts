import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { nanoid } from 'nanoid';
import { createOrchestrationSchema } from '@/lib/validation/orchestration';
import { generateSlug } from '@/lib/utils/slug';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;

    // Verify application exists
    const app = await prisma.builderApp.findFirst({
      where: { id: appId },
    });

    if (!app) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    // Get orchestrations with their steps
    const orchList = await prisma.orchestration.findMany({
      where: { applicationId: appId },
      orderBy: { createdAt: 'desc' },
    });

    // For each orchestration, load steps with agent names
    const result = await Promise.all(
      orchList.map(async (orch) => {
        const steps = await prisma.orchestrationStep.findMany({
          where: { orchestrationId: orch.id },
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

        return {
          ...orch,
          endpointUrl: `/api/orchestrations/${orch.slug}/run`,
          steps: mappedSteps,
        };
      })
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to list orchestrations:', error);
    return NextResponse.json(
      { error: 'Failed to list orchestrations' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string }> }
) {
  try {
    const { appId } = await params;

    // Verify application exists
    const app = await prisma.builderApp.findFirst({
      where: { id: appId },
    });

    if (!app) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    const body = await request.json();
    const parsed = createOrchestrationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', message: parsed.error.message },
        { status: 400 }
      );
    }

    // Verify all agents exist and belong to this application
    for (const step of parsed.data.steps) {
      const agent = await prisma.builderAgent.findFirst({
        where: { id: step.agentId },
      });

      if (!agent) {
        return NextResponse.json(
          { error: `Agent not found: ${step.agentId}` },
          { status: 400 }
        );
      }

      if (agent.applicationId !== appId) {
        return NextResponse.json(
          { error: `Agent ${step.agentId} does not belong to this application` },
          { status: 400 }
        );
      }
    }

    let slug = generateSlug(parsed.data.name);

    // Ensure slug uniqueness
    const existingSlug = await prisma.orchestration.findMany({
      where: { slug },
    });

    if (existingSlug.length > 0) {
      slug = `${slug}-${nanoid(6)}`;
    }

    // Create orchestration
    const created = await prisma.orchestration.create({
      data: {
        applicationId: appId,
        slug,
        name: parsed.data.name,
        description: parsed.data.description ?? null,
      },
    });

    // Create steps
    const stepValues = parsed.data.steps.map((step) => ({
      orchestrationId: created.id,
      agentId: step.agentId,
      stepOrder: step.stepOrder,
      inputMapping: step.inputMapping ?? undefined,
    }));

    await prisma.orchestrationStep.createMany({ data: stepValues });

    // Load steps with agent names for response
    const steps = await prisma.orchestrationStep.findMany({
      where: { orchestrationId: created.id },
      include: {
        agent: {
          select: { name: true },
        },
      },
      orderBy: { stepOrder: 'asc' },
    });

    const mappedSteps = steps.map((step) => ({
      stepOrder: step.stepOrder,
      agentId: step.agentId,
      agentName: step.agent.name,
      inputMapping: step.inputMapping,
    }));

    return NextResponse.json(
      {
        ...created,
        endpointUrl: `/api/orchestrations/${slug}/run`,
        steps: mappedSteps,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create orchestration:', error);
    return NextResponse.json(
      { error: 'Failed to create orchestration' },
      { status: 500 }
    );
  }
}
