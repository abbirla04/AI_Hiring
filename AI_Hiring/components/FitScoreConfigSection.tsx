"use client";

import { useEffect, useState } from "react";
import { patchJobScoreConfig, type JobScoreConfig } from "@/lib/api";

type FitScoreConfigSectionProps = {
  jobId: string;
  config: JobScoreConfig;
  onSaved: (next: JobScoreConfig) => void;
};

export default function FitScoreConfigSection({ jobId, config, onSaved }: FitScoreConfigSectionProps) {
  const [resumeWeight, setResumeWeight] = useState(config.resume_weight);
  const [interviewWeight, setInterviewWeight] = useState(config.interview_weight);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    setResumeWeight(config.resume_weight);
    setInterviewWeight(config.interview_weight);
  }, [config.id, config.resume_weight, config.interview_weight, config.updated_at]);

  async function onSave() {
    setSaving(true);
    setFeedback(null);
    try {
      const next = await patchJobScoreConfig(jobId, {
        resume_weight: resumeWeight,
        interview_weight: interviewWeight,
      });
      onSaved(next);
      setResumeWeight(next.resume_weight);
      setInterviewWeight(next.interview_weight);
      setFeedback({ type: "success", message: "Fit Score configuration saved." });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Could not save configuration",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-medium text-slate-900">Fit Score Configuration</h2>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`resume-weight-${jobId}`} className="mb-1 block text-sm font-medium text-slate-700">
              Resume Score Weight (%)
            </label>
            <input
              id={`resume-weight-${jobId}`}
              type="number"
              min={0}
              max={100}
              value={resumeWeight}
              onChange={(e) => setResumeWeight(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 outline-none transition duration-150 focus:border-slate-400 focus:bg-white focus:ring-1 focus:ring-slate-200"
            />
          </div>
          <div>
            <label htmlFor={`interview-weight-${jobId}`} className="mb-1 block text-sm font-medium text-slate-700">
              Interview Score Weight (%)
            </label>
            <input
              id={`interview-weight-${jobId}`}
              type="number"
              min={0}
              max={100}
              value={interviewWeight}
              onChange={(e) => setInterviewWeight(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 outline-none transition duration-150 focus:border-slate-400 focus:bg-white focus:ring-1 focus:ring-slate-200"
            />
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-600">
          Final Fit Score = (Resume Score × weight) + (Interview Score × weight). Enter weights as percentages; they
          must total 100%.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void onSave()}
            disabled={saving}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-slate-800 active:scale-95 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          {feedback ? (
            <p
              className={`text-sm ${feedback.type === "success" ? "text-emerald-700" : "text-red-600"}`}
              role="status"
            >
              {feedback.message}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
