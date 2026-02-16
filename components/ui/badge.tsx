import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  className?: string;
};

export function Badge({ children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-border-gray bg-white px-3 py-1 text-xs font-medium uppercase tracking-wide text-brand-black",
        className,
      )}
    >
      {children}
    </span>
  );
}

