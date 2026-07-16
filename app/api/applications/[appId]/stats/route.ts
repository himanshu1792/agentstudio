import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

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

    // Count agents
    const agentCount = await prisma.builderAgent.count({
      where: { applicationId: appId },
    });

    // Count orchestrations
    const orchCount = await prisma.orchestration.count({
      where: { applicationId: appId },
    });

    // Get agent IDs for this application
    const appAgents = await prisma.builderAgent.findMany({
      where: { applicationId: appId },
      select: { id: true },
    });

    const agentIds = appAgents.map((a) => a.id);

    let totalRuns = 0;
    let successCount = 0;
    let failCount = 0;
    let avgDuration = 0;
    let costMtd = 0;

    const agentPerformance: Array<{
      id: string;
      name: string;
      slug: string;
      isActive: boolean;
      totalRuns: number;
      successRuns: number;
      failedRuns: number;
      avgDurationMs: number;
      lastRunAt: Date | null;
    }> = [];

    if (agentIds.length > 0) {
      // Total execution stats - fetch all logs for these agents and compute in JS
      const allLogs = await prisma.executionLog.findMany({
        where: { agentId: { in: agentIds } },
      });

      totalRuns = allLogs.length;
      successCount = allLogs.filter((l) => l.status === 'completed').length;
      failCount = allLogs.filter((l) => l.status === 'failed').length;
      const totalDuration = allLogs.reduce((sum, l) => sum + (l.durationMs ?? 0), 0);
      avgDuration = totalRuns > 0 ? Math.round(totalDuration / totalRuns) : 0;

      // Cost MTD
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

      const mtdLogs = await prisma.executionLog.findMany({
        where: {
          agentId: { in: agentIds },
          createdAt: { gte: monthStart },
          status: 'completed',
        },
      });

      const pricing = await prisma.modelPricing.findMany();
      const priceMap = new Map(pricing.map((p) => [p.modelId, p]));

      for (const log of mtdLogs) {
        if (log.model && log.promptTokens && log.completionTokens) {
          const price = priceMap.get(log.model);
          if (price) {
            costMtd +=
              (log.promptTokens / 1000) * Number(price.inputPricePer1k) +
              (log.completionTokens / 1000) * Number(price.outputPricePer1k);
          }
        }
      }

      // Per-agent performance
      const allAgents = await prisma.builderAgent.findMany({
        where: { applicationId: appId },
      });

      for (const agent of allAgents) {
        const agentLogs = allLogs.filter((l) => l.agentId === agent.id);
        const agentTotal = agentLogs.length;
        const agentCompleted = agentLogs.filter((l) => l.status === 'completed').length;
        const agentFailed = agentLogs.filter((l) => l.status === 'failed').length;
        const agentDurationSum = agentLogs.reduce((sum, l) => sum + (l.durationMs ?? 0), 0);
        const agentAvgDuration = agentTotal > 0 ? Math.round(agentDurationSum / agentTotal) : 0;
        const lastLog = agentLogs.length > 0
          ? agentLogs.reduce((latest, l) =>
              (l.createdAt && (!latest.createdAt || l.createdAt > latest.createdAt)) ? l : latest
            )
          : null;

        agentPerformance.push({
          id: agent.id,
          name: agent.name,
          slug: agent.slug,
          isActive: agent.isActive,
          totalRuns: agentTotal,
          successRuns: agentCompleted,
          failedRuns: agentFailed,
          avgDurationMs: agentAvgDuration,
          lastRunAt: lastLog?.createdAt ?? null,
        });
      }
    }

    // Orchestration performance
    const orchList = await prisma.orchestration.findMany({
      where: { applicationId: appId },
    });

    const orchestrationPerformance = await Promise.all(
      orchList.map(async (orch) => {
        const orchLogs = await prisma.executionLog.findMany({
          where: { orchestrationId: orch.id },
        });

        // Count distinct orchestration run IDs
        const runIds = new Set(orchLogs.map((l) => l.orchestrationRunId).filter(Boolean));
        const completedRunIds = new Set(
          orchLogs
            .filter((l) => l.status === 'completed')
            .map((l) => l.orchestrationRunId)
            .filter(Boolean)
        );
        const totalDuration = orchLogs.reduce((sum, l) => sum + (l.durationMs ?? 0), 0);
        const orchAvgDuration = orchLogs.length > 0 ? Math.round(totalDuration / orchLogs.length) : 0;
        const lastLog = orchLogs.length > 0
          ? orchLogs.reduce((latest, l) =>
              (l.createdAt && (!latest.createdAt || l.createdAt > latest.createdAt)) ? l : latest
            )
          : null;

        return {
          id: orch.id,
          name: orch.name,
          slug: orch.slug,
          isActive: orch.isActive,
          totalRuns: runIds.size,
          successRuns: completedRunIds.size,
          avgDurationMs: orchAvgDuration,
          lastRunAt: lastLog?.createdAt ?? null,
        };
      })
    );

    // Executions over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    let executionsOverTime: Array<{ date: string; completed: number; failed: number }> = [];

    if (agentIds.length > 0) {
      const recentLogs = await prisma.executionLog.findMany({
        where: {
          agentId: { in: agentIds },
          createdAt: { gte: thirtyDaysAgo },
        },
      });

      // Group by date in JS
      const dayMap = new Map<string, { completed: number; failed: number }>();
      for (const log of recentLogs) {
        if (!log.createdAt) continue;
        const dateStr = log.createdAt.toISOString().split('T')[0];
        const existing = dayMap.get(dateStr) ?? { completed: 0, failed: 0 };
        if (log.status === 'completed') existing.completed++;
        if (log.status === 'failed') existing.failed++;
        dayMap.set(dateStr, existing);
      }

      executionsOverTime = Array.from(dayMap.entries())
        .map(([date, counts]) => ({ date, ...counts }))
        .sort((a, b) => a.date.localeCompare(b.date));
    }

    const successRate = totalRuns > 0 ? ((successCount / totalRuns) * 100).toFixed(1) : '0.0';

    return NextResponse.json({
      application: app,
      summary: {
        totalAgents: agentCount,
        totalOrchestrations: orchCount,
        totalRuns,
        successRate: `${successRate}%`,
        avgResponseTimeMs: avgDuration,
        costMtd: `$${costMtd.toFixed(2)}`,
      },
      agentPerformance,
      orchestrationPerformance,
      executionsOverTime,
    });
  } catch (error) {
    console.error('Failed to get stats:', error);
    return NextResponse.json(
      { error: 'Failed to get stats' },
      { status: 500 }
    );
  }
}
