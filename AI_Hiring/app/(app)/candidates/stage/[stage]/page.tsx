"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { notFound, useParams, useRouter } from "next/navigation";
import CandidatesCategoryNav from "@/components/candidates/CandidatesCategoryNav";
import CandidatesGrid from "@/components/candidates/CandidatesGrid";
import { getToken } from "@/lib/auth";
import {
  isRecruitmentStageCategory,
  recruitmentCategoryLabel,
  type RecruitmentStageCategory,
} from "@/lib/recruitmentStageCategory";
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
    id: c.applicationId,
    name: c.name,
    score: typeof c.score === "number" ? Math.round(c.score) : 0,
    stage: c.stage.charAt(0).toUpperCase() + c.stage.slice(1),
    role: c.job?.title ?? "—",
    indicator: indicatorForStage(c.stage),
  };
}

/**
 * The Express backend uses lowercased status values: applied | screening |
 * interview | offer | rejected | hired. Our 3 UI buckets map to:
 *   - applied   → status=applied
 *   - shortlisted → status=screening (or anything that "shortlists")
 *   - interview → status=interview
 */
function categoryToBackendStage(cat: RecruitmentStageCategory): string {
  if (cat === "applied") return "applied";
  if (cat === "shortlisted") return "screening";
  return "interview";
}

export default function CandidatesByStagePage() {
  const router = useRouter();
  const params = useParams<{ stage: string }>();
  const slug = params.stage;
  const [candidates, setCandidates] = useState<GridCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }
    if (!isRecruitmentStageCategory(slug)) return;

    let cancelled = false;
    (async () => {
      try {
        const { candidates: live } = await fetchRecruiterCandidates(
          categoryToBackendStage(slug as RecruitmentStageCategory),
        );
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
  }, [slug, router]);

  if (!isRecruitmentStageCategory(slug)) {
    notFound();
  }

  const category = slug as RecruitmentStageCategory;
  const title = recruitmentCategoryLabel(category);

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
        <p className="mt-1 text-sm text-slate-600">
          Live candidates currently in the {title.toLowerCase()} stage.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <CandidatesCategoryNav />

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
