"use client";

import { useRouter } from "next/navigation";
import RoleOptionCard from "@/components/auth/RoleOptionCard";
import { setSelectedRole, type AppRole } from "@/lib/roleSelection";

export default function SelectRolePage() {
  const router = useRouter();

  const handleSelectRole = (role: AppRole) => {
    setSelectedRole(role);
    router.push("/auth/login");
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        <section className="flex items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-xl">
            <div className="text-center lg:text-left">
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                Choose your role
              </h1>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                Continue as candidate or recruiter to enter the right dashboard.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <RoleOptionCard
                role="candidate"
                title="Continue as Candidate"
                description="Browse jobs, track your applications, and take AI interviews."
                onClick={handleSelectRole}
              />
              <RoleOptionCard
                role="recruiter"
                title="Continue as Recruiter"
                description="Post jobs, review applicants, and manage your hiring pipeline."
                onClick={handleSelectRole}
              />
            </div>
          </div>
        </section>

        <section className="relative hidden overflow-hidden border-l border-slate-200/70 bg-gradient-to-br from-[#f6f1f2] via-[#f7f3f4] to-[#f2f4f8] p-10 lg:block">
          <div className="absolute left-16 top-20 h-2.5 w-2.5 rounded-full bg-blue-100" />
          <div className="absolute right-24 top-44 h-2.5 w-2.5 rounded-full bg-blue-100" />
          <div className="absolute bottom-24 left-28 h-2.5 w-2.5 rounded-full bg-blue-100" />

          <div className="relative mx-auto max-w-2xl">
            <p className="text-5xl font-semibold tracking-tight text-slate-800">AI recruitment pipeline</p>
            <p className="mt-5 max-w-xl text-3xl leading-relaxed text-slate-600">
              Instantly analyze resumes, find the best candidates with AI Recruiter, and streamline the hiring process.
            </p>

            <p className="mt-12 text-sm font-semibold tracking-[0.18em] text-slate-400">CANDIDATE JOURNEY</p>

            <div className="mt-5 grid grid-cols-5 gap-3">
              {["Job Description", "Smart Matching", "AI Analysis", "AI Interview", "Get Hired"].map((step, i) => (
                <div
                  key={step}
                  className={`rounded-3xl border px-3 py-8 text-center text-base font-medium ${
                    i === 0
                      ? "border-blue-200 bg-blue-50 text-blue-900 shadow-sm"
                      : "border-slate-200/80 bg-white/55 text-slate-500"
                  }`}
                >
                  {step}
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
