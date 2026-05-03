"use client";

import { Briefcase, Gift, Sparkles, Video } from "lucide-react";

export type DashboardStats = {
  applied: number;
  interviews: number;
  resumeScore: number | null;
  offers: number;
};

type StatsCardsProps = {
  stats: DashboardStats;
};

const cards = [
  {
    key: "applied" as const,
    label: "Applied Jobs",
    icon: Briefcase,
    format: (s: DashboardStats) => String(s.applied),
  },
  {
    key: "interviews" as const,
    label: "Interviews Scheduled",
    icon: Video,
    format: (s: DashboardStats) => String(s.interviews),
  },
  {
    key: "resumeScore" as const,
    label: "AI Resume Score",
    icon: Sparkles,
    format: (s: DashboardStats) =>
      s.resumeScore != null && !Number.isNaN(s.resumeScore)
        ? `${Math.round(s.resumeScore)}`
        : "—",
  },
  {
    key: "offers" as const,
    label: "Offers Received",
    icon: Gift,
    format: (s: DashboardStats) => String(s.offers),
  },
];

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ key, label, icon: Icon, format }) => (
        <div
          key={key}
          className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{format(stats)}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-50 text-slate-700">
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
