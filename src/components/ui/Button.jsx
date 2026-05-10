import { cn } from "@/lib/utils";

const VARIANTS = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-700 shadow-sm",
  secondary:
    "bg-gray-100 dark:bg-[rgb(22,27,34)] text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-[rgb(28,34,42)]",
  ghost:
    "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[rgb(22,27,34)]",
  outline:
    "border border-gray-300 dark:border-[rgb(46,54,64)] text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-[rgb(22,27,34)]",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700",
};

const SIZES = {
  sm: "h-8 px-3 text-xs rounded-md",
  md: "h-9 px-4 text-sm rounded-md",
  lg: "h-10 px-5 text-sm rounded-md",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors ring-focus disabled:opacity-50 disabled:pointer-events-none",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
