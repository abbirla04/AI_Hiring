import Link from "next/link";
import Card from "@/components/ui/Card";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-slate-50/40 to-slate-50 p-6">
      <Card padding="p-6" className="w-full max-w-xl border-slate-200/90 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">TalentOS</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Choose your workspace</h1>
        <p className="mt-2 text-sm text-slate-600">
          Continue to the experience that matches your role.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            href="/candidate"
            className="inline-flex items-center justify-center rounded-lg bg-slate-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Continue as Candidate
          </Link>
          <Link
            href="/recruiter"
            className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-gray-50"
          >
            Continue as Recruiter
          </Link>
        </div>
      </Card>
    </main>
  );
}
