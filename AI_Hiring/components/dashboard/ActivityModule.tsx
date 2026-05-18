"use client";

import Link from "next/link";
import { Calendar, FileText, Sparkles, UserPlus } from "lucide-react";
import ModuleCard from "@/components/dashboard/ModuleCard";
import EmptyState from "@/components/EmptyState";
import Skeleton from "@/components/Skeleton";

type ActivityKind = "user" | "spark" | "calendar" | "file";
type ActivityRow = {
  key: string;
  text: string;
  time: string;
  icon: ActivityKind;
  href?: string;
};

type ActivityModuleProps = {
  rows: ActivityRow[];
  loading?: boolean;
  sampleTag?: boolean;
};

function ActivityIcon({ kind }: { kind: ActivityKind }) {
  const cls = "h-4 w-4 shrink-0 text-slate-400";
  if (kind === "spark") return <Sparkles className={cls} strokeWidth={1.75} />;
  if (kind === "calendar") return <Calendar className={cls} strokeWidth={1.75} />;
  if (kind === "file") return <FileText className={cls} strokeWidth={1.75} />;
  return <UserPlus className={cls} strokeWidth={1.75} />;
}

export default function ActivityModule({ rows, loading = false, sampleTag = false }: ActivityModuleProps) {
  return (
    <ModuleCard
      title="Recent Activity"
      rightSlot={sampleTag ? <span className="text-xs font-medium uppercase text-slate-400">Sample</span> : undefined}
    >
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-4 w-full max-w-md" />
          <Skeleton className="h-4 w-full max-w-lg" />
          <Skeleton className="h-4 w-full max-w-sm" />
        </div>
      ) : rows.length === 0 ? (
        <EmptyState title="No recent activity" description="Events appear here as your team works through candidates." className="py-6" />
      ) : (
        <ul className="space-y-0 divide-y divide-slate-100">
          {rows.map((row) => {
            const inner = (
              <>
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 ring-1 ring-slate-100">
                  <ActivityIcon kind={row.icon} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-800">{row.text}</p>
                  <p className="mt-1 text-xs text-slate-400">{row.time}</p>
                </div>
              </>
            );
            return (
              <li key={row.key}>
                {row.href ? (
                  <Link href={row.href} className="-mx-2 flex gap-3 rounded-lg px-2 py-3 transition hover:bg-slate-50">
                    {inner}
                  </Link>
                ) : (
                  <div className="flex gap-3 py-3">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </ModuleCard>
  );
}

