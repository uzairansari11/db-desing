import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, description, actions, className }) {
  return (
    <div className={cn("mb-8", className)}>
      {eyebrow && (
        <div className="text-[10px] uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400 mb-2 font-semibold">
          {eyebrow}
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>
          {description && (
            <p className="text-sm text-muted mt-2 max-w-3xl">{description}</p>
          )}
        </div>
        {actions}
      </div>
    </div>
  );
}
