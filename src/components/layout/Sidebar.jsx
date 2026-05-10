"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Map,
  Library,
  GitBranch,
  Database,
  Boxes,
  Lightbulb,
  Briefcase,
  FlaskConical,
  ClipboardCheck,
  CheckSquare,
  Rocket,
  Compass,
  ChevronDown,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Learning Roadmap", href: "/roadmap", icon: Map },
  {
    label: "Modules",
    href: "/modules",
    icon: Library,
    children: [
      { label: "All modules", href: "/modules" },
      { label: "1. Foundations", href: "/modules/foundations" },
      { label: "2. ER Modeling", href: "/modules/er-modeling" },
      { label: "3. Django Fields", href: "/modules/django-fields" },
      { label: "4. Relationships", href: "/modules/relationships" },
      { label: "5. on_delete", href: "/modules/on-delete" },
      { label: "6. Normalization", href: "/modules/normalization" },
      { label: "7. Constraints", href: "/modules/constraints" },
      { label: "8. Indexing", href: "/modules/indexing" },
      { label: "9. Query Perf", href: "/modules/query-performance" },
      { label: "10. Transactions", href: "/modules/transactions" },
      { label: "11. Production Design", href: "/modules/production-design" },
      { label: "12. Advanced Topics", href: "/modules/advanced-topics" },
    ],
  },
  { label: "Relationship Visualizer", href: "/labs/relationships", icon: GitBranch },
  { label: "Indexing Lab", href: "/labs/indexing", icon: Database },
  { label: "Constraint Lab", href: "/labs/constraints", icon: Boxes },
  { label: "Normalization Lab", href: "/labs/normalization", icon: Lightbulb },
  { label: "Case Studies", href: "/case-studies", icon: Briefcase },
  { label: "Deep Dives", href: "/deep-dives", icon: Compass },
  { label: "Exercises", href: "/exercises", icon: FlaskConical },
  { label: "Quizzes", href: "/quizzes", icon: ClipboardCheck },
  { label: "Production Checklist", href: "/checklist", icon: CheckSquare },
  { label: "Final Projects", href: "/projects", icon: Rocket },
];

export function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden transition-opacity",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />
      <aside
        className={cn(
          "fixed lg:sticky top-0 z-40 h-screen w-72 shrink-0 border-r border-gray-200 dark:border-[rgb(34,41,50)] bg-white/80 dark:bg-[rgb(11,15,21)]/95 backdrop-blur transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-14 items-center justify-between px-4 border-b border-gray-200 dark:border-[rgb(34,41,50)]">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center font-bold">
              D
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold">DB Mastery</div>
              <div className="text-[10px] uppercase tracking-wider text-muted">
                Django · Production
              </div>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>
        <nav className="overflow-y-auto scrollbar-thin h-[calc(100vh-3.5rem)] px-3 py-3 space-y-1">
          {NAV.map((item) => (
            <NavItem key={item.href} item={item} />
          ))}
          <div className="px-3 pt-6 pb-2 text-[10px] uppercase tracking-wider text-muted">
            Reference
          </div>
          <a
            href="https://docs.djangoproject.com/en/stable/topics/db/models/"
            target="_blank"
            rel="noreferrer"
            className="block px-3 py-2 text-xs rounded-md text-muted hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
          >
            Django Models Docs ↗
          </a>
          <a
            href="https://docs.djangoproject.com/en/stable/ref/models/fields/"
            target="_blank"
            rel="noreferrer"
            className="block px-3 py-2 text-xs rounded-md text-muted hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
          >
            Field Reference ↗
          </a>
        </nav>
      </aside>
    </>
  );
}

function NavItem({ item }) {
  const pathname = usePathname();
  const active = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
  const [open, setOpen] = useState(active);

  if (!item.children) {
    const Icon = item.icon;
    return (
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
          active
            ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-medium"
            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
        )}
      >
        {Icon ? <Icon size={16} /> : <span className="w-4" />}
        {item.label}
      </Link>
    );
  }

  const Icon = item.icon;
  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md text-sm transition-colors",
          active
            ? "bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 font-medium"
            : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
        )}
      >
        <span className="flex items-center gap-3">
          {Icon ? <Icon size={16} /> : null}
          {item.label}
        </span>
        <ChevronDown
          size={14}
          className={cn("transition-transform", open ? "rotate-0" : "-rotate-90")}
        />
      </button>
      {open && (
        <div className="ml-7 mt-1 border-l border-gray-200 dark:border-[rgb(34,41,50)] pl-3 space-y-0.5">
          {item.children.map((c) => {
            const childActive = pathname === c.href;
            return (
              <Link
                key={c.href}
                href={c.href}
                className={cn(
                  "block px-2 py-1.5 rounded text-xs",
                  childActive
                    ? "text-brand-700 dark:text-brand-300 bg-brand-50/60 dark:bg-brand-900/20 font-medium"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
                )}
              >
                {c.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
