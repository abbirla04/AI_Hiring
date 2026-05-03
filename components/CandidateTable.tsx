"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import EmptyState from "@/components/EmptyState";
import Skeleton from "@/components/Skeleton";
import StageBadge from "@/components/StageBadge";
import CandidateStatusDot from "@/components/CandidateStatusDot";
import { indicatorFromPipelineStage } from "@/lib/candidateIndicator";
import { patchApplicationStage, type RankedCandidate } from "@/lib/api";

const STAGES = [
  "Applied",
  "Screening",
  "Interview",
  "Shortlisted",
  "Rejected",
  "Offer",
] as const;

type Stage = (typeof STAGES)[number];

type Row = RankedCandidate & { stage: Stage; candidate_email: string };

type CandidateTableProps = {
  candidates: RankedCandidate[];
  isLoading?: boolean;
};

const SKELETON_ROW_KEYS = ["s1", "s2", "s3", "s4", "s5"] as const;

function normalizeStage(raw: string | undefined): Stage {
  if (raw && (STAGES as readonly string[]).includes(raw)) {
    return raw as Stage;
  }
  return "Applied";
}

function toRows(candidates: RankedCandidate[]): Row[] {
  return candidates.map((c) => ({
    ...c,
    candidate_email: c.candidate_email ?? "",
    stage: normalizeStage(c.stage),
  }));
}

/** Fit score is on a 0–10 scale. */
function scoreTone(fitScore: number): string {
  if (fitScore >= 8.5) return "bg-blue-100 text-[#1D4ED8]";
  if (fitScore >= 7) return "bg-sky-100 text-sky-700";
  if (fitScore >= 5) return "bg-amber-100 text-amber-700";
  return "bg-slate-100 text-slate-600";
}

export default function CandidateTable({ candidates, isLoading = false }: CandidateTableProps) {
  const [rows, setRows] = useState<Row[]>(() => toRows(candidates));
  const [savingId, setSavingId] = useState<string | null>(null);
  const [tableError, setTableError] = useState<string | null>(null);
  const [expandedFitId, setExpandedFitId] = useState<string | null>(null);

  useEffect(() => {
    setRows(toRows(candidates));
  }, [candidates]);

  async function onStageChange(applicationId: string, nextStage: Stage) {
    const previousRows = rows;
    setTableError(null);
    setRows((current) =>
      current.map((r) => (r.application_id === applicationId ? { ...r, stage: nextStage } : r)),
    );
    setSavingId(applicationId);
    try {
      await patchApplicationStage(applicationId, nextStage);
    } catch (err) {
      setRows(previousRows);
      setTableError(err instanceof Error ? err.message : "Could not update stage");
    } finally {
      setSavingId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50/90">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Email
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Fit Score
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Stage
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {SKELETON_ROW_KEYS.map((key) => (
              <tr key={key}>
                <td className="px-4 py-3">
                  <Skeleton className="h-4 w-36" />
                </td>
                <td className="px-4 py-3">
                  <Skeleton className="h-4 w-44" />
                </td>
                <td className="px-4 py-3">
                  <Skeleton className="h-7 w-14 rounded-full" />
                </td>
                <td className="px-4 py-3">
                  <Skeleton className="h-9 w-full max-w-[11rem] rounded-lg" />
                </td>
                <td className="px-4 py-3 text-right">
                  <Skeleton className="ml-auto h-4 w-10" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (candidates.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <EmptyState
          title="No candidates yet"
          description="Share your job posting to start collecting applications."
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tableError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{tableError}</div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50/90">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Email
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Fit Score
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Stage
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((candidate) => (
              <Fragment key={candidate.application_id}>
                <tr className="transition-colors duration-150 hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">
                    <div className="inline-flex items-center gap-2">
                      <span>{candidate.candidate_name || "Unnamed candidate"}</span>
                      <CandidateStatusDot kind={indicatorFromPipelineStage(candidate.stage)} />
                    </div>
                  </td>
                  <td className="max-w-[14rem] truncate px-4 py-3 text-sm">
                    {candidate.candidate_email ? (
                      <a
                        href={`mailto:${candidate.candidate_email}`}
                        className="text-slate-700 underline-offset-2 hover:text-slate-900 hover:underline"
                      >
                        {candidate.candidate_email}
                      </a>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedFitId((id) =>
                          id === candidate.application_id ? null : candidate.application_id,
                        )
                      }
                      className="cursor-pointer rounded-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
                      aria-expanded={expandedFitId === candidate.application_id}
                      aria-label="Show or hide fit score breakdown"
                    >
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 font-semibold ${scoreTone(candidate.fit_score)}`}
                      >
                        {candidate.fit_score.toFixed(2)}
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                      <StageBadge stage={candidate.stage} />
                      <select
                        value={candidate.stage}
                        disabled={savingId === candidate.application_id}
                        onChange={(e) => {
                          const value = e.target.value as Stage;
                          void onStageChange(candidate.application_id, value);
                        }}
                        className="w-full min-w-[9.5rem] max-w-[11rem] cursor-pointer rounded-lg border border-slate-200 bg-white py-1.5 pl-2.5 pr-8 text-sm font-medium text-slate-900 shadow-sm outline-none transition duration-150 hover:border-slate-300 focus:border-slate-400 focus:ring-1 focus:ring-slate-200 disabled:cursor-wait disabled:opacity-60"
                      >
                        {STAGES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-sm">
                    <Link
                      href={`/applications/${candidate.application_id}`}
                      className="font-medium text-slate-700 underline-offset-2 transition-colors duration-150 hover:text-slate-900 hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
                {expandedFitId === candidate.application_id ? (
                  <tr className="bg-slate-50/80">
                    <td colSpan={5} className="px-4 pb-4 pt-0">
                      <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Fit score breakdown (0–10 scale)
                        </p>
                        <dl className="mt-2 space-y-1.5 text-slate-600">
                          <div className="flex justify-between gap-4">
                            <dt>Resume score</dt>
                            <dd className="font-medium tabular-nums">
                              {(candidate.resume_score ?? 0).toFixed(2)}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4">
                            <dt>Interview score</dt>
                            <dd className="font-medium tabular-nums">
                              {(candidate.interview_score ?? 0).toFixed(2)}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4 border-t border-slate-200 pt-1.5">
                            <dt>Fit score</dt>
                            <dd className="font-semibold tabular-nums text-slate-900">
                              {candidate.fit_score.toFixed(2)}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
