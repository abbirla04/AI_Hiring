"use client";

import { useCallback, useEffect, useState } from "react";
import InterviewList from "@/components/candidate/InterviewList";
import { fetchCandidateApplications } from "@/lib/candidateApi";
import type { Application } from "@/lib/candidateTypes";
import { getCandidateId, getCandidateToken } from "@/lib/candidateAuth";
import { DEMO_PLATFORM_APPLICATIONS, toCandidateApplications } from "@/lib/demoCandidateData";

export default function CandidateInterviewsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const token = getCandidateToken();
    const id = getCandidateId();
    if (!token || !id) {
      setError("Demo mode: showing sample interviews.");
      setApplications(toCandidateApplications(DEMO_PLATFORM_APPLICATIONS));
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const apps = await fetchCandidateApplications(token, id);
      setApplications(apps.length > 0 ? apps : toCandidateApplications(DEMO_PLATFORM_APPLICATIONS));
    } catch (e) {
      setError(
        e instanceof Error
          ? `${e.message}. Showing demo interviews.`
          : "Failed to load interviews. Showing demo interviews."
      );
      setApplications(toCandidateApplications(DEMO_PLATFORM_APPLICATIONS));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">AI Interviews</h1>
        <p className="mt-1 text-sm text-slate-600">Prepare and join your AI-powered interview sessions.</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      ) : null}

      {loading ? <p className="text-sm text-slate-500">Loading…</p> : <InterviewList applications={applications} />}
    </div>
  );
}
