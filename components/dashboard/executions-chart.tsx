'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { DashboardStats } from '@/hooks/use-stats';

interface ExecutionsChartProps {
  agents: DashboardStats['agentPerformance'];
  orchestrations: DashboardStats['orchestrationPerformance'];
}

export function ExecutionsChart({ agents, orchestrations }: ExecutionsChartProps) {
  const data = [
    ...agents.map((agent) => ({
      name: agent.name,
      successful: agent.successRuns,
      failed: agent.failedRuns,
    })),
    ...orchestrations.map((orchestration) => ({
      name: orchestration.name,
      successful: orchestration.successRuns,
      failed: orchestration.totalRuns - orchestration.successRuns,
    })),
  ];

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
        No execution data yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(240, data.length * 44)}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 24, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
        <XAxis type="number" tick={{ fontSize: 12 }} />
        <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={160} />
        <Tooltip
          contentStyle={{
            borderRadius: '8px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          }}
        />
        <Legend />
        <Bar dataKey="successful" name="Successful" fill="#6ee7b7" stackId="runs" />
        <Bar dataKey="failed" name="Failed" fill="#fca5a5" stackId="runs" />
      </BarChart>
    </ResponsiveContainer>
  );
}
