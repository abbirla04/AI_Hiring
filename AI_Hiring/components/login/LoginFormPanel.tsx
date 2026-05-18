"use client";

import { FormEvent } from "react";
import { motion } from "framer-motion";
import { PLATFORM_TAGLINE } from "@/lib/brand";

type LoginFormPanelProps = {
  email: string;
  password: string;
  loading: boolean;
  error: string | null;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
};

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function LoginFormPanel({
  email,
  password,
  loading,
  error,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: LoginFormPanelProps) {
  const inputClass =
    "w-full rounded-xl border border-[#2E2E2E]/10 bg-[#FFFDFB] px-3.5 py-2.5 text-sm text-[#2E2E2E] shadow-[inset_0_1px_2px_rgba(255,255,255,0.8)] outline-none transition-[box-shadow,transform,border-color] duration-200 placeholder:text-[#2E2E2E]/35 focus:border-[#B8A8E8]/60 focus:ring-2 focus:ring-[#EFE6FF] focus:ring-offset-2 focus:ring-offset-[#FFF7F3]";

  return (
    <div className="flex min-h-screen w-full flex-1 flex-col items-center justify-center bg-[#FFF7F3] px-6 py-12 lg:w-1/2 lg:py-16">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mb-8 text-center lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2E2E2E]/45">TalentOS</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#2E2E2E]">Welcome back</h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#2E2E2E]/65">{PLATFORM_TAGLINE}</p>
        </div>

        <motion.div
          className="rounded-2xl border border-[rgba(46,46,46,0.06)] bg-white p-8 shadow-[0_1px_2px_rgba(46,46,46,0.04),0_24px_56px_-28px_rgba(250,218,221,0.35),0_0_0_1px_rgba(255,255,255,0.9)_inset]"
          whileHover={{ scale: 1.012 }}
          transition={{ type: "spring", stiffness: 400, damping: 28 }}
        >
          <form onSubmit={onSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-[#2E2E2E]/55">
                Email
              </label>
              <input
                id="login-email"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                type="email"
                autoComplete="email"
                className={inputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-medium text-[#2E2E2E]/55">
                Password
              </label>
              <input
                id="login-password"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                type="password"
                autoComplete="current-password"
                className={inputClass}
                required
              />
            </div>

            {error ? <p className="text-sm text-red-600/90">{error}</p> : null}

            <motion.button
              type="submit"
              disabled={loading}
              className="group relative mt-1 w-full overflow-hidden rounded-xl bg-gradient-to-r from-[#7AABFA] via-[#9BB8FF] to-[#B8A8E8] py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgba(142,183,255,0.55)] transition-shadow duration-300 hover:shadow-[0_12px_32px_-6px_rgba(184,168,232,0.45)] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:shadow-[0_8px_24px_-8px_rgba(142,183,255,0.55)]"
              whileHover={{ scale: loading ? 1 : 1.02 }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
            >
              <span
                className="pointer-events-none absolute inset-0 bg-[length:220%_100%] bg-[position:0%_50%] opacity-0 transition-[opacity,background-position] duration-500 ease-out group-hover:bg-[position:100%_50%] group-hover:opacity-100"
                style={{
                  backgroundImage:
                    "linear-gradient(105deg, transparent 0%, rgba(255,255,255,0.35) 45%, rgba(255,255,255,0.12) 55%, transparent 100%)",
                }}
                aria-hidden
              />
              <span className="relative">{loading ? "Signing in…" : "Login"}</span>
            </motion.button>
          </form>

          <div className="relative my-7">
            <div className="absolute inset-0 flex items-center" aria-hidden>
              <div className="w-full border-t border-[#2E2E2E]/10" />
            </div>
            <div className="relative flex justify-center text-xs font-medium uppercase tracking-wider text-[#2E2E2E]/40">
              <span className="bg-white px-3">or</span>
            </div>
          </div>

          <motion.button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#2E2E2E]/10 bg-white py-2.5 text-sm font-medium text-[#2E2E2E] shadow-sm transition-colors hover:border-[#2E2E2E]/18 hover:bg-[#FFFDFB]"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.99 }}
          >
            <GoogleIcon className="h-4 w-4 shrink-0" />
            Continue with Google
          </motion.button>
        </motion.div>

        <p className="mt-8 text-center text-xs text-[#2E2E2E]/45 lg:text-left">
          By continuing you agree to our Terms and Privacy Policy.
        </p>
      </motion.div>
    </div>
  );
}
