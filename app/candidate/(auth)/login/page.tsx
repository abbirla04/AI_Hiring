"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loginCandidate, registerCandidate } from "@/lib/candidateApi";
import { setCandidateSession } from "@/lib/candidateAuth";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

const DEMO_CANDIDATE_EMAIL = "candidate@example.com";
const DEMO_CANDIDATE_PASSWORD = "Password123!";
const DEMO_CANDIDATE_NAME = "Demo Candidate";

export default function CandidateLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_CANDIDATE_EMAIL);
  const [password, setPassword] = useState(DEMO_CANDIDATE_PASSWORD);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Ensure demo login exists for quick client demos.
    void registerCandidate({
      name: DEMO_CANDIDATE_NAME,
      email: DEMO_CANDIDATE_EMAIL,
      password: DEMO_CANDIDATE_PASSWORD,
      skills: [],
      experience: 0,
    }).catch(() => {
      // Ignore if account already exists or backend blocks duplicate.
    });
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token, candidate } = await loginCandidate(email, password);
      setCandidateSession(token, candidate._id, candidate.name, candidate.email);
      router.replace("/candidate/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card padding="p-6" className="border-slate-200/90">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">TalentOS</p>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">Candidate sign in</h1>
        <p className="mt-1 text-sm text-slate-500">Access your dashboard and applications.</p>
      </div>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-slate-500/30 focus:ring-2"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-slate-500/30 focus:ring-2"
          />
        </div>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <Button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-slate-700 py-2.5 font-medium hover:bg-slate-800 disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        No account?{" "}
        <Link href="/candidate/register" className="font-medium text-slate-800 hover:underline">
          Register
        </Link>
      </p>
      <p className="mt-3 text-center text-xs text-slate-400">
        Recruiter?{" "}
        <Link href="/login" className="text-slate-600 hover:underline">
          Recruiter login
        </Link>
      </p>
      <p className="mt-3 text-center text-xs text-slate-400">
        Demo login prefilled: {DEMO_CANDIDATE_EMAIL} / {DEMO_CANDIDATE_PASSWORD}
      </p>
    </Card>
  );
}

