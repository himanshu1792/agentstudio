"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    label: "Dashboard",
    href: "/devops",
    exact: true,
    icon: (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="5" height="5" rx="1" />
        <rect x="9" y="2" width="5" height="5" rx="1" />
        <rect x="2" y="9" width="5" height="5" rx="1" />
        <rect x="9" y="9" width="5" height="5" rx="1" />
      </svg>
    ),
  },
  {
    label: "Projects",
    href: "/devops/projects",
    exact: false,
    icon: (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H2V5H14V2Z" />
        <path d="M14 7H2V14H14V7Z" />
        <path d="M5 10H11" />
        <path d="M5 12H9" />
      </svg>
    ),
  },
  {
    label: "Create Pipeline",
    href: "/devops/create-pipeline",
    exact: false,
    icon: (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 4H6L8 2H14V12H2V4Z" />
        <path d="M6 8H10" />
        <path d="M8 6V10" />
      </svg>
    ),
  },
  {
    label: "Run History",
    href: "/devops/run-history",
    exact: false,
    icon: (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="8" r="6" />
        <path d="M8 5v3l2 2" />
      </svg>
    ),
  },
  {
    label: "Monitoring",
    href: "/devops/monitoring",
    exact: false,
    icon: (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="3" width="14" height="10" rx="1" />
        <path d="M1 8h3l2-3 2 6 2-3h5" />
      </svg>
    ),
  },
];

export function DevOpsTopNav() {
  const pathname = usePathname();

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    <nav className="devops-theme__nav">
      <div className="devops-theme__nav-inner">
        {/* Logo */}
        <Link href="/devops" className="devops-theme__logo">
          <div className="devops-theme__logo-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-white">
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 2C8 2 10 5 10 8C10 11 8 14 8 14" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 2C8 2 6 5 6 8C6 11 8 14 8 14" stroke="currentColor" strokeWidth="1.5" />
              <path d="M2 8H14" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="devops-theme__logo-text">
            DevOps
            <span className="devops-theme__logo-accent">Agent</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="devops-theme__nav-links">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`devops-theme__nav-link ${
                  active ? "devops-theme__nav-link--active" : ""
                }`}
              >
                <span className="devops-theme__nav-link-icon">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Back to AgentStudio */}
        <Link href="/" className="devops-theme__nav-back">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 4L6 8L10 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back
        </Link>
      </div>
    </nav>
  );
}
