"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import type { DashboardStats as DashboardStatsType } from "@/lib/scenarios";

type StatCard = {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent: "primary" | "accent" | "success" | "warning";
};

const DEPTH = 10;

const accentColors = {
  primary: { side: "#5A4BD1", bottom: "#4C3DB5", glow: "rgba(108, 92, 231, 0.3)", gradient: "linear-gradient(135deg, #6C5CE7, #5A4BD1)" },
  accent:  { side: "#2563EB", bottom: "#1D4ED8", glow: "rgba(59, 130, 246, 0.3)", gradient: "linear-gradient(135deg, #3B82F6, #2563EB)" },
  success: { side: "#059669", bottom: "#047857", glow: "rgba(16, 185, 129, 0.3)", gradient: "linear-gradient(135deg, #10B981, #059669)" },
  warning: { side: "#D97706", bottom: "#B45309", glow: "rgba(245, 158, 11, 0.3)", gradient: "linear-gradient(135deg, #F59E0B, #D97706)" },
};

function StatCard3D({ label, value, icon, accent }: StatCard) {
  const cubeRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const [hovered, setHovered] = useState(false);
  const colors = accentColors[accent];

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const el = cubeRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rx = (y - 0.5) * -8;
      const ry = (x - 0.5) * 8;
      el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02,1.02,1.02)`;
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
    cancelAnimationFrame(rafRef.current);
    if (cubeRef.current) {
      cubeRef.current.style.transform = "rotateX(2deg) rotateY(0deg) scale3d(1,1,1)";
    }
  }, []);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return (
    <div className="relative" style={{ perspective: "600px" }}>
      {/* Glow */}
      <div
        className="absolute -inset-2 rounded-2xl blur-xl transition-opacity duration-500 pointer-events-none"
        style={{ background: colors.glow, opacity: hovered ? 0.6 : 0 }}
      />

      <div
        ref={cubeRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={handleMouseLeave}
        className="relative cursor-pointer"
        style={{
          transform: "rotateX(2deg) rotateY(0deg) scale3d(1,1,1)",
          transition: "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
          transformStyle: "preserve-3d",
        }}
      >
        {/* FRONT FACE */}
        <div
          className="relative overflow-hidden rounded-xl bg-white"
          style={{
            transform: `translateZ(${DEPTH / 2}px)`,
            border: "1px solid rgba(0,0,0,0.06)",
            boxShadow: hovered
              ? "0 10px 30px -5px rgba(0,0,0,0.08)"
              : "0 1px 3px rgba(0,0,0,0.04)",
            transition: "box-shadow 0.3s ease",
          }}
        >
          {/* Accent top strip */}
          <div className="h-1" style={{ background: colors.gradient }} />

          <div className="p-5 flex items-start justify-between">
            <div>
              <p className="text-[13px] font-medium text-gray-500">{label}</p>
              <p className="mt-2 text-[30px] font-bold tracking-tight text-gray-900 leading-none">
                {value}
              </p>
            </div>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg transition-transform duration-300"
              style={{
                background: hovered ? colors.gradient : undefined,
                backgroundColor: hovered ? undefined : `${colors.glow.replace("0.3", "0.12")}`,
                color: hovered ? "white" : undefined,
                transform: hovered ? "scale(1.1) rotate(-5deg)" : "scale(1)",
              }}
            >
              {icon}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardStats({
  appCount,
  stats,
}: {
  appCount: number;
  stats: DashboardStatsType;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <StatCard3D
        label="Applications"
        value={appCount}
        accent="primary"
        icon={
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <rect x="2" y="2" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <rect x="11" y="2" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <rect x="2" y="11" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <rect x="11" y="11" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        }
      />
      <StatCard3D
        label="Scripts Generated"
        value={stats.scriptsGenerated}
        accent="accent"
        icon={
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M6 7L3 10L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 7L17 10L14 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 4L8 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        }
      />
      <StatCard3D
        label="Total Runs"
        value={stats.totalRuns}
        accent="success"
        icon={
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M8 4L14 10L8 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        }
      />
      <StatCard3D
        label="Success Rate"
        value={stats.successRate !== null ? `${stats.successRate}%` : "N/A"}
        accent="warning"
        icon={
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M6 10L9 13L14 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        }
      />
    </div>
  );
}
