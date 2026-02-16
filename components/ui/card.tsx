import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border-gray bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(17,17,17,0.08)]",
        className,
      )}
      {...props}
    />
  );
}

