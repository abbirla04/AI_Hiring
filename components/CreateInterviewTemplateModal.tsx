"use client";

import { useEffect, useId, useState } from "react";
import { createInterviewSet, type InterviewQuestionInput } from "@/lib/api";

const DIMENSION_SUGGESTIONS = [
  "design_thinking",
  "problem_solving",
  "technical_depth",
  "communication",
  "leadership",
  "culture_fit",
];

type QuestionRow = {
  key: string;
  question_text: string;
  evaluation_dimension: string;
};

function emptyRow(): QuestionRow {
  return { key: crypto.randomUUID(), question_text: "", evaluation_dimension: "" };
}

type CreateInterviewTemplateModalProps = {
  open: boolean;
  onClose: () => void;
  onCreated: () => void | Promise<void>;
};

export default function CreateInterviewTemplateModal({
  open,
  onClose,
  onCreated,
}: CreateInterviewTemplateModalProps) {
  const titleId = useId();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<QuestionRow[]>([emptyRow()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setName("");
      setDescription("");
      setQuestions([emptyRow()]);
      setError(null);
      setSaving(false);
    }
  }, [open]);

  function handleBackdropClose() {
    onClose();
  }

  function addQuestion() {
    setQuestions((q) => [...q, emptyRow()]);
  }

  function removeQuestion(index: number) {
    setQuestions((q) => (q.length <= 1 ? q : q.filter((_, i) => i !== index)));
  }

  function updateQuestion(index: number, patch: Partial<Pick<QuestionRow, "question_text" | "evaluation_dimension">>) {
    setQuestions((q) => q.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Template name is required.");
      return;
    }

    const cleaned: InterviewQuestionInput[] = questions
      .map((row) => ({
        question_text: row.question_text.trim(),
        evaluation_dimension: row.evaluation_dimension.trim(),
      }))
      .filter((row) => row.question_text.length > 0 && row.evaluation_dimension.length > 0);

    if (cleaned.length === 0) {
      setError("Add at least one question with both text and evaluation dimension.");
      return;
    }

    setSaving(true);
    try {
      await createInterviewSet({
        name: trimmedName,
        description: description.trim() || null,
        questions: cleaned,
      });
      await onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create template");
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="presentation"
      onClick={handleBackdropClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-lg font-semibold text-slate-900">
            Create Interview Template
          </h2>
          <button
            type="button"
            onClick={handleBackdropClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
          <div>
            <label htmlFor="tmpl-name" className="mb-1 block text-sm font-medium text-slate-700">
              Template Name
            </label>
            <input
              id="tmpl-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-200"
              placeholder="e.g. UI/UX Designer Interview"
              disabled={saving}
            />
          </div>

          <div>
            <label htmlFor="tmpl-desc" className="mb-1 block text-sm font-medium text-slate-700">
              Description <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="tmpl-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-200"
              placeholder="What this template is for…"
              disabled={saving}
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-700">Questions</span>
              <button
                type="button"
                onClick={addQuestion}
                disabled={saving}
                className="text-sm font-medium text-slate-700 underline-offset-2 transition-colors duration-150 hover:text-slate-900 hover:underline disabled:opacity-50"
              >
                Add Question
              </button>
            </div>

            <datalist id="dimension-suggestions">
              {DIMENSION_SUGGESTIONS.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>

            <div className="space-y-3">
              {questions.map((row, index) => (
                <div key={row.key} className="rounded-lg border border-slate-200 bg-slate-50/80 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Question {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      disabled={saving || questions.length <= 1}
                      className="text-xs font-medium text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Remove Question
                    </button>
                  </div>
                  <label className="mb-1 block text-xs text-slate-600">Question text</label>
                  <textarea
                    value={row.question_text}
                    onChange={(e) => updateQuestion(index, { question_text: e.target.value })}
                    rows={2}
                    className="mb-2 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-200"
                    placeholder="What should the interviewer ask?"
                    disabled={saving}
                  />
                  <label className="mb-1 block text-xs text-slate-600">Evaluation dimension</label>
                  <input
                    list="dimension-suggestions"
                    value={row.evaluation_dimension}
                    onChange={(e) => updateQuestion(index, { evaluation_dimension: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-200"
                    placeholder="e.g. design_thinking"
                    disabled={saving}
                  />
                </div>
              ))}
            </div>
          </div>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={handleBackdropClose}
              disabled={saving}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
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
