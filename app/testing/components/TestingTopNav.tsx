"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    label: "Dashboard",
    href: "/testing",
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
    label: "Applications",
    href: "/testing/applications",
    exact: false,
    icon: (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="12" height="12" rx="2" />
        <path d="M2 6h12" />
        <circle cx="4.5" cy="4" r="0.5" fill="currentColor" />
        <circle cx="6.5" cy="4" r="0.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "E2E Testing",
    href: "/testing/smoke-testing",
    exact: false,
    icon: (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 1v4M5 6l-2-2M11 6l2-2" />
        <path d="M4 8a4 4 0 108 0" />
        <path d="M6 12h4" />
        <path d="M7 14h2" />
      </svg>
    ),
  },
  {
    label: "Exploratory Testing",
    href: "/testing/regression-testing",
    exact: false,
    icon: (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 14l3-4 3 2 3-5 3-3" />
        <path d="M12 4h2v2" />
      </svg>
    ),
  },
  {
    label: "Run History",
    href: "/testing/run-history",
    exact: false,
    icon: (
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="8" r="6" />
        <path d="M8 5v3l2 2" />
      </svg>
    ),
  },
];

export function TestingTopNav() {
  const pathname = usePathname();

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    <nav className="testing-theme__nav">
      <div className="testing-theme__nav-inner">
        {/* Logo */}
        <Link href="/testing" className="testing-theme__logo">
          <div className="testing-theme__logo-icon">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-white"
            >
              <path
                d="M3 3L8 1L13 3V7C13 10.5 10.5 13.5 8 15C5.5 13.5 3 10.5 3 7V3Z"
                fill="currentColor"
                fillOpacity="0.3"
              />
              <path
                d="M3 3L8 1L13 3V7C13 10.5 10.5 13.5 8 15C5.5 13.5 3 10.5 3 7V3Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M6 8L7.5 9.5L10.5 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="testing-theme__logo-text">
            Test
            <span className="testing-theme__logo-accent">Agent</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="testing-theme__nav-links">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`testing-theme__nav-link ${
                  active ? "testing-theme__nav-link--active" : ""
                }`}
              >
                <span className="testing-theme__nav-link-icon">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Back to AgentForge */}
        <Link href="/" className="testing-theme__nav-back">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 4L6 8L10 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back
        </Link>
      </div>
    </nav>
  );
}
