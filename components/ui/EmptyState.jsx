import { cn } from "@/lib/utils";

export function EmptyState({ icon: Icon, title, description, className }) {
  return (
    <div className={cn("surface rounded-xl py-12 px-6 text-center", className)}>
      {Icon && (
        <div className="mx-auto mb-4 h-10 w-10 rounded-full bg-brand-50 dark:bg-brand-900/30 grid place-items-center text-brand-700 dark:text-brand-300">
          <Icon size={18} />
        </div>
      )}
      <div className="font-semibold">{title}</div>
      {description && <div className="text-sm text-muted mt-2">{description}</div>}
    </div>
  );
}
