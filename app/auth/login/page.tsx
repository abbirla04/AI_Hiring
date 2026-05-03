"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSelectedRole, roleLabel, type AppRole } from "@/lib/roleSelection";
import { login as loginRecruiter, setToken } from "@/lib/auth";
import { loginCandidate } from "@/lib/candidateApi";
import { setCandidateSession } from "@/lib/candidateAuth";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

type LoginError = {
  message: string;
};

async function tryCandidateLogin(email: string, password: string) {
  const result = await loginCandidate({ email, password });
  return result;
}

async function tryRecruiterLogin(email: string, password: string) {
  const result = await loginRecruiter(email, password);
  return result;
}

export default function AuthLoginPage() {
  const router = useRouter();
  const [selectedRole, setRole] = useState<AppRole | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<LoginError | null>(null);

  useEffect(() => {
    const role = getSelectedRole();
    if (!role) {
      router.replace("/auth/select-role");
      return;
    }
    setRole(role);
  }, [router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedRole) return;

    setIsLoading(true);
    setError(null);

    try {
      if (selectedRole === "candidate") {
        try {
          const candidateData = await tryCandidateLogin(email.trim(), password);
          setCandidateSession(
            candidateData.token,
            candidateData.candidate._id,
            candidateData.candidate.name,
            candidateData.candidate.email
          );
          router.push("/candidate/dashboard");
          return;
        } catch {
          try {
            await tryRecruiterLogin(email.trim(), password);
            setError({ message: "You are registered as a recruiter, not candidate" });
            return;
          } catch {
            setError({ message: "Invalid email or password" });
            return;
          }
        }
      }

      try {
        const recruiterData = await tryRecruiterLogin(email.trim(), password);
        setToken(recruiterData.token);
        router.push("/recruiter/dashboard");
      } catch {
        try {
          await tryCandidateLogin(email.trim(), password);
          setError({ message: "You are registered as a candidate, not recruiter" });
        } catch {
          setError({ message: "Invalid email or password" });
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!selectedRole) {
    return <main className="min-h-screen bg-slate-50" />;
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <Card padding="p-6" className="mx-auto w-full max-w-md border-slate-200 sm:p-7">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Sign in</h1>
        <p className="mt-2 text-sm text-slate-600">
          Selected role: <span className="font-medium text-slate-700">{roleLabel(selectedRole)}</span>
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-300/40"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-300/40"
              placeholder="Enter password"
            />
          </div>

          {error ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error.message}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-slate-700 px-4 py-2.5 font-medium hover:bg-slate-800 disabled:opacity-70"
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </Card>
    </main>
  );
}
