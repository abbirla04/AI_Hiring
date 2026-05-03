"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  createApplicationInterview,
  generateInterviewQuestions,
  getApplication,
  getApplicationScore,
  listApplicationInterviews,
  type ApplicationDetail,
  type FitScoreBreakdown,
  type ScheduledInterview,
  type ScoreResponse,
} from "@/lib/api";
import EmptyState from "@/components/EmptyState";
import StageBadge from "@/components/StageBadge";
import { getToken } from "@/lib/auth";

function ScoreChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold tabular-nums text-slate-900">{value.toFixed(2)}</p>
    </div>
  );
}

function BreakdownBar({ label, value10 }: { label: string; value10: number }) {
  const pct = Math.min(100, Math.max(0, value10 * 10));
  return (
    <div>
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>{label}</span>
        <span className="font-medium tabular-nums text-slate-900">{value10.toFixed(2)}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-slate-700 transition-all duration-150" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function formatInterviewDateTime(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function ScheduleInterviewModal({
  open,
  applicationId,
  onClose,
  onSaved,
}: {
  open: boolean;
  applicationId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [scheduledLocal, setScheduledLocal] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [interviewerName, setInterviewerName] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFormError(null);
    setSaving(false);
    setScheduledLocal("");
    setDurationMinutes(45);
    setInterviewerName("");
    setMeetingLink("");
    setNotes("");
  }, [open]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!scheduledLocal) {
      setFormError("Please choose a date and time.");
      return;
    }
    const dt = new Date(scheduledLocal);
    if (Number.isNaN(dt.getTime())) {
      setFormError("Invalid date and time.");
      return;
    }
    if (!interviewerName.trim()) {
      setFormError("Interviewer name is required.");
      return;
    }
    if (!meetingLink.trim()) {
      setFormError("Meeting link is required.");
      return;
    }
    setSaving(true);
    try {
      await createApplicationInterview(applicationId, {
        scheduled_at: dt.toISOString(),
        duration_minutes: durationMinutes,
        interviewer_name: interviewerName.trim(),
        meeting_link: meetingLink.trim(),
        notes: notes.trim() ? notes.trim() : null,
      });
      onSaved();
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to schedule interview");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-medium text-slate-900">Schedule Interview</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-slate-600 transition-colors duration-150 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {formError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</div>
          ) : null}
          <div>
            <label className="block text-xs font-medium text-slate-600">Date &amp; time</label>
            <input
              type="datetime-local"
              value={scheduledLocal}
              onChange={(e) => setScheduledLocal(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 text-sm text-slate-900 outline-none transition duration-150 focus:bg-white focus:ring-1 focus:ring-slate-200"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Duration (minutes)</label>
            <input
              type="number"
              min={1}
              max={1440}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 text-sm text-slate-900 outline-none transition duration-150 focus:bg-white focus:ring-1 focus:ring-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Interviewer name</label>
            <input
              type="text"
              value={interviewerName}
              onChange={(e) => setInterviewerName(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 text-sm text-slate-900 outline-none transition duration-150 focus:bg-white focus:ring-1 focus:ring-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Meeting link</label>
            <input
              type="text"
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 text-sm text-slate-900 outline-none transition duration-150 focus:bg-white focus:ring-1 focus:ring-slate-200"
              placeholder="https://"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 outline-none transition duration-150 focus:bg-white focus:ring-1 focus:ring-slate-200"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition duration-150 hover:bg-slate-50 active:scale-95"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-slate-800 active:scale-95 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ScoreBreakdownCard({ breakdown }: { breakdown: FitScoreBreakdown }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
      <h2 className="text-lg font-medium text-slate-900">Score Breakdown</h2>
      <p className="mt-1 text-sm text-slate-600">
        How the fit score combines resume and interview signals (0–10 scale; bars show relative weight out of 10).
      </p>
      <div className="mt-5 space-y-4">
        <BreakdownBar label="Resume score" value10={breakdown.resume_score} />
        <BreakdownBar label="Interview score" value10={breakdown.interview_score} />
        <BreakdownBar label="Fit score" value10={breakdown.fit_score} />
      </div>
    </div>
  );
}

export default function ApplicationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [application, setApplication] = useState<ApplicationDetail | null>(null);
  const [score, setScore] = useState<ScoreResponse | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [interviews, setInterviews] = useState<ScheduledInterview[]>([]);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const canScheduleInterview = application?.status === "interviewing";

  async function refreshInterviews() {
    try {
      const rows = await listApplicationInterviews(params.id);
      setInterviews(rows);
    } catch {
      setInterviews([]);
    }
  }

  async function onGenerateQuestions() {
    setGenerating(true);
    try {
      const data = await generateInterviewQuestions(params.id);
      setQuestions(data.questions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate questions");
    } finally {
      setGenerating(false);
    }
  }

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
      return;
    }

    async function loadApplicationData() {
      try {
        const [applicationData, scoreData] = await Promise.all([
          getApplication(params.id),
          getApplicationScore(params.id),
        ]);
        setApplication(applicationData);
        setScore(scoreData);
        try {
          const interviewRows = await listApplicationInterviews(params.id);
          setInterviews(interviewRows);
        } catch {
          setInterviews([]);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load application");
      } finally {
        setLoading(false);
      }
    }

    loadApplicationData();
  }, [params.id, router]);

  const dimensions = useMemo(() => score?.dimensions ?? {}, [score]);

  if (loading) {
    return <p className="text-sm text-slate-500">Loading application...</p>;
  }

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
        <h1 className="text-2xl font-semibold text-slate-900">Candidate Profile</h1>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">Name</p>
            <p className="text-sm font-medium text-slate-900">{application?.candidate_name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Email</p>
            <p className="text-sm font-medium text-slate-900">{application?.candidate_email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Status</p>
            <div className="mt-1">
              {application?.status ? <StageBadge stage={application.status} /> : null}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-medium text-slate-900">Score Overview</h2>
            <p className="mt-1 text-sm text-slate-600">Model: {score?.model_version}</p>
          </div>
          <p className="text-3xl font-semibold tabular-nums text-slate-900">{score?.overall_score.toFixed(2)}</p>
        </div>
        <p className="mt-3 text-sm text-slate-600">{score?.summary}</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <ScoreChip label="Skills" value={Number(dimensions.skills ?? 0)} />
          <ScoreChip label="Experience" value={Number(dimensions.experience ?? 0)} />
          <ScoreChip label="Education" value={Number(dimensions.education ?? 0)} />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-medium text-slate-900">Scheduled Interviews</h2>
          <button
            type="button"
            onClick={() => setScheduleOpen(true)}
            disabled={!canScheduleInterview}
            title={
              canScheduleInterview
                ? "Add a new interview"
                : "Move the candidate to the Interview stage to schedule"
            }
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-slate-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Schedule Interview
          </button>
        </div>
        {!canScheduleInterview ? (
          <p className="mt-2 text-sm text-slate-600">
            Scheduling is available when the candidate is in the <span className="font-medium text-slate-900">Interview</span>{" "}
            stage.
          </p>
        ) : null}
        {interviews.length === 0 ? (
          <EmptyState
            title="No interviews scheduled"
            description={
              canScheduleInterview
                ? "Add a time slot for your team to meet this candidate."
                : undefined
            }
            actionLabel={canScheduleInterview ? "Schedule interview" : undefined}
            onAction={canScheduleInterview ? () => setScheduleOpen(true) : undefined}
            className="py-8"
          />
        ) : (
          <ul className="mt-4 space-y-3">
            {interviews.map((inv) => (
              <li
                key={inv.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition duration-150 hover:border-slate-300 hover:bg-white"
              >
                <p className="text-sm font-medium text-slate-900">{formatInterviewDateTime(inv.scheduled_at)}</p>
                <p className="mt-1 text-xs text-slate-500">Duration: {inv.duration_minutes} min</p>
                <p className="mt-2 text-sm text-slate-700">
                  <span className="text-xs font-medium text-slate-500">Interviewer: </span>
                  {inv.interviewer_name}
                </p>
                <p className="mt-1 text-sm">
                  <span className="text-xs font-medium text-slate-500">Meeting: </span>
                  <a
                    href={inv.meeting_link}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-700 underline-offset-2 transition-colors duration-150 hover:text-slate-900"
                  >
                    {inv.meeting_link}
                  </a>
                </p>
                {inv.notes ? (
                  <p className="mt-2 text-sm text-slate-600">
                    <span className="text-xs font-medium text-slate-500">Notes: </span>
                    {inv.notes}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ScheduleInterviewModal
        open={scheduleOpen}
        applicationId={params.id}
        onClose={() => setScheduleOpen(false)}
        onSaved={refreshInterviews}
      />

      {application?.fit_score_breakdown ? (
        <ScoreBreakdownCard breakdown={application.fit_score_breakdown} />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
          <h2 className="text-lg font-medium text-slate-900">Score Breakdown</h2>
          <p className="mt-2 text-sm text-slate-600">
            Fit score breakdown appears once this application has a candidate score and job weight configuration.
          </p>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-medium text-slate-900">Interview Questions</h2>
          <button
            onClick={onGenerateQuestions}
            disabled={generating}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-slate-800 active:scale-95 disabled:opacity-60"
          >
            {generating ? "Generating..." : "Generate Questions"}
          </button>
        </div>

        {questions.length > 0 ? (
          <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm text-slate-700">
            {questions.map((question, index) => (
              <li key={`${index}-${question}`}>{question}</li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-sm text-slate-600">Generate questions to prepare the interview panel.</p>
        )}
      </div>
    </div>
  );
}
