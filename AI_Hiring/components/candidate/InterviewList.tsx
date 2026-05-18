"use client";

import { useRouter } from "next/navigation";
import type { Application, Job } from "@/lib/candidateTypes";
import Button from "@/components/ui/Button";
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
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

type InterviewListProps = {
  applications: Application[];
};

/** Pipeline stages that show under AI Interviews. */
function isInterviewStage(status: string) {
  return /interview|scheduled/i.test(status);
}

export default function InterviewList({ applications }: InterviewListProps) {
  const router = useRouter();
  const rows = applications.filter((a) => isInterviewStage(a.status));

  if (rows.length === 0) {
    return (
      <Card padding="p-4" className="rounded-xl border-dashed bg-white/80 py-12 text-center">
        <p className="text-sm font-medium text-slate-700">No upcoming interviews</p>
        <p className="mt-2 text-sm text-slate-500">
          When a recruiter invites you, your AI interview slots will show up here.
        </p>
        <Button
          type="button"
          className="mt-5 inline-flex items-center justify-center bg-slate-700 px-4 py-2.5 font-medium shadow-sm hover:bg-slate-800"
          onClick={() =>
            router.push(
              "/candidate/interviews/session?applicationId=mock-interview&jobTitle=Software%20Engineer&company=TalentOS",
            )
          }
        >
          Start Mock Interview
        </Button>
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
                Interview Window
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((app) => {
              const job = jobFromApplication(app);
              const title = job?.title ?? "Role";
              const company = job?.company ?? "—";
              const href = `/candidate/interviews/session?applicationId=${encodeURIComponent(app._id)}&jobTitle=${encodeURIComponent(title)}&company=${encodeURIComponent(company)}`;

              return (
                <tr key={app._id} className="transition-colors hover:bg-slate-50/70">
                  <td className="px-4 py-3 text-sm font-medium text-slate-900">{title}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">{company}</td>
                  <td className="px-4 py-3 text-sm tabular-nums text-slate-600">{formatDate(app.appliedAt)}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700">
                      Interview
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      type="button"
                      className="inline-flex items-center justify-center bg-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-800"
                      onClick={() => router.push(href)}
                    >
                      Start
                    </Button>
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
