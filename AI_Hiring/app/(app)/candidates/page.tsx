"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CandidateStatusDot from "@/components/CandidateStatusDot";
import CandidatesCategoryNav from "@/components/candidates/CandidatesCategoryNav";
import CandidatesGrid from "@/components/candidates/CandidatesGrid";
import { getToken } from "@/lib/auth";
import {
  fetchRecruiterCandidates,
  indicatorForStage,
  type LiveCandidate,
} from "@/lib/recruiterCandidatesApi";

type GridCandidate = {
  id: string;
  name: string;
  score: number;
  stage: string;
  role: string;
  indicator: "active" | "non_active" | "fulfilled";
};

function toGridShape(c: LiveCandidate): GridCandidate {
  return {
    // Use applicationId so rows stay unique when one candidate applies to
    // multiple jobs (otherwise React warns about duplicate keys).
    id: c.applicationId,
    name: c.name,
    score: typeof c.score === "number" ? Math.round(c.score) : 0,
    stage: c.stage.charAt(0).toUpperCase() + c.stage.slice(1),
    role: c.job?.title ?? "—",
    indicator: indicatorForStage(c.stage),
  };
}

export default function CandidatesPage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<GridCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { candidates: live } = await fetchRecruiterCandidates();
        if (!cancelled) {
          setCandidates(live.map(toGridShape));
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Could not load candidates.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Candidates</h1>
        <p className="mt-1 text-sm text-slate-600">
          Live applicants across your hiring projects.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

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

      {loading ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-8 text-center text-sm text-slate-500">
          Loading candidates…
        </p>
      ) : (
        <CandidatesGrid candidates={candidates} />
      )}
    </div>
  );
}
