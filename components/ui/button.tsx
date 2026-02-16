import Link from "next/link";
import { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost";

type SharedProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
};

type ButtonProps = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

type LinkButtonProps = SharedProps & {
  href: string;
  target?: string;
  rel?: string;
};

const baseClasses =
  "inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-red/50 focus-visible:ring-offset-2";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary-red text-white hover:bg-[#a60f1a]",
  secondary: "border border-primary-red bg-white text-brand-black hover:bg-neutral-bg",
  ghost:
    "rounded-none border-0 px-0 text-brand-black underline-offset-4 hover:underline focus-visible:ring-0 focus-visible:ring-offset-0",
};

function getClasses(variant: ButtonVariant, className?: string) {
  return cn(baseClasses, variantClasses[variant], className);
}

export function Button(props: ButtonProps | LinkButtonProps) {
  const { children, variant = "primary", className } = props;

  if ("href" in props && props.href) {
    const { href, target, rel } = props as LinkButtonProps;

    return (
      <Link href={href} target={target} rel={rel} className={getClasses(variant, className)}>
        {children}
      </Link>
    );
  }

  const { type = "button", ...rest } = props as ButtonProps;

  return (
    <button type={type} className={getClasses(variant, className)} {...rest}>
      {children}
    </button>
  );
}

