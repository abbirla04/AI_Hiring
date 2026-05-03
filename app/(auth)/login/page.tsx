"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LoginFormPanel } from "@/components/login/LoginFormPanel";
import { LoginStoryPanel } from "@/components/login/LoginStoryPanel";
import { login, setToken } from "@/lib/auth";

/** Matches seeded user after `alembic upgrade head` (see api README). */
const DEMO_EMAIL = "recruiter@example.com";
const DEMO_PASSWORD = "Password123!";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const token = await login({ email, password });
      setToken(token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FFF7F3] lg:flex-row">
      <LoginStoryPanel />
      <LoginFormPanel
        email={email}
        password={password}
        loading={loading}
        error={error}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={onSubmit}
      />
    </div>
  );
}
