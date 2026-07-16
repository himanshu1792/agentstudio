import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ appId: string; agentId: string }> }
) {
  try {
    const { appId, agentId } = await params;

    // Verify agent exists and belongs to app
    const agent = await prisma.builderAgent.findFirst({
      where: { id: agentId, applicationId: appId },
    });

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    const logs = await prisma.executionLog.findMany({
      where: { agentId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json(logs);
  } catch (error) {
    console.error('Failed to get agent logs:', error);
    return NextResponse.json(
      { error: 'Failed to get agent logs' },
      { status: 500 }
    );
  }
}
