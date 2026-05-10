"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export function CodeBlock({ code, language = "python", title, className }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {}
  };
  return (
    <div className={cn("rounded-lg overflow-hidden surface", className)}>
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-[rgb(34,41,50)] bg-gray-50/60 dark:bg-[rgb(18,22,28)]">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted">
          <span className="h-2 w-2 rounded-full bg-rose-400" />
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="ml-2">{title || language}</span>
        </div>
        <button
          onClick={copy}
          className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-gray-900 dark:hover:text-gray-100 ring-focus rounded px-2 py-1"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="text-[12.5px] leading-6 p-4 overflow-x-auto scrollbar-thin font-mono text-gray-800 dark:text-gray-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}
