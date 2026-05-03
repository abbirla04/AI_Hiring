"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CandidateStatusDot from "@/components/CandidateStatusDot";
import CandidatesCategoryNav from "@/components/candidates/CandidatesCategoryNav";
import CandidatesGrid from "@/components/candidates/CandidatesGrid";
import { demoCandidates } from "@/lib/demoData";
import { getToken } from "@/lib/auth";

export default function CandidatesPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    setMounted(true);
  }, [router]);

  if (!mounted) {
    return <p className="text-sm text-slate-500">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Candidates</h1>
        <p className="mt-1 text-sm text-slate-600">Browse applicants and AI scores (demo preview).</p>
      </div>

      <div className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
        Demo Mode: sample profiles below. Live candidates appear after applications on your jobs.
      </div>

      <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 px-4 py-3 text-sm text-slate-600">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status indicators</p>
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
          <CandidateStatusDot kind="active" showLabel />
          <CandidateStatusDot kind="non_active" showLabel />
          <CandidateStatusDot kind="fulfilled" showLabel />
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Recruitment stage</p>
        <CandidatesCategoryNav />
      </div>

      <CandidatesGrid candidates={demoCandidates} />
    </div>
  );
}
