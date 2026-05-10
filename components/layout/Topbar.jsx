"use client";

import { Menu, Moon, Sun, Github } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { SearchModules } from "@/components/ui/SearchModules";

export function Topbar({ onOpenSidebar }) {
  const { theme, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-20 h-14 border-b border-gray-200 dark:border-[rgb(34,41,50)] bg-white/80 dark:bg-[rgb(11,15,21)]/85 backdrop-blur">
      <div className="h-full px-4 sm:px-6 lg:px-10 max-w-[1400px] mx-auto flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 rounded hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <div className="flex-1 max-w-xl">
          <SearchModules />
        </div>
        <div className="flex items-center gap-1">
          <a
            href="https://github.com/django/django"
            target="_blank"
            rel="noreferrer"
            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)] text-muted"
            aria-label="Django GitHub"
          >
            <Github size={18} />
          </a>
          <button
            onClick={toggle}
            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
