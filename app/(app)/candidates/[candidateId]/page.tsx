"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import CandidateStatusDot from "@/components/CandidateStatusDot";
import type { CandidateIndicatorKind } from "@/lib/candidateIndicator";
import { getDemoCandidateById, isDemoCandidateId } from "@/lib/demoData";
import { getToken } from "@/lib/auth";

export default function CandidateProfilePage() {
  const params = useParams<{ candidateId: string }>();
  const router = useRouter();
  const id = params.candidateId;
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    setOk(true);
  }, [router]);

  const candidate = isDemoCandidateId(id) ? getDemoCandidateById(id) : null;

  if (!ok) {
    return <p className="text-sm text-slate-500">Loading…</p>;
  }

  const indicatorKind: CandidateIndicatorKind = candidate ? candidate.indicator : "active";

  if (!candidate) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-slate-600">Candidate not found in demo data.</p>
        <Link href="/candidates" className="text-sm font-medium text-slate-900 underline">
          ← Back to candidates
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/candidates" className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline">
        ← Candidates
      </Link>

      <div>
        <div className="flex flex-wrap items-center gap-3">
          <CandidateStatusDot kind={indicatorKind} />
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{candidate.name}</h1>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          {candidate.role} · <span className="text-slate-500">{candidate.stage}</span>
        </p>
      </div>

      <div className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
        Demo profile — sample resume and scores for product preview.
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">AI score</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{candidate.score}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Stage</p>
          <p className="mt-2 text-lg font-medium text-slate-900">{candidate.stage}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Role</p>
          <p className="mt-2 text-lg font-medium text-slate-900">{candidate.role}</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 text-slate-900">
          <FileText className="h-5 w-5 text-slate-400" strokeWidth={1.75} />
          <h2 className="text-base font-semibold">Resume preview</h2>
        </div>
        <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/80 p-6 text-sm leading-relaxed text-slate-600">
          <p className="font-medium text-slate-800">{candidate.name}</p>
          <p className="mt-2">
            Experienced professional targeting <strong>{candidate.role}</strong> roles. Sample summary for
            demonstration: shipped features end-to-end, collaborated with design and product, and improved core
            metrics in past roles.
          </p>
          <ul className="mt-4 list-inside list-disc space-y-1 text-slate-600">
            <li>Key technologies aligned with your job description</li>
            <li>Impact bullets and measurable outcomes (demo)</li>
            <li>Education & certifications (preview)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
