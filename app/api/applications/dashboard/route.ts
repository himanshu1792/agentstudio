import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const apps = await prisma.builderApp.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        agents: { select: { id: true, name: true } },
        _count: { select: { agents: true, orchestrations: true } },
      },
    });

    const allAgentIds = apps.flatMap((a) => a.agents.map((ag) => ag.id));

    const [allLogs, pricing] = await Promise.all([
      allAgentIds.length > 0
        ? prisma.executionLog.findMany({ where: { agentId: { in: allAgentIds } } })
        : Promise.resolve([]),
      prisma.modelPricing.findMany(),
    ]);

    const priceMap = new Map(pricing.map((p) => [p.modelId, p]));

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    function costForLogs(logs: typeof allLogs) {
      let c = 0;
      for (const log of logs) {
        if (log.model && log.promptTokens && log.completionTokens) {
          const price = priceMap.get(log.model);
          if (price) {
            c +=
              (log.promptTokens / 1000) * Number(price.inputPricePer1k) +
              (log.completionTokens / 1000) * Number(price.outputPricePer1k);
          }
        }
      }
      return c;
    }

    const perApp = apps.map((app) => {
      const appAgentIds = new Set(app.agents.map((a) => a.id));
      const appLogs = allLogs.filter((l) => l.agentId && appAgentIds.has(l.agentId));
      const runs = appLogs.length;
      const completed = appLogs.filter((l) => l.status === 'completed').length;
      const success = runs > 0 ? (completed / runs) * 100 : 0;
      const mtdLogs = appLogs.filter(
        (l) => l.createdAt && l.createdAt >= monthStart && l.status === 'completed'
      );
      const cost = costForLogs(mtdLogs);
      return {
        id: app.id,
        name: app.name,
        description: app.description,
        createdAt: app.createdAt,
        agentCount: app._count.agents,
        orchestrationCount: app._count.orchestrations,
        runs,
        successPct: Number(success.toFixed(1)),
        costMtd: Number(cost.toFixed(2)),
        status: app._count.agents > 0 ? 'active' : 'paused',
      };
    });

    // Per-agent performance (runs count) — top across all apps
    const agentRunCounts = new Map<string, { id: string; name: string; runs: number }>();
    for (const app of apps) {
      for (const ag of app.agents) {
        agentRunCounts.set(ag.id, { id: ag.id, name: ag.name, runs: 0 });
      }
    }
    for (const log of allLogs) {
      if (log.agentId && agentRunCounts.has(log.agentId)) {
        agentRunCounts.get(log.agentId)!.runs++;
      }
    }
    const agentPerformance = Array.from(agentRunCounts.values()).sort(
      (a, b) => b.runs - a.runs
    );

    // Totals
    const totalRuns = allLogs.length;
    const totalCompleted = allLogs.filter((l) => l.status === 'completed').length;
    const successRate = totalRuns > 0 ? (totalCompleted / totalRuns) * 100 : 0;
    const mtdAllLogs = allLogs.filter(
      (l) => l.createdAt && l.createdAt >= monthStart && l.status === 'completed'
    );
    const totalCostMtd = costForLogs(mtdAllLogs);
    const totalOrchestrations = apps.reduce((s, a) => s + a._count.orchestrations, 0);
    const activeApps = perApp.filter((p) => p.status === 'active').length;

    return NextResponse.json({
      totals: {
        applications: apps.length,
        activeApplications: activeApps,
        totalAgents: allAgentIds.length,
        totalOrchestrations,
        totalRuns,
        successRate: Number(successRate.toFixed(1)),
        costMtd: Number(totalCostMtd.toFixed(2)),
      },
      applications: perApp,
      agentPerformance,
    });
  } catch (error) {
    console.error('Failed to get dashboard data:', error);
    return NextResponse.json({ error: 'Failed to get dashboard data' }, { status: 500 });
  }
}
