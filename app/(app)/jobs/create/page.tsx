"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/Skeleton";
import { getToken } from "@/lib/auth";
import {
  configureHiringProject,
  initializeHiringProject,
  listHiringProjects,
  type WizardCreationMode,
  uploadJdFile,
} from "@/lib/hiringProjectWizardApi";

type WizardStep = 0 | 1 | 2 | 4 | 5 | 6 | 7;
type JdInputTab = "upload" | "manual";
type InterviewSetOption =
  | "from_job_description"
  | "from_scratch"
  | "use_existing"
  | "duplicate_existing";

type HiringProjectItem = {
  id: string;
  title: string;
  companyName: string;
  createdAt?: string;
};

const loadingStages = [
  "Analyzing your Job Description",
  "Configuring AI Interview",
  "Generating Interview Framework",
  "Finalizing Project Setup",
] as const;

const interviewSetCards: Array<{ id: InterviewSetOption; title: string; desc: string }> = [
  {
    id: "from_job_description",
    title: "Create New from Job Description",
    desc: "Auto-generate interview rounds and questions from JD.",
  },
  {
    id: "from_scratch",
    title: "Create New from Scratch",
    desc: "Build custom rounds, difficulty, and interview structure manually.",
  },
  {
    id: "use_existing",
    title: "Use Existing One",
    desc: "Pick an existing AI interview set from your library.",
  },
  {
    id: "duplicate_existing",
    title: "Duplicate Existing to Customize",
    desc: "Clone an old interview set and customize it for this project.",
  },
];

