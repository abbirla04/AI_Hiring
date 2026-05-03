"use client";

import type { Application, Job } from "@/lib/candidateTypes";
import Card from "@/components/ui/Card";

function jobFromApplication(app: Application): Job | null {
  if (typeof app.jobId === "object" && app.jobId && "title" in app.jobId) {
    return app.jobId as Job;
  }
  return null;
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

type ApplicationListProps = {
  applications: Application[];
};

export default function ApplicationList({ applications }: ApplicationListProps) {
  if (applications.length === 0) {
    return (
      <Card padding="p-4" className="rounded-xl border-dashed bg-white/80 py-12 text-center">
        <p className="text-sm text-slate-600">You haven&apos;t applied to any jobs yet.</p>
        <p className="mt-2 text-sm text-slate-500">
          Browse open roles and submit your first application.
        </p>
      </Card>
    );
  }

  return (
    <Card padding="p-0" className="overflow-hidden rounded-xl border-slate-200/90">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Task Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Company
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Applied Date
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applications.map((app) => {
              const job = jobFromApplication(app);
              const title = job?.title ?? "Job";
              const company = job?.company ?? "—";
              return (
                <tr key={app._id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">{title}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{company}</td>
                  <td className="px-4 py-3 text-sm tabular-nums text-slate-500">{formatDate(app.appliedAt)}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium capitalize text-slate-700">
                      {app.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
