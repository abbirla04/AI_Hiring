import type { ButtonHTMLAttributes, ReactNode } from "react";
import { theme } from "@/styles/theme";

type ButtonVariant = "primary" | "secondary";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

function joinClasses(...classes: Array<string | undefined | false>) {
  return classes.filter(Boolean).join(" ");
}

export default function Button({ variant = "primary", className, children, ...props }: ButtonProps) {
  const variantClass = variant === "primary" ? theme.button.primary : theme.button.secondary;

  return (
    <button
      {...props}
      className={joinClasses(
        "rounded-lg px-5 py-2.5 text-sm font-semibold transition",
        variantClass,
        className,
      )}
    >
      {children}
    </button>
  );
}
