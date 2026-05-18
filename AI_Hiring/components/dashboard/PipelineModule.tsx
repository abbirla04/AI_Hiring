"use client";

import ModuleCard from "@/components/dashboard/ModuleCard";
import Skeleton from "@/components/Skeleton";

type Stage = { stage: string; count: number };

type PipelineModuleProps = {
  stages: Stage[];
  loading?: boolean;
};

export default function PipelineModule({ stages, loading = false }: PipelineModuleProps) {
  const max = Math.max(1, ...stages.map((s) => s.count));

  return (
    <ModuleCard title="Candidate Pipeline" subtitle="Progress across your hiring funnel">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)
          : stages.map((stage) => (
              <div key={stage.stage} className="rounded-xl border border-[#e6eefc] bg-[#f8fbff] p-3.5">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{stage.stage}</p>
                <p className="mt-2 text-xl font-semibold tabular-nums text-slate-900">{stage.count}</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-blue-100/70">
                  <div
                    className="h-full rounded-full bg-[#3b82f6] transition-all"
                    style={{ width: `${Math.min(100, (stage.count / max) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
      </div>
    </ModuleCard>
  );
}

