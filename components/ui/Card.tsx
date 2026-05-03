import type { HTMLAttributes, ReactNode } from "react";
import { theme } from "@/styles/theme";

type CardPadding = "p-4" | "p-5" | "p-6";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  padding?: CardPadding;
};

function joinClasses(...classes: Array<string | undefined | false>) {
  return classes.filter(Boolean).join(" ");
}

export default function Card({ children, className, padding = "p-5", ...props }: CardProps) {
  return (
    <div {...props} className={joinClasses(theme.card, padding, className)}>
      {children}
    </div>
  );
}
