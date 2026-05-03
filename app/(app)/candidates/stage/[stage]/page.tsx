"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import CandidatesCategoryNav from "@/components/candidates/CandidatesCategoryNav";
import CandidatesGrid from "@/components/candidates/CandidatesGrid";
import { demoCandidates } from "@/lib/demoData";
import { getToken } from "@/lib/auth";
import {
  filterByRecruitmentCategory,
  isRecruitmentStageCategory,
  recruitmentCategoryLabel,
  type RecruitmentStageCategory,
} from "@/lib/recruitmentStageCategory";

export default function CandidatesByStagePage() {
  const router = useRouter();
  const params = useParams<{ stage: string }>();
  const slug = params.stage;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    setMounted(true);
  }, [router]);

  if (!isRecruitmentStageCategory(slug)) {
    notFound();
  }

  const category = slug as RecruitmentStageCategory;
  const filtered = filterByRecruitmentCategory(demoCandidates, category);
  const title = recruitmentCategoryLabel(category);

  if (!mounted) {
    return <p className="text-sm text-slate-500">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/candidates"
          className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline"
        >
          ← All candidates
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">Candidates in the {title.toLowerCase()} stage (demo preview).</p>
      </div>

      <div className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
        Demo Mode: sample profiles below. Live candidates appear after applications on your jobs.
      </div>

      <CandidatesCategoryNav />

      <CandidatesGrid candidates={filtered} />
    </div>
  );
}
