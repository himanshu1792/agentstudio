"use client";

import { useRef, useCallback, useEffect, useState } from "react";

/* ────────────────────────────────────────────────
   Animated SVG Icons (Teal palette)
   ──────────────────────────────────────────────── */

function YamlGeneratorIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" className="yaml-gen-icon">
      <style>{`
        .yaml-gen-icon .gear {
          animation: gearSpin 6s linear infinite;
          transform-origin: 16px 16px;
        }
        .yaml-gen-icon .code-line {
          animation: codeAppear 2s ease-in-out infinite;
          opacity: 0;
        }
        .yaml-gen-icon .code-line:nth-child(2) { animation-delay: 0.3s; }
        .yaml-gen-icon .code-line:nth-child(3) { animation-delay: 0.6s; }
        .yaml-gen-icon .code-line:nth-child(4) { animation-delay: 0.9s; }
        @keyframes gearSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes codeAppear {
          0%, 100% { opacity: 0; transform: translateX(-4px); }
          30%, 70% { opacity: 0.8; transform: translateX(0); }
        }
      `}</style>
      {/* Gear outline */}
      <circle cx="16" cy="16" r="10" className="gear" stroke="currentColor" strokeWidth="1" strokeOpacity="0.15" strokeDasharray="3 5" />
      {/* Code lines */}
      <line x1="8" y1="10" x2="18" y2="10" className="code-line" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="10" y1="14" x2="22" y2="14" className="code-line" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="10" y1="18" x2="20" y2="18" className="code-line" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="8" y1="22" x2="16" y2="22" className="code-line" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      {/* Doc frame */}
      <rect x="5" y="4" width="22" height="24" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

function PrCreatorIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" className="pr-creator-icon">
      <style>{`
        .pr-creator-icon .branch-line {
          animation: branchGrow 2.5s ease-in-out infinite;
          stroke-dasharray: 20;
          stroke-dashoffset: 20;
        }
        .pr-creator-icon .merge-dot {
          animation: mergePulse 2.5s ease-in-out infinite;
          transform-origin: center;
        }
        @keyframes branchGrow {
          0% { stroke-dashoffset: 20; }
          50%, 100% { stroke-dashoffset: 0; }
        }
        @keyframes mergePulse {
          0%, 40% { r: 0; opacity: 0; }
          60% { r: 3; opacity: 1; }
          100% { r: 3; opacity: 0.5; }
        }
      `}</style>
      {/* Main branch */}
      <line x1="10" y1="6" x2="10" y2="26" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* Feature branch */}
      <path d="M10 12C14 12 18 8 22 8" className="branch-line" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M22 8C22 14 18 18 10 20" className="branch-line" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" style={{ animationDelay: "0.5s" }} />
      {/* Dots */}
      <circle cx="10" cy="12" r="3" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="22" cy="8" r="3" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="20" r="3" className="merge-dot" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/* ────────────────────────────────────────────────
   Agent Data
   ──────────────────────────────────────────────── */
const agents = [
  {
    name: "YAML Generator",
    description: "AI-powered engine that generates production-ready azure-pipelines.yml tailored to your stack",
    icon: <YamlGeneratorIcon />,
    gradient: "linear-gradient(135deg, #0D9488, #0F766E)",
    glow: "rgba(13, 148, 136, 0.3)",
    iconBg: "#CCFBF1",
    iconColor: "#0D9488",
  },
  {
    name: "PR Creator",
    description: "Pushes the generated YAML to a new branch and opens a pull request automatically",
    icon: <PrCreatorIcon />,
    gradient: "linear-gradient(135deg, #0891B2, #0E7490)",
    glow: "rgba(8, 145, 178, 0.3)",
    iconBg: "#CFFAFE",
    iconColor: "#0891B2",
  },
];

const DEPTH = 12;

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
    <div className="relative" style={{ perspective: "700px", animationDelay: `${index * 150}ms` }}>
      <div
        className="absolute -inset-3 rounded-2xl blur-2xl transition-opacity duration-500 pointer-events-none"
        style={{ background: agent.glow, opacity: hovered ? 0.5 : 0 }}
      />
      <div
        className="absolute inset-x-3 -bottom-1 h-6 rounded-2xl blur-lg transition-all duration-500 pointer-events-none"
        style={{
          background: "rgba(0,0,0,0.15)",
          opacity: hovered ? 0.8 : 0.3,
          transform: hovered ? "scaleX(0.95)" : "scaleX(0.85)",
        }}
      />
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
        <div
          className="relative overflow-hidden rounded-xl bg-white"
          style={{
            transform: `translateZ(${DEPTH / 2}px)`,
            border: "1px solid rgba(0,0,0,0.06)",
          }}
        >
          <div className="h-1" style={{ background: agent.gradient }} />
          <div
            className="absolute top-0 left-0 right-0 h-[50%] pointer-events-none transition-opacity duration-300"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.6) 0%, transparent 100%)",
              opacity: hovered ? 0.4 : 0,
            }}
          />
          <div className="p-5">
            <div className="flex items-start justify-between">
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
              <div className="flex items-center gap-1.5">
                <div className="relative flex items-center justify-center w-4 h-4">
                  <div className="absolute w-2.5 h-2.5 rounded-full animate-ping" style={{ background: agent.iconColor, opacity: 0.3 }} />
                  <div className="relative w-1.5 h-1.5 rounded-full" style={{ background: agent.iconColor }} />
                </div>
                <span className="text-[11px] font-medium text-gray-400">Ready</span>
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-[15px] font-semibold text-gray-900 tracking-tight">{agent.name}</h3>
              <p className="mt-1 text-[12px] leading-relaxed text-gray-500">{agent.description}</p>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <div className="flex-1 h-1 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ background: agent.gradient, width: hovered ? "100%" : "0%" }}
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

export function DevOpsAgentShowcase() {
  return (
    <div>
      <div className="flex items-center gap-3 text-sm font-semibold text-gray-900">
        Meet Your DevOps Agents
        <div className="flex-1 h-px bg-gray-100" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6" style={{ marginTop: "1.25rem" }}>
        {agents.map((agent, i) => (
          <AgentCard3D key={agent.name} agent={agent} index={i} />
        ))}
      </div>
    </div>
  );
}
