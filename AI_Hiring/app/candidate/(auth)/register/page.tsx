"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { registerCandidate } from "@/lib/candidateApi";
import { setCandidateSession } from "@/lib/candidateAuth";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

export default function CandidateRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token, candidate } = await registerCandidate({
        name,
        email,
        password,
        skills: [],
        experience: 0,
      });
      setCandidateSession(token, candidate._id, candidate.name, candidate.email);
      router.replace("/candidate/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card padding="p-6" className="border-slate-200/90">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">TalentOS</p>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">Create candidate account</h1>
        <p className="mt-1 text-sm text-slate-500">Join to browse jobs and track applications.</p>
      </div>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Full name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-slate-500/30 focus:ring-2"
          />
        </div>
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
          <label className="mb-1 block text-sm font-medium text-slate-700">Password (min 6)</label>
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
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
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link href="/candidate/login" className="font-medium text-slate-800 hover:underline">
          Sign in
        </Link>
      </p>
    </Card>
  );
}

