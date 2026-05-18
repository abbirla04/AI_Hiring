import Link from "next/link";
import CandidateStatusDot from "@/components/CandidateStatusDot";
import type { DemoCandidate } from "@/lib/demoData";

export default function CandidatesGrid({ candidates }: { candidates: readonly DemoCandidate[] }) {
  if (candidates.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/80 px-4 py-8 text-center text-sm text-slate-600">
        No candidates in this stage yet.
      </p>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Task Name
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Resources
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                AI Score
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
            {candidates.map((c) => (
              <tr key={c.id} className="transition-colors hover:bg-slate-50/70">
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{c.name}</td>
                <td className="px-4 py-3 text-sm text-slate-600">{c.role}</td>
                <td className="px-4 py-3 text-sm font-semibold tabular-nums text-slate-800">{c.score}%</td>
                <td className="px-4 py-3">
                  <div className="inline-flex items-center gap-2 rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                    <CandidateStatusDot kind={c.indicator} />
                    <span>{c.stage}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/candidates/${c.id}`}
                    className="inline-flex items-center rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800"
                  >
                    Open
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
