"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen w-full">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex flex-1 flex-col min-w-0">
        <Topbar onOpenSidebar={() => setOpen(true)} />
        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 lg:py-10 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
        <footer className="border-t border-gray-200 dark:border-[rgb(34,41,50)] py-6 text-center text-xs text-muted">
          Built for mastering Django database design — practical, deep, production-aware.
        </footer>
      </div>
    </div>
  );
}
