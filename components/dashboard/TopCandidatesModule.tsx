"use client";

import Link from "next/link";
import ModuleCard from "@/components/dashboard/ModuleCard";
import CandidateStatusDot from "@/components/CandidateStatusDot";
import type { CandidateIndicatorKind } from "@/lib/candidateIndicator";

type CandidateRow = {
  id: string;
  name: string;
  role: string;
  score: number;
  indicator: CandidateIndicatorKind;
};

type TopCandidatesModuleProps = {
  candidates: CandidateRow[];
};

export default function TopCandidatesModule({ candidates }: TopCandidatesModuleProps) {
  return (
    <ModuleCard title="Top Candidates" subtitle="Highest AI scores in your pipeline">
      <div className="space-y-2.5">
        {candidates.slice(0, 5).map((c) => (
          <Link
            key={c.id}
            href={`/candidates/${c.id}`}
            className="flex items-center justify-between rounded-xl border border-[#e6eefc] bg-[#f8fbff] px-3 py-2.5 transition hover:bg-white"
          >
            <div className="flex min-w-0 items-start gap-2">
              <CandidateStatusDot kind={c.indicator} className="mt-1.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900">{c.name}</p>
                <p className="text-xs text-slate-500">{c.role}</p>
              </div>
            </div>
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">{c.score}</span>
          </Link>
        ))}
      </div>
    </ModuleCard>
  );
}

