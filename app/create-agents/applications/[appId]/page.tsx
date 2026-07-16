'use client';

import { useParams } from 'next/navigation';
import { useStats } from '@/hooks/use-stats';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { AgentStatsTable } from '@/components/dashboard/agent-stats-table';
import { OrchestrationStatsTable } from '@/components/dashboard/orchestration-stats-table';
import { SuccessRateChart } from '@/components/dashboard/success-rate-chart';
import { ResponseTimeChart } from '@/components/dashboard/response-time-chart';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Loader2, LayoutDashboard, PieChart, TrendingUp, Users, Network } from 'lucide-react';

export default function DashboardPage() {
  const { appId } = useParams<{ appId: string }>();
  const { stats, isLoading } = useStats(appId);

  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-sm ring-1 ring-indigo-400/30">
          <LayoutDashboard className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{stats.application.name}</h1>
          <p className="text-muted-foreground leading-relaxed">
            {stats.application.description || 'Application dashboard'}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards summary={stats.summary} />

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-muted-foreground" />
              Success Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SuccessRateChart
              successRate={stats.summary.successRate}
              totalRuns={stats.summary.totalRuns}
            />
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              Activity Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponseTimeChart data={stats.executionsOverTime} />
          </CardContent>
        </Card>
      </div>

      {/* Performance Tables */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            Agent Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AgentStatsTable agents={stats.agentPerformance} />
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="h-4 w-4 text-muted-foreground" />
            Orchestration Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <OrchestrationStatsTable orchestrations={stats.orchestrationPerformance} />
        </CardContent>
      </Card>
    </div>
  );
}
