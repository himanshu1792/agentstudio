"use client";

import { useRef, useCallback, useEffect, useState } from "react";

/* ────────────────────────────────────────────────
   Animated SVG Icons
   ──────────────────────────────────────────────── */

// Planner: Lightbulb with radiating rays that pulse
function PlannerIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" className="planner-icon">
      <style>{`
        .planner-icon .bulb-glow {
          animation: bulbPulse 3s ease-in-out infinite;
          transform-origin: center;
        }
        .planner-icon .ray {
          animation: rayPulse 3s ease-in-out infinite;
          transform-origin: center;
          opacity: 0;
        }
        .planner-icon .ray:nth-child(2) { animation-delay: 0.1s; }
        .planner-icon .ray:nth-child(3) { animation-delay: 0.2s; }
        .planner-icon .ray:nth-child(4) { animation-delay: 0.3s; }
        .planner-icon .ray:nth-child(5) { animation-delay: 0.15s; }
        .planner-icon .ray:nth-child(6) { animation-delay: 0.25s; }
        @keyframes bulbPulse {
          0%, 100% { fill-opacity: 0.08; }
          50% { fill-opacity: 0.25; }
        }
        @keyframes rayPulse {
          0%, 100% { opacity: 0; transform: scale(0.8); }
          40%, 60% { opacity: 0.6; transform: scale(1); }
        }
      `}</style>
      {/* Glow behind bulb */}
      <circle cx="16" cy="12" r="8" className="bulb-glow" fill="currentColor" fillOpacity="0.08" />
      {/* Rays */}
      <line x1="16" y1="2" x2="16" y2="4" className="ray" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="24" y1="5" x2="22.5" y2="6.5" className="ray" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="27" y1="12" x2="25" y2="12" className="ray" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="8" y1="5" x2="9.5" y2="6.5" className="ray" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="5" y1="12" x2="7" y2="12" className="ray" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Bulb body */}
      <path
        d="M16 6C12.69 6 10 8.69 10 12C10 14.22 11.21 16.16 13 17.2V20C13 20.55 13.45 21 14 21H18C18.55 21 19 20.55 19 20V17.2C20.79 16.16 22 14.22 22 12C22 8.69 19.31 6 16 6Z"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      />
      {/* Filament lines */}
      <path d="M14 24H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14.5 27H17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// Executor: Play button with orbiting ring
function ExecutorIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" className="executor-icon">
      <style>{`
        .executor-icon .orbit-ring {
          animation: orbitSpin 4s linear infinite;
          transform-origin: center;
        }
        .executor-icon .orbit-dot {
          animation: orbitSpin 4s linear infinite;
          transform-origin: 16px 16px;
        }
        .executor-icon .play-pulse {
          animation: playPulse 2s ease-in-out infinite;
          transform-origin: center;
        }
        @keyframes orbitSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes playPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>
      {/* Orbiting ring */}
      <circle cx="16" cy="16" r="13" className="orbit-ring" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.2" strokeDasharray="4 6" />
      {/* Orbiting dot */}
      <circle cx="16" cy="3" r="1.5" className="orbit-dot" fill="currentColor" fillOpacity="0.5" />
      {/* Inner circle */}
      <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.3" />
      {/* Play triangle */}
      <path
        className="play-pulse"
        d="M13 10L23 16L13 22V10Z"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        fill="currentColor" fillOpacity="0.1"
      />
    </svg>
  );
}

// Healer: Wrench with oscillating rotation
function HealerIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" className="healer-icon">
      <style>{`
        .healer-icon .wrench {
          animation: wrenchOscillate 3s ease-in-out infinite;
          transform-origin: 16px 16px;
        }
        .healer-icon .sparkle {
          animation: sparkleFlash 3s ease-in-out infinite;
          transform-origin: center;
        }
        .healer-icon .sparkle:nth-child(2) { animation-delay: 1s; }
        .healer-icon .sparkle:nth-child(3) { animation-delay: 2s; }
        @keyframes wrenchOscillate {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(12deg); }
          50% { transform: rotate(0deg); }
          75% { transform: rotate(-12deg); }
        }
        @keyframes sparkleFlash {
          0%, 60%, 100% { opacity: 0; transform: scale(0); }
          70%, 90% { opacity: 1; transform: scale(1); }
        }
      `}</style>
      {/* Sparkles */}
      <circle cx="8" cy="8" r="1.2" className="sparkle" fill="currentColor" fillOpacity="0.5" />
      <circle cx="25" cy="10" r="1" className="sparkle" fill="currentColor" fillOpacity="0.4" />
      <circle cx="10" cy="24" r="0.8" className="sparkle" fill="currentColor" fillOpacity="0.6" />
      {/* Wrench */}
      <g className="wrench">
        <path
          d="M20.4 8.6a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.5 5.5 0 0 1-7.3 7.3L12 23a2.12 2.12 0 0 1-3-3l7.2-7.2a5.5 5.5 0 0 1 7.3-7.3L20.4 8.6z"
          stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        />
        {/* Bolt head detail */}
        <circle cx="22" cy="10" r="1" fill="currentColor" fillOpacity="0.3" />
      </g>
    </svg>
  );
}

/* ────────────────────────────────────────────────
   Agent Data
   ──────────────────────────────────────────────── */
const agents = [
  {
    name: "Planner",
    description: "Analyzes your test scenarios and creates structured, professional testing plans",
    icon: <PlannerIcon />,
    color: "primary" as const,
    gradient: "linear-gradient(135deg, #6C5CE7, #5A4BD1)",
    glow: "rgba(108, 92, 231, 0.3)",
    side: "#5A4BD1",
    bottom: "#4C3DB5",
    iconBg: "#EDE9FE",
    iconColor: "#6C5CE7",
  },
  {
    name: "Executor",
    description: "Executes test plans in a real browser using Playwright's testing framework",
    icon: <ExecutorIcon />,
    color: "accent" as const,
    gradient: "linear-gradient(135deg, #3B82F6, #2563EB)",
    glow: "rgba(59, 130, 246, 0.3)",
    side: "#2563EB",
    bottom: "#1D4ED8",
    iconBg: "#DBEAFE",
    iconColor: "#3B82F6",
  },
  {
    name: "Healer",
    description: "Automatically fixes broken test scripts when application UI changes",
    icon: <HealerIcon />,
    color: "success" as const,
    gradient: "linear-gradient(135deg, #10B981, #059669)",
    glow: "rgba(16, 185, 129, 0.3)",
    side: "#059669",
    bottom: "#047857",
    iconBg: "#D1FAE5",
    iconColor: "#10B981",
  },
];

const DEPTH = 12;

/* ────────────────────────────────────────────────
   3D Agent Card
   ──────────────────────────────────────────────── */
function AgentCard3D({ agent, index }: { agent: (typeof agents)[number]; index: number }) {
  const cubeRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const el = cubeRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rx = (y - 0.5) * -10;
      const ry = (x - 0.5) * 10;
      el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.03,1.03,1.03)`;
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
    <div
      className="relative"
      style={{
        perspective: "700px",
        animationDelay: `${index * 150}ms`,
      }}
    >
      {/* Glow */}
      <div
        className="absolute -inset-3 rounded-2xl blur-2xl transition-opacity duration-500 pointer-events-none"
        style={{ background: agent.glow, opacity: hovered ? 0.5 : 0 }}
      />

      {/* Drop shadow */}
      <div
        className="absolute inset-x-3 -bottom-1 h-6 rounded-2xl blur-lg transition-all duration-500 pointer-events-none"
        style={{
          background: "rgba(0,0,0,0.15)",
          opacity: hovered ? 0.8 : 0.3,
          transform: hovered ? "scaleX(0.95)" : "scaleX(0.85)",
        }}
      />

      {/* 3D Cube */}
      <div
        ref={cubeRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={handleMouseLeave}
        className="relative"
        style={{
          transform: "rotateX(2deg) rotateY(0deg) scale3d(1,1,1)",
          transition: "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
          transformStyle: "preserve-3d",
        }}
      >
        {/* ══════ FRONT FACE ══════ */}
        <div
          className="relative overflow-hidden rounded-xl bg-white"
          style={{
            transform: `translateZ(${DEPTH / 2}px)`,
            border: "1px solid rgba(0,0,0,0.06)",
          }}
        >
          {/* Accent bar */}
          <div className="h-1" style={{ background: agent.gradient }} />

          {/* Glass reflection on hover */}
          <div
            className="absolute top-0 left-0 right-0 h-[50%] pointer-events-none transition-opacity duration-300"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.6) 0%, transparent 100%)",
              opacity: hovered ? 0.4 : 0,
            }}
          />

          <div className="p-5">
            <div className="flex items-start justify-between">
              {/* Animated Icon */}
              <div
                className="flex h-14 w-14 items-center justify-center rounded-xl transition-all duration-500"
                style={{
                  background: hovered ? agent.gradient : agent.iconBg,
                  color: hovered ? "white" : agent.iconColor,
                  transform: hovered ? "scale(1.1)" : "scale(1)",
                  boxShadow: hovered ? `0 8px 20px -4px ${agent.glow}` : "none",
                }}
              >
                {agent.icon}
              </div>

              {/* Status indicator */}
              <div className="flex items-center gap-1.5">
                <div className="relative flex items-center justify-center w-4 h-4">
                  <div
                    className="absolute w-2.5 h-2.5 rounded-full animate-ping"
                    style={{ background: agent.iconColor, opacity: 0.3 }}
                  />
                  <div
                    className="relative w-1.5 h-1.5 rounded-full"
                    style={{ background: agent.iconColor }}
                  />
                </div>
                <span className="text-[11px] font-medium text-gray-400">Ready</span>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="text-[15px] font-semibold text-gray-900 tracking-tight">{agent.name}</h3>
              <p className="mt-1 text-[12px] leading-relaxed text-gray-500">{agent.description}</p>
            </div>

            {/* Activity bar */}
            <div className="mt-4 flex items-center gap-2">
              <div className="flex-1 h-1 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    background: agent.gradient,
                    width: hovered ? "100%" : "0%",
                  }}
                />
              </div>
              <span
                className="text-[10px] font-medium transition-colors duration-300"
                style={{ color: hovered ? agent.iconColor : "#d1d5db" }}
              >
                {hovered ? "Active" : "Idle"}
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────
   Agent Showcase
   ──────────────────────────────────────────────── */
export function AgentShowcase() {
  return (
    <div>
      <div className="testing-theme__section-heading">
        Meet Your Agents
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6" style={{ marginTop: "1.25rem" }}>
        {agents.map((agent, i) => (
          <AgentCard3D key={agent.name} agent={agent} index={i} />
        ))}
      </div>
    </div>
  );
}
