import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createApplicationSchema } from '@/lib/validation/application';

export async function GET() {
  try {
    const result = await prisma.builderApp.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { agents: true, orchestrations: true },
        },
        agents: { select: { id: true } },
        orchestrations: { select: { id: true } },
      },
    });

    // Count ExecutionLogs per application (runs = standalone agent executions + orchestration runs)
    const shaped = await Promise.all(
      result.map(async (a) => {
        const agentIds = a.agents.map((x) => x.id);
        const orchIds = a.orchestrations.map((x) => x.id);

        const orClauses: Array<Record<string, unknown>> = [];
        if (agentIds.length > 0) {
          orClauses.push({ agentId: { in: agentIds }, orchestrationId: null });
        }
        if (orchIds.length > 0) {
          orClauses.push({ orchestrationId: { in: orchIds } });
        }

        const runCount =
          orClauses.length > 0
            ? await prisma.executionLog.count({ where: { OR: orClauses } })
            : 0;

        return {
          id: a.id,
          name: a.name,
          description: a.description,
          createdAt: a.createdAt,
          updatedAt: a.updatedAt,
          agentCount: a._count.agents,
          orchestrationCount: a._count.orchestrations,
          runCount,
        };
      })
    );

    return NextResponse.json(shaped);
  } catch (error) {
    console.error('Failed to list applications:', error);
    return NextResponse.json(
      { error: 'Failed to list applications' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createApplicationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', message: parsed.error.message },
        { status: 400 }
      );
    }

    const created = await prisma.builderApp.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description ?? null,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('Failed to create application:', error);
    return NextResponse.json(
      { error: 'Failed to create application' },
      { status: 500 }
    );
  }
}