function CreateJobContent() {
  const router = useRouter();
  const [step, setStep] = useState<WizardStep>(0);
  const [mode, setMode] = useState<WizardCreationMode | "">("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [jdTab, setJdTab] = useState<JdInputTab>("upload");
  const [jdText, setJdText] = useState("");
  const [jdFileName, setJdFileName] = useState("");
  const [uploadingJd, setUploadingJd] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [visibleJobTitle, setVisibleJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");

  const [jobTitle, setJobTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("");

  const [projects, setProjects] = useState<HiringProjectItem[]>([]);
  const [projectSearch, setProjectSearch] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [duplicateName, setDuplicateName] = useState("");

  const [projectId, setProjectId] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [aiInterviewEnabled, setAiInterviewEnabled] = useState<boolean | null>(true);
  const [interviewSetType, setInterviewSetType] = useState<InterviewSetOption | "">("");
  const [existingInterviewSetSearch, setExistingInterviewSetSearch] = useState("");
  const [interviewSetName, setInterviewSetName] = useState("");
  const [interviewDuration, setInterviewDuration] = useState(30);
  const [allowedLanguages, setAllowedLanguages] = useState("English");
  const [preScreenQuestion, setPreScreenQuestion] = useState(
    "What is your expected salary range for this position?",
  );
  const [draftSaved, setDraftSaved] = useState(false);
  const [manualQuestions, setManualQuestions] = useState<string[]>([
    "Describe your experience with employee onboarding and offboarding processes.",
    "How do you stay updated on current labor laws and HR compliance regulations?",
  ]);

  const [loadingStageIdx, setLoadingStageIdx] = useState(0);

  useEffect(() => {
    if (!getToken()) {
      router.push("/login");
    }
  }, [router]);

  useEffect(() => {
    async function loadProjects() {
      try {
        const result = await listHiringProjects();
        setProjects(result);
      } catch {
        setProjects([]);
      }
    }
    void loadProjects();
  }, []);

  useEffect(() => {
    if (step !== 6) return;
    if (loadingStageIdx >= loadingStages.length - 1) return;
    const t = window.setTimeout(() => setLoadingStageIdx((prev) => prev + 1), 900);
    return () => window.clearTimeout(t);
  }, [step, loadingStageIdx]);

  useEffect(() => {
    if (step !== 6) return;
    if (loadingStageIdx < loadingStages.length - 1) return;
    const doneTimer = window.setTimeout(() => setStep(7), 700);
    return () => window.clearTimeout(doneTimer);
  }, [step, loadingStageIdx]);

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => p.title.toLowerCase().includes(q));
  }, [projectSearch, projects]);

  async function onUploadJd(file: File) {
    setUploadingJd(true);
    setError(null);
    try {
      const payload = await uploadJdFile(file);
      setJdFileName(payload.fileName ?? file.name);
      if (payload.extractedText?.trim()) {
        setJdText(payload.extractedText);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload JD file");
    } finally {
      setUploadingJd(false);
    }
  }

  async function handleCreateBaseProject() {
    setError(null);
    if (!mode) {
      setError("Please select one setup option.");
      return;
    }

    if (mode === "job_description" && !jdText.trim()) {
      setError("Please upload or enter a valid job description.");
      return;
    }
    if (mode === "job_title" && !jobTitle.trim()) {
      setError("Job title is required.");
      return;
    }
    if (mode === "duplicate_existing") {
      if (!selectedProjectId) {
        setError("Please select a project to duplicate.");
        return;
      }
      if (!duplicateName.trim()) {
        setError("Please enter a name for the duplicated project.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload =
        mode === "job_description"
          ? {
              mode,
              projectName,
              visibleJobTitle,
              jobDescriptionText: jdText,
              jobDescriptionFileName: jdFileName,
            }
          : mode === "job_title"
            ? { mode, projectName, visibleJobTitle, jobTitle, department, location, employmentType }
            : { mode, sourceProjectId: selectedProjectId, newProjectName: duplicateName };

      const created = await initializeHiringProject(payload);
      setProjectId(created.projectId);
      setProjectTitle(created.projectTitle ?? "");
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create hiring project");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleContinueConfig() {
    setError(null);
    if (!projectId) {
      setError("Missing project context. Please restart the wizard.");
      return;
    }
    if (aiInterviewEnabled == null) {
      setError("Please select AI interview preference.");
      return;
    }
    if (aiInterviewEnabled && !interviewSetType) {
      setError("Please select one AI interview set option.");
      return;
    }

    setSubmitting(true);
    try {
      await configureHiringProject({
        projectId,
        cvEvaluationEnabled: false,
        aiInterviewEnabled,
        interviewSetType: aiInterviewEnabled ? interviewSetType : undefined,
        interviewSetSourceId:
          aiInterviewEnabled && (interviewSetType === "use_existing" || interviewSetType === "duplicate_existing")
            ? existingInterviewSetSearch.trim()
            : undefined,
      });
      if (aiInterviewEnabled) {
        setLoadingStageIdx(0);
        setStep(6);
      } else {
        setStep(7);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save project configuration");
    } finally {
      setSubmitting(false);
    }
  }

  function renderStep0() {
    return (
      <Card padding="p-6" className="space-y-6">
        <div className="text-center">
          <p className="text-3xl font-semibold text-slate-900">Create New Hiring Project</p>
          <p className="mt-2 text-sm text-slate-600">
            AI interview, job post, talent pool etc. for a hiring campaign all in one place
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Company Name">
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
              placeholder="e.g. Acme Technologies"
            />
          </Field>
          <Field label="Department">
            <input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
              placeholder="e.g. Engineering"
            />
          </Field>
          <Field label="Job Title">
            <input
              value={visibleJobTitle}
              onChange={(e) => {
                setVisibleJobTitle(e.target.value);
                if (!jobTitle) setJobTitle(e.target.value);
              }}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
              placeholder="e.g. Sales Executive"
            />
          </Field>
          <Field label="Industry (optional)">
            <input
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
              placeholder="e.g. SaaS"
            />
          </Field>
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            disabled={!companyName.trim() || !department.trim() || !visibleJobTitle.trim()}
            onClick={() => {
              setError(null);
              const internalName = [companyName.trim(), department.trim(), visibleJobTitle.trim()]
                .filter(Boolean)
                .join(" - ");
              setProjectName(internalName);
              setStep(1);
            }}
          >
            Continue
          </Button>
        </div>
      </Card>
    );
  }

  function renderStep1() {
    return (
      <Card padding="p-6" className="space-y-6">
        <div>
          <p className="text-2xl font-semibold text-slate-900">How would you like to create the new Hiring Project?</p>
          <p className="mt-2 text-sm text-slate-600">
            Let&apos;s get started by selecting how you&apos;d like to set up this hiring project.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <ModeCard
            active={mode === "job_description"}
            title="Job Description"
            description="Create a hiring project using a full job description. Upload JD file or paste manually."
            tag="Recommended"
            onClick={() => setMode("job_description")}
          />
          <ModeCard
            active={mode === "job_title"}
            title="Job Title"
            description="Create quickly using only role title. Example: Frontend Developer, AI Engineer."
            onClick={() => setMode("job_title")}
          />
          <ModeCard
            active={mode === "duplicate_existing"}
            title="Duplicate Existing Hiring Project"
            description="Reuse an older hiring project and customize cloned role/interview/evaluation settings."
            onClick={() => setMode("duplicate_existing")}
          />
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            disabled={!mode}
            onClick={() => {
              setError(null);
              setStep(2);
            }}
          >
            Create Hiring Project
          </Button>
        </div>
      </Card>
    );
  }

  function renderStep2() {
    if (mode === "job_description") {
      return (
        <Card padding="p-6" className="space-y-6">
          <div>
            <p className="text-2xl font-semibold text-slate-900">Create with Job Description</p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setJdTab("upload")}
              className={`rounded-lg px-4 py-2 text-sm ${jdTab === "upload" ? "bg-slate-900 text-white" : "text-slate-600"}`}
            >
              Upload JD
            </button>
            <button
              type="button"
              onClick={() => setJdTab("manual")}
              className={`rounded-lg px-4 py-2 text-sm ${jdTab === "manual" ? "bg-slate-900 text-white" : "text-slate-600"}`}
            >
              Enter Your JD
            </button>
          </div>
          {jdTab === "upload" ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6">
              <p className="text-sm font-medium text-slate-800">Upload PDF, DOC, DOCX, or TXT</p>
              <p className="mt-1 text-xs text-slate-500">Drag/drop preferred. You can also browse.</p>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="mt-4 block w-full text-sm text-slate-700"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void onUploadJd(file);
                }}
              />
              {uploadingJd ? <p className="mt-2 text-xs text-slate-500">Processing file...</p> : null}
              {jdFileName ? <p className="mt-2 text-xs text-slate-700">Uploaded: {jdFileName}</p> : null}
            </div>
          ) : (
            <textarea
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              rows={12}
              placeholder="Paste full job description..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300"
            />
          )}
          <WizardFooter
            onBack={() => setStep(1)}
            onNext={() => {
              void handleCreateBaseProject();
            }}
            nextLabel={submitting ? "Creating..." : "Create Hiring Project"}
            submitting={submitting}
          />
        </Card>
      );
    }

    if (mode === "job_title") {
      return (
        <Card padding="p-6" className="space-y-6">
          <p className="text-2xl font-semibold text-slate-900">Create with Job Title</p>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Job Title *">
              <input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                placeholder="Frontend Developer"
              />
            </Field>
            <Field label="Department (optional)">
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Location (optional)">
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Employment Type (optional)">
              <input
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </Field>
          </div>
          <WizardFooter
            onBack={() => setStep(1)}
            onNext={() => {
              void handleCreateBaseProject();
            }}
            nextLabel={submitting ? "Creating..." : "Create Hiring Project"}
            submitting={submitting}
          />
        </Card>
      );
    }

    return (
      <Card padding="p-6" className="space-y-6">
        <p className="text-2xl font-semibold text-slate-900">Duplicate Existing Hiring Project</p>
        <input
          value={projectSearch}
          onChange={(e) => setProjectSearch(e.target.value)}
          placeholder="Search project..."
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <div className="max-h-64 space-y-2 overflow-auto rounded-xl border border-slate-200 p-3">
          {filteredProjects.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedProjectId(p.id)}
              className={`w-full rounded-lg border px-3 py-2 text-left ${
                selectedProjectId === p.id ? "border-slate-900 bg-slate-50" : "border-slate-200"
              }`}
            >
              <p className="text-sm font-medium text-slate-900">{p.title}</p>
              <p className="text-xs text-slate-500">{p.companyName}</p>
            </button>
          ))}
          {!filteredProjects.length ? <p className="text-sm text-slate-500">No projects found.</p> : null}
        </div>
        <Field label="New Project Name">
          <input
            value={duplicateName}
            onChange={(e) => setDuplicateName(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            placeholder="e.g. Frontend Developer - Q3"
          />
        </Field>
        <WizardFooter
          onBack={() => setStep(1)}
          onNext={() => {
            void handleCreateBaseProject();
          }}
          nextLabel={submitting ? "Duplicating..." : "Duplicate & Continue"}
          submitting={submitting}
        />
      </Card>
    );
  }

  function renderStep4() {
    return (
      <Card padding="p-6" className="space-y-6">
        <p className="text-xl font-semibold text-slate-900">
          Does this Hiring Project require an AI Interview?
        </p>
        <p className="text-sm text-slate-600">Enable AI-powered interview rounds for candidates.</p>
        <BinaryChoice
          recommendedText="Yes — Recommended"
          secondaryText="No"
          value={aiInterviewEnabled}
          onChange={setAiInterviewEnabled}
        />
        <WizardFooter
          onBack={() => setStep(2)}
          onNext={() => {
            if (aiInterviewEnabled) {
              setStep(5);
            } else {
              void handleContinueConfig();
            }
          }}
          nextLabel={submitting ? "Saving..." : "Continue"}
          submitting={submitting}
        />
      </Card>
    );
  }

  function renderStep5() {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
          <p className="text-center text-4xl font-semibold text-slate-900">Create AI Interview</p>
        </div>
        <div className="space-y-4">
            <Card padding="p-5" className="space-y-4">
              <p className="text-3xl font-semibold text-slate-900">General Setting</p>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Job Title">
                  <input
                    value={visibleJobTitle || jobTitle}
                    onChange={(e) => {
                      setVisibleJobTitle(e.target.value);
                      setJobTitle(e.target.value);
                    }}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </Field>
                <Field label="Interview Set Name">
                  <input
                    value={interviewSetName}
                    onChange={(e) => setInterviewSetName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    placeholder="e.g. Frontend Interview Set"
                  />
                </Field>
              </div>
              <Field label="Interview duration">
                <div className="inline-flex items-center gap-2">
                  <input
                    type="number"
                    value={interviewDuration}
                    onChange={(e) => setInterviewDuration(Number(e.target.value))}
                    className="w-24 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                  <span className="text-sm text-slate-600">mins</span>
                </div>
              </Field>
              <Field label="Allowed Languages">
                <select
                  value={allowedLanguages}
                  onChange={(e) => setAllowedLanguages(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                </select>
              </Field>
            </Card>

            <Card padding="p-5" className="space-y-3">
              <p className="text-sm text-slate-500">CV evaluator is currently disabled for this flow.</p>
            </Card>

            <Card padding="p-5" className="space-y-4">
              <p className="text-2xl font-semibold text-slate-900">Evaluation Criteria</p>
              <p className="text-sm text-slate-500">These criteria will be used to evaluate candidate CVs for this role.</p>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="mb-2 text-sm font-medium text-slate-700">How would you like to set the evaluation criteria?</p>
                <select
                  className="w-64 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                  value={interviewSetType || "from_scratch"}
                  onChange={(e) => setInterviewSetType(e.target.value as InterviewSetOption)}
                >
                  <option value="from_job_description">Auto from Job Description</option>
                  <option value="from_scratch">Let AI Decide</option>
                </select>
              </div>
            </Card>

            <Card padding="p-5" className="space-y-4">
              <p className="text-2xl font-semibold text-slate-900">Pre-screening Questions</p>
              <p className="text-sm text-slate-500">These questions will be used to ask candidate before the interview begins</p>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-base font-semibold text-slate-900">Question 1</p>
                <input
                  value={preScreenQuestion}
                  onChange={(e) => setPreScreenQuestion(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
            </Card>

            <Card padding="p-5" className="space-y-3">
              <p className="text-2xl font-semibold text-slate-900">Main Interview Questions</p>
              <div className="inline-flex rounded-full border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setInterviewSetType("from_scratch")}
                  className={`rounded-full px-4 py-1.5 text-sm ${interviewSetType === "from_scratch" ? "bg-slate-900 text-white" : "text-slate-600"}`}
                >
                  Manual create
                </button>
                <button
                  type="button"
                  onClick={() => setInterviewSetType("from_job_description")}
                  className={`rounded-full px-4 py-1.5 text-sm ${interviewSetType === "from_job_description" ? "bg-orange-500 text-white" : "text-slate-600"}`}
                >
                  AI-Optimized
                </button>
              </div>
              {interviewSetType === "from_scratch" ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
                    <p className="text-lg font-semibold text-slate-800">Challenging questions inspire excellence</p>
                    <p className="mt-1 text-sm text-slate-600">
                      We strongly encourage asking role-specific challenging questions so candidates can showcase depth.
                    </p>
                  </div>
                  {manualQuestions.map((question, idx) => (
                    <div key={`manual-question-${idx}`} className="rounded-xl bg-slate-50 p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xl font-semibold text-slate-900">Question {idx + 1}</p>
                        <button
                          type="button"
                          className="text-sm font-medium text-rose-600"
                          onClick={() => {
                            setManualQuestions((prev) => prev.filter((_, qIdx) => qIdx !== idx));
                          }}
                        >
                          Remove
                        </button>
                      </div>
                      <textarea
                        value={question}
                        onChange={(e) => {
                          setManualQuestions((prev) =>
                            prev.map((item, qIdx) => (qIdx === idx ? e.target.value : item)),
                          );
                        }}
                        rows={3}
                        className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                      />
                      <div className="mt-3">
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Priority</p>
                        <select className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                          <option>AI Discretion</option>
                          <option>High Priority</option>
                          <option>Medium Priority</option>
                          <option>Low Priority</option>
                        </select>
                      </div>
                      <button
                        type="button"
                        className="mt-4 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        + Add Details / Instructions for AI
                      </button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setManualQuestions((prev) => [...prev, ""]);
                    }}
                  >
                    Add Manual Question
                  </Button>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-600">
                    AI-Optimized mode will auto-generate structured interview questions from role context and JD.
                  </p>
                </div>
              )}
            </Card>

        </div>
        <div className="sticky bottom-2 flex gap-3 rounded-2xl border border-slate-200 bg-white/95 p-2 backdrop-blur">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={() => {
              setDraftSaved(true);
            }}
          >
            Save Draft
          </Button>
          <Button
            type="button"
            className="flex-1"
            disabled={submitting}
            onClick={() => {
              setDraftSaved(false);
              void handleContinueConfig();
            }}
          >
            {submitting ? "Publishing..." : "Publish"}
          </Button>
        </div>
        {draftSaved ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Draft saved locally. You can publish when ready.
          </div>
        ) : null}
      </div>
    );
  }

  function renderStep6() {
    return (
      <Card padding="p-6" className="space-y-6">
        <p className="text-2xl font-semibold text-slate-900">Creating Your AI Interview</p>
        <div className="space-y-3">
          {loadingStages.map((label, idx) => {
            const done = idx < loadingStageIdx;
            const active = idx === loadingStageIdx;
            return (
              <div key={label} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${done ? "bg-emerald-500" : active ? "animate-pulse bg-blue-500" : "bg-slate-300"}`}
                />
                <p className={`text-sm ${done || active ? "text-slate-900" : "text-slate-500"}`}>{label}</p>
              </div>
            );
          })}
        </div>
      </Card>
    );
  }

  function renderStep7() {
    return (
      <Card padding="p-6" className="space-y-5">
        <p className="text-2xl font-semibold text-slate-900">Hiring Project Ready</p>
        <p className="text-sm text-slate-600">
          Your project is fully configured and linked: CV Evaluation, AI Interview settings, interview set mapping,
          recruiter ownership, and candidate pipeline.
        </p>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Created project: <span className="font-semibold">{projectTitle || "New Hiring Project"}</span>
        </div>
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              router.push("/recruiter/jobs");
            }}
          >
            Go to Hiring Projects
          </Button>
          <Button
            type="button"
            onClick={() => {
              router.push(`/recruiter/jobs/${projectId}`);
            }}
          >
            Open Project
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <Link href="/recruiter/jobs" className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline">
        ← Back to Hiring Projects
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Hiring Project Setup Wizard</p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-slate-900 transition-all"
            style={{ width: `${Math.min(100, (step / 7) * 100)}%` }}
          />
        </div>
      </div>

      {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div> : null}

      {step === 0 && renderStep0()}
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 4 && renderStep4()}
      {step === 5 && renderStep5()}
      {step === 6 && renderStep6()}
      {step === 7 && renderStep7()}
    </div>
  );
}

function ModeCard({
  active,
  title,
  description,
  tag,
  onClick,
}: {
  active: boolean;
  title: string;
  description: string;
  tag?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition ${
        active ? "border-slate-900 bg-slate-50 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-base font-semibold text-slate-900">{title}</p>
        {tag ? <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">{tag}</span> : null}
      </div>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </button>
  );
}

function WizardFooter({
  onBack,
  onNext,
  nextLabel,
  submitting,
}: {
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
  submitting: boolean;
}) {
  return (
    <div className="flex justify-between">
      <Button type="button" variant="secondary" onClick={onBack}>
        Back
      </Button>
      <Button type="button" disabled={submitting} onClick={onNext}>
        {nextLabel}
      </Button>
    </div>
  );
}

function BinaryChoice({
  value,
  onChange,
  recommendedText,
  secondaryText,
}: {
  value: boolean | null;
  onChange: (value: boolean) => void;
  recommendedText: string;
  secondaryText: string;
}) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left ${
          value === true ? "border-slate-900 bg-slate-50" : "border-slate-200"
        }`}
        onClick={() => onChange(true)}
      >
        <span className={`h-4 w-4 rounded-full border ${value === true ? "border-slate-900 bg-slate-900" : "border-slate-300"}`} />
        <span className="text-sm font-medium text-slate-800">{recommendedText}</span>
      </button>
      <button
        type="button"
        className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left ${
          value === false ? "border-slate-900 bg-slate-50" : "border-slate-200"
        }`}
        onClick={() => onChange(false)}
      >
        <span className={`h-4 w-4 rounded-full border ${value === false ? "border-slate-900 bg-slate-900" : "border-slate-300"}`} />
        <span className="text-sm font-medium text-slate-800">{secondaryText}</span>
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-sm font-medium text-slate-800">{label}</p>
      {children}
    </div>
  );
  }

export default function CreateJobPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl space-y-6">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      }
    >
      <CreateJobContent />
    </Suspense>
  );
}
