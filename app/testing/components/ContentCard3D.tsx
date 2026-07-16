"use client";

import { useRef, useCallback, useEffect, useState } from "react";

const accentGradients = {
  primary: { gradient: "linear-gradient(135deg, #6C5CE7, #5A4BD1)", glow: "rgba(108, 92, 231, 0.25)" },
  accent:  { gradient: "linear-gradient(135deg, #3B82F6, #2563EB)", glow: "rgba(59, 130, 246, 0.25)" },
  success: { gradient: "linear-gradient(135deg, #10B981, #059669)", glow: "rgba(16, 185, 129, 0.25)" },
  warning: { gradient: "linear-gradient(135deg, #F59E0B, #D97706)", glow: "rgba(245, 158, 11, 0.25)" },
};

const DEPTH = 8;

export function ContentCard3D({
  accent = "primary",
  children,
}: {
  accent?: "primary" | "accent" | "success" | "warning";
  children: React.ReactNode;
}) {
  const cubeRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const [hovered, setHovered] = useState(false);
  const colors = accentGradients[accent];

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const el = cubeRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rx = (y - 0.5) * -4;  // subtler for content cards
      const ry = (x - 0.5) * 4;
      el.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
    cancelAnimationFrame(rafRef.current);
    if (cubeRef.current) {
      cubeRef.current.style.transform = "rotateX(1deg) rotateY(0deg)";
    }
  }, []);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return (
    <div className="relative" style={{ perspective: "900px" }}>
      {/* Glow */}
      <div
        className="absolute -inset-2 rounded-2xl blur-xl transition-opacity duration-500 pointer-events-none"
        style={{ background: colors.glow, opacity: hovered ? 0.4 : 0 }}
      />

      {/* 3D Cube */}
      <div
        ref={cubeRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={handleMouseLeave}
        className="relative"
        style={{
          transform: "rotateX(1deg) rotateY(0deg)",
          transition: "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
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
              ? "0 8px 25px -5px rgba(0,0,0,0.08)"
              : "0 1px 3px rgba(0,0,0,0.04)",
            transition: "box-shadow 0.3s ease",
          }}
        >
          {/* Accent top bar */}
          <div className="h-0.5" style={{ background: colors.gradient }} />
          {children}
        </div>
      </div>
    </div>
  );
}
