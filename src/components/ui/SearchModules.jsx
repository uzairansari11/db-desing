"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { modules } from "@/data/modules";
import { cn } from "@/lib/utils";

export function SearchModules() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const out = [];
    for (const m of modules) {
      if (m.title.toLowerCase().includes(term) || m.summary.toLowerCase().includes(term)) {
        out.push({ kind: "module", id: m.slug, title: m.title, href: `/modules/${m.slug}` });
      }
      for (const l of m.lessons || []) {
        if (l.title.toLowerCase().includes(term)) {
          out.push({
            kind: "lesson",
            id: `${m.slug}#${l.id}`,
            title: `${m.title} → ${l.title}`,
            href: `/modules/${m.slug}#${l.id}`,
          });
        }
      }
      if (out.length > 12) break;
    }
    return out.slice(0, 12);
  }, [q]);

  return (
    <div ref={wrapRef} className="relative">
      <div className="flex items-center gap-2 h-9 px-3 surface-muted rounded-md ring-focus focus-within:ring-2 ring-brand-500/40">
        <Search size={14} className="text-muted" />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search modules, lessons, concepts…"
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted"
        />
        <kbd className="hidden sm:inline text-[10px] text-muted">/</kbd>
      </div>
      {open && q && (
        <div className="absolute z-30 mt-1 left-0 right-0 surface rounded-md shadow-lg max-h-96 overflow-y-auto scrollbar-thin">
          {results.length === 0 ? (
            <div className="p-4 text-xs text-muted">No matches. Try “index”, “normalization”, “M2M”, etc.</div>
          ) : (
            results.map((r) => (
              <Link
                key={r.id}
                href={r.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "block px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="truncate">{r.title}</span>
                  <span className="text-[10px] uppercase text-muted ml-2">{r.kind}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
