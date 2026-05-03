"use client";

import { FormEvent, useState } from "react";
import FileUpload from "@/components/FileUpload";
import { applyToJob, uploadResumeForApplication } from "@/lib/api";

type ApplyFormProps = {
  jobId: string;
};

export default function ApplyForm({ jobId }: ApplyFormProps) {
  const [candidateName, setCandidateName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!resumeFile) {
      setErrorMessage("Please upload your resume before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const application = await applyToJob(jobId, {
        candidate_name: candidateName,
        candidate_email: candidateEmail,
      });

      await uploadResumeForApplication(application.id, resumeFile);

      setSuccessMessage("Application submitted successfully.");
      setCandidateName("");
      setCandidateEmail("");
      setResumeFile(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to submit application",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-sm"
    >
      <div>
        <label className="mb-1 block text-sm font-medium text-[#1E293B]">
          Full Name
        </label>
        <input
          type="text"
          value={candidateName}
          onChange={(event) => setCandidateName(event.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#3B82F6]"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[#1E293B]">
          Email
        </label>
        <input
          type="email"
          value={candidateEmail}
          onChange={(event) => setCandidateEmail(event.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#3B82F6]"
        />
      </div>

      <FileUpload file={resumeFile} onFileChange={setResumeFile} />

      {errorMessage ? (
        <p className="text-sm text-red-600">{errorMessage}</p>
      ) : null}
      {successMessage ? (
        <p className="text-sm text-emerald-600">{successMessage}</p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit Application"}
      </button>
    </form>
  );
}

