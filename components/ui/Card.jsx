import { cn } from "@/lib/utils";

export function Card({ className, children, hover = false, ...props }) {
  return (
    <div
      className={cn(
        "surface rounded-xl shadow-sm",
        hover && "transition-all hover:shadow-md hover:-translate-y-0.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children }) {
  return (
    <div className={cn("px-5 pt-5 pb-3 border-b border-gray-200 dark:border-[rgb(34,41,50)]", className)}>
      {children}
    </div>
  );
}

export function CardBody({ className, children }) {
  return <div className={cn("px-5 py-4", className)}>{children}</div>;
}

export function CardTitle({ className, children }) {
  return <h3 className={cn("text-sm font-semibold tracking-tight", className)}>{children}</h3>;
}

export function CardDescription({ className, children }) {
  return <p className={cn("text-xs text-muted mt-1", className)}>{children}</p>;
}
