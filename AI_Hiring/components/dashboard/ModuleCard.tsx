"use client";

import type { ReactNode } from "react";

type ModuleCardProps = {
  title: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  children: ReactNode;
};

export default function ModuleCard({ title, subtitle, rightSlot, children }: ModuleCardProps) {
  return (
    <section className="rounded-xl border border-[#e6eefc] bg-white p-5 shadow-sm transition duration-200 hover:shadow-[0_10px_28px_-16px_rgba(59,130,246,0.35)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
        {rightSlot}
      </div>
      {children}
    </section>
  );
}

