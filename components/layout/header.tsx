'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  ArrowLeft,
  Sparkles,
  LayoutDashboard,
  Bot,
  GitBranch,
  Play,
  Receipt,
  FileText,
  Settings,
  DollarSign,
  Plus,
  ScrollText,
  Store,
  type LucideIcon,
} from 'lucide-react';
import React from 'react';

type Crumb = { label: string; href?: string; icon?: LucideIcon };

const crumbIcons: Record<string, LucideIcon> = {
  'Agent Builder': Sparkles,
  Applications: LayoutDashboard,
  Dashboard: LayoutDashboard,
  Agents: Bot,
  Orchestrations: GitBranch,
  Playground: Play,
  Billing: Receipt,
  Logs: ScrollText,
  Settings: Settings,
  'Model Pricing': DollarSign,
  New: Plus,
  Marketplace: Store,
};

function buildBreadcrumbs(pathname: string): Crumb[] {
  const segments = pathname.split('/').filter(Boolean);
  const crumbs: Crumb[] = [{ label: 'Agent Builder', href: '/create-agents', icon: Sparkles }];

  let path = '';
  for (let i = 0; i < segments.length; i++) {
    path += `/${segments[i]}`;
    const seg = segments[i];

    if (seg === 'create-agents') continue;

    if (seg === 'applications') {
      crumbs.push({ label: 'Applications', href: '/create-agents', icon: LayoutDashboard });
    } else if (seg === 'agents') {
      crumbs.push({ label: 'Agents', href: path, icon: Bot });
    } else if (seg === 'orchestrations') {
      crumbs.push({ label: 'Orchestrations', href: path, icon: GitBranch });
    } else if (seg === 'new') {
      crumbs.push({ label: 'New', icon: Plus });
    } else if (seg === 'playground') {
      crumbs.push({ label: 'Playground', icon: Play });
    } else if (seg === 'marketplace') {
      crumbs.push({ label: 'Marketplace', icon: Store });
    } else if (seg === 'billing') {
      crumbs.push({ label: 'Billing', icon: Receipt });
    } else if (seg === 'logs') {
      crumbs.push({ label: 'Logs', icon: ScrollText });
    } else if (seg === 'settings') {
      crumbs.push({ label: 'Settings', href: path, icon: Settings });
    } else if (seg === 'model-pricing') {
      crumbs.push({ label: 'Model Pricing', icon: DollarSign });
    } else if (segments[i - 1] === 'applications') {
      crumbs.push({ label: 'Dashboard', href: path, icon: LayoutDashboard });
    }
  }

  return crumbs;
}

export function Header() {
  const pathname = usePathname();
  const crumbs = buildBreadcrumbs(pathname);

  return (
    <header className="ab-header-dark flex h-12 items-center justify-between px-6">
      <Breadcrumb>
        <BreadcrumbList className="gap-1 sm:gap-1.5">
          {crumbs.map((crumb, i) => {
            const isLast = i === crumbs.length - 1;
            const Icon = crumb.icon;
            return (
              <React.Fragment key={i}>
                {i > 0 && (
                  <BreadcrumbSeparator className="text-white/30 [&>svg]:size-3" />
                )}
                <BreadcrumbItem>
                  {isLast || !crumb.href ? (
                    <BreadcrumbPage className="inline-flex items-center gap-1.5 rounded-md bg-gradient-to-r from-amber-500/15 to-orange-500/10 px-2.5 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/20">
                      {Icon && <Icon className="h-3 w-3 text-amber-300" />}
                      {crumb.label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink
                      href={crumb.href}
                      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-white/65 transition-all duration-150 hover:bg-white/[0.08] hover:text-white/90"
                    >
                      {Icon && <Icon className="h-3 w-3 opacity-70" />}
                      {crumb.label}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
      <Link
        href="/"
        className="group inline-flex items-center gap-1.5 rounded-lg border border-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/60 transition-all duration-150 hover:bg-white/[0.08] hover:text-white/90 hover:border-white/10 active:scale-[0.97]"
      >
        <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
        <span>Back</span>
      </Link>
    </header>
  );
}
