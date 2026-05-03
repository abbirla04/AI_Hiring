"use client";

import { useCallback, useEffect, useState } from "react";
import ApplicationList from "@/components/candidate/ApplicationList";
import type { Application } from "@/lib/candidateTypes";
import { getCandidateId, getCandidateToken } from "@/lib/candidateAuth";
import { fetchPlatformApplications } from "@/lib/platformApi";
import { DEMO_PLATFORM_APPLICATIONS, toCandidateApplications } from "@/lib/demoCandidateData";

export default function CandidateApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const token = getCandidateToken();
    const id = getCandidateId();
    if (!token || !id) {
      setError("Demo mode: showing sample applications.");
      setApplications(toCandidateApplications(DEMO_PLATFORM_APPLICATIONS));
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { applications: platformApps } = await fetchPlatformApplications(id);
      const mapped: Application[] =
        platformApps.length > 0
          ? toCandidateApplications(platformApps)
          : toCandidateApplications(DEMO_PLATFORM_APPLICATIONS);
      setApplications(mapped);
    } catch (e) {
      setError(
        e instanceof Error
          ? `${e.message}. Showing demo applications.`
          : "Failed to load applications. Showing demo applications."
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
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">My Applications</h1>
        <p className="mt-1 text-sm text-slate-600">Track every role you&apos;ve applied to.</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      ) : null}

      {loading ? <p className="text-sm text-slate-500">Loading applications…</p> : <ApplicationList applications={applications} />}
    </div>
  );
}
