"use client";

import Link from "next/link";

type StatModuleProps = {
  label: string;
  value: string;
  href?: string;
};

export default function StatModule({ label, value, href }: StatModuleProps) {
  const inner = (
    <div className="rounded-xl border border-[#e6eefc] bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-16px_rgba(59,130,246,0.45)]">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{value}</p>
    </div>
  );

  if (!href) return inner;
  return <Link href={href}>{inner}</Link>;
}

