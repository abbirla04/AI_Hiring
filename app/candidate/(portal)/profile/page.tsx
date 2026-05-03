"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchCandidateProfile } from "@/lib/candidateApi";
import type { CandidateProfile } from "@/lib/candidateTypes";
import { getCandidateId, getCandidateToken } from "@/lib/candidateAuth";
import { DEMO_CANDIDATE_PROFILE } from "@/lib/demoCandidateData";

function completionPercent(p: CandidateProfile | null): number {
  if (!p) return 0;
  let score = 0;
  const weights: [boolean, number][] = [
    [Boolean(p.name?.trim()), 20],
    [Boolean(p.email?.trim()), 20],
    [Boolean(p.skills?.length), 25],
    [typeof p.experience === "number" && p.experience >= 0, 15],
    [Boolean(p.resumeUrl?.trim()), 20],
  ];
  for (const [cond, w] of weights) {
    if (cond) score += w;
  }
  return Math.min(100, score);
}

export default function CandidateProfilePage() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const token = getCandidateToken();
    const id = getCandidateId();
    if (!token || !id) {
      setError("Demo mode: showing sample profile.");
      setProfile(DEMO_CANDIDATE_PROFILE);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const p = await fetchCandidateProfile(token, id);
      setProfile(p ?? DEMO_CANDIDATE_PROFILE);
    } catch (e) {
      setError(e instanceof Error ? `${e.message}. Showing demo profile.` : "Failed to load profile. Showing demo profile.");
      setProfile(DEMO_CANDIDATE_PROFILE);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const pct = useMemo(() => completionPercent(profile), [profile]);

  if (loading && !profile) {
    return <p className="text-sm text-slate-500">Loading profile…</p>;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-600">Your information and skills.</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      ) : null}

      <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Profile completion</p>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-slate-400 to-slate-700 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-2 text-sm text-slate-600">{pct}% complete</p>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200/90 bg-white p-6 shadow-sm">
        <Field label="Name" value={profile?.name ?? "—"} />
        <Field label="Email" value={profile?.email ?? "—"} />
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skills</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {profile?.skills?.length ? (
              profile.skills.map((s) => (
                <span
                  key={s}
                  className="rounded-lg bg-slate-50 px-2.5 py-1 text-sm font-medium text-slate-800"
                >
                  {s}
                </span>
              ))
            ) : (
              <span className="text-sm text-slate-500">No skills listed yet.</span>
            )}
          </div>
        </div>
        <Field label="Experience (years)" value={profile != null ? String(profile.experience) : "—"} />
        {profile?.resumeUrl ? <Field label="Resume" value={profile.resumeUrl} /> : null}
        {profile?.aiResumeScore != null ? (
          <Field label="AI resume score" value={String(profile.aiResumeScore)} />
        ) : null}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-900">{value}</p>
    </div>
  );
}
