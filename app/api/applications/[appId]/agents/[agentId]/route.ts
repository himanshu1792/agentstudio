import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { updateAgentSchema } from '@/lib/validation/agent';
import { extractAllPlaceholders } from '@/lib/utils/prompt-placeholders';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string; agentId: string }> }
) {
  try {
    const { appId, agentId } = await params;
    const agent = await prisma.builderAgent.findFirst({
      where: { id: agentId, applicationId: appId },
    });

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    return NextResponse.json({
      ...agent,
      endpointUrl: `/api/agents/${agent.slug}/run`,
    });
  } catch (error) {
    console.error('Failed to get agent:', error);
    return NextResponse.json(
      { error: 'Failed to get agent' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ appId: string; agentId: string }> }
) {
  try {
    const { appId, agentId } = await params;
    const body = await request.json();
    const parsed = updateAgentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', message: parsed.error.message },
        { status: 400 }
      );
    }

    // Re-extract placeholders if prompts were updated
    let promptPlaceholders: string[] | undefined;
    if (parsed.data.systemPrompt || parsed.data.taskPrompt) {
      // Need current agent to merge prompts for extraction
      const currentAgent = await prisma.builderAgent.findFirst({
        where: { id: agentId, applicationId: appId },
      });

      if (currentAgent) {
        const systemPrompt = parsed.data.systemPrompt ?? currentAgent.systemPrompt;
        const taskPrompt = parsed.data.taskPrompt ?? currentAgent.taskPrompt;
        promptPlaceholders = extractAllPlaceholders(systemPrompt, taskPrompt);
      }
    }

    const existing = await prisma.builderAgent.findFirst({
      where: { id: agentId, applicationId: appId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    const updated = await prisma.builderAgent.update({
      where: { id: agentId },
      data: {
        ...parsed.data,
        ...(promptPlaceholders !== undefined ? { promptPlaceholders } : {}),
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      ...updated,
      endpointUrl: `/api/agents/${updated.slug}/run`,
    });
  } catch (error) {
    console.error('Failed to update agent:', error);
    return NextResponse.json(
      { error: 'Failed to update agent' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string; agentId: string }> }
) {
  try {
    const { appId, agentId } = await params;

    // Delete related execution logs first (FK has no cascade)
    await prisma.executionLog.deleteMany({
      where: { agentId },
    });

    const existing = await prisma.builderAgent.findFirst({
      where: { id: agentId, applicationId: appId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    await prisma.builderAgent.delete({
      where: { id: agentId },
    });

    return NextResponse.json({ message: 'Agent deleted' });
  } catch (error) {
    console.error('Failed to delete agent:', error);
    return NextResponse.json(
      { error: 'Failed to delete agent' },
      { status: 500 }
    );
  }
}
