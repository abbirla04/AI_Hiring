"use client";

import { useCallback, useEffect, useState } from "react";
import CreateInterviewTemplateModal from "@/components/CreateInterviewTemplateModal";
import {
  attachJobInterviewSet,
  detachJobInterviewSet,
  listInterviewSets,
  listJobInterviewSets,
  type InterviewSetSummary,
  type JobInterviewSetLink,
} from "@/lib/api";

type InterviewTemplatesSectionProps = {
  jobId: string;
};

export default function InterviewTemplatesSection({ jobId }: InterviewTemplatesSectionProps) {
  const [attached, setAttached] = useState<JobInterviewSetLink[]>([]);
  const [catalog, setCatalog] = useState<InterviewSetSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const load = useCallback(async () => {
    const [jobLinks, allSets] = await Promise.all([
      listJobInterviewSets(jobId),
      listInterviewSets(),
    ]);
    setAttached(jobLinks);
    setCatalog(allSets);
  }, [jobId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setFeedback(null);
      try {
        await load();
      } catch (err) {
        if (!cancelled) {
          setFeedback(err instanceof Error ? err.message : "Failed to load interview templates");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const attachable = catalog.filter(
    (s) => !attached.some((a) => a.interview_set.id === s.id),
  );

  async function onAttach() {
    if (!selectedId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await attachJobInterviewSet(jobId, selectedId);
      await load();
      setPickerOpen(false);
      setSelectedId("");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not attach template");
    } finally {
      setBusy(false);
    }
  }

  async function onDetach(interviewSetId: string) {
    setBusy(true);
    setFeedback(null);
    try {
      await detachJobInterviewSet(jobId, interviewSetId);
      await load();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not remove template");
    } finally {
      setBusy(false);
    }
  }

  async function onTemplateCreated() {
    await load();
    setFeedback("Interview template created successfully.");
  }

  return (
    <section className="space-y-4">
      <CreateInterviewTemplateModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreated={onTemplateCreated}
      />

      <h2 className="text-lg font-medium text-slate-900">Interview Templates</h2>
      <p className="text-sm text-slate-600">
        Attach reusable question sets to this job. When you generate interview questions for a candidate, template
        questions are used first when any are attached.
      </p>

      {feedback ? (
        <div
          className={`rounded-xl border px-3 py-2 text-sm ${
            feedback.includes("successfully")
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-slate-200 bg-slate-50 text-slate-700"
          }`}
          role="status"
        >
          {feedback}
        </div>
      ) : null}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
        {loading ? (
          <p className="text-sm text-slate-500">Loading templates…</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-700">Attached to this job</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCreateModalOpen(true);
                    setFeedback(null);
                  }}
                  disabled={busy}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition duration-150 hover:bg-slate-50 active:scale-95 disabled:opacity-50"
                >
                  Create Template
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPickerOpen((v) => !v);
                    setSelectedId("");
                    setFeedback(null);
                  }}
                  disabled={busy || attachable.length === 0}
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition duration-150 hover:bg-slate-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Attach Interview Template
                </button>
              </div>
            </div>

            {pickerOpen ? (
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/80 p-4">
                <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-slate-500">
                  Choose template
                </label>
                <div className="flex flex-wrap items-end gap-3">
                  <select
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value)}
                    className="min-w-[12rem] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition duration-150 focus:border-slate-400 focus:ring-1 focus:ring-slate-200"
                  >
                    <option value="">Select…</option>
                    {attachable.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={busy || !selectedId}
                    onClick={() => void onAttach()}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition duration-150 hover:bg-slate-50 active:scale-95 disabled:opacity-50"
                  >
                    {busy ? "Working…" : "Confirm attach"}
                  </button>
                </div>
              </div>
            ) : null}

            <ul className="mt-4 space-y-2">
              {attached.length === 0 ? (
                <li className="text-sm text-slate-500">No interview templates attached yet.</li>
              ) : (
                attached.map((link) => (
                  <li
                    key={link.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 transition duration-150 hover:border-slate-300"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">{link.interview_set.name}</p>
                      {link.interview_set.description ? (
                        <p className="mt-0.5 text-xs text-slate-500">{link.interview_set.description}</p>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onDetach(link.interview_set.id)}
                      className="text-sm font-medium text-red-600 hover:underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </li>
                ))
              )}
            </ul>

            {!loading && catalog.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                You have no interview templates yet. Use <strong>Create Template</strong> to add one, then attach it
                to this job.
              </p>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
