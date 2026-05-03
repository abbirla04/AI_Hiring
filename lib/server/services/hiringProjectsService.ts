import { Types } from "mongoose";
import { connectMongoose } from "@/lib/db/mongoose";
import Job from "@/models/Job";
import User from "@/models/User";
import HiringProjectConfig from "@/models/HiringProjectConfig";

export type HiringProjectListItem = {
  id: string;
  title: string;
  companyName: string;
  createdAt?: string;
};

type InitializeProjectInput =
  | {
      recruiterId: string;
      mode: "job_description";
      projectName?: string;
      visibleJobTitle?: string;
      jobDescriptionText: string;
      jobDescriptionFileName?: string;
    }
  | {
      recruiterId: string;
      mode: "job_title";
      projectName?: string;
      visibleJobTitle?: string;
      jobTitle: string;
      department?: string;
      location?: string;
      employmentType?: string;
    }
  | {
      recruiterId: string;
      mode: "duplicate_existing";
      sourceProjectId: string;
      newProjectName: string;
    };

type ConfigureProjectInput = {
  recruiterId: string;
  projectId: string;
  cvEvaluationEnabled: boolean;
  aiInterviewEnabled: boolean;
  interviewSetType?: "from_job_description" | "from_scratch" | "use_existing" | "duplicate_existing";
  interviewSetSourceId?: string;
};

function assertValidObjectId(id: string, field: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${field}`);
  }
}

async function ensureRecruiterUser(recruiterId: string) {
  await User.findOneAndUpdate(
    { _id: recruiterId },
    {
      $setOnInsert: {
        name: "Recruiter",
        email: `${recruiterId}@local.recruiter`,
        role: "recruiter",
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
}

export async function listRecruiterHiringProjects(recruiterId: string): Promise<HiringProjectListItem[]> {
  await connectMongoose();
  assertValidObjectId(recruiterId, "recruiterId");
  const jobs = await Job.find({ recruiterId }).sort({ createdAt: -1 }).lean();
  return jobs.map((j) => ({
    id: String(j._id),
    title: j.title,
    companyName: j.companyName,
    createdAt: j.createdAt ? new Date(j.createdAt).toISOString() : undefined,
  }));
}

export async function initializeHiringProject(input: InitializeProjectInput) {
  await connectMongoose();
  assertValidObjectId(input.recruiterId, "recruiterId");
  await ensureRecruiterUser(input.recruiterId);

  if (input.mode === "job_description") {
    const jd = input.jobDescriptionText.trim();
    if (!jd) throw new Error("Job description is required");

    const titleLine = jd
      .split("\n")
      .map((line) => line.trim())
      .find(Boolean);

    const title =
      input.projectName?.trim() ||
      (titleLine && titleLine.length < 120 ? titleLine : "New Hiring Project");
    const visibleJobTitle = input.visibleJobTitle?.trim() || title;
    const created = await Job.create({
      title,
      description: jd,
      skillsRequired: [],
      location: "",
      salary: "",
      recruiterId: input.recruiterId,
      companyName: "TalentOS",
      createdAt: new Date(),
    });

    await HiringProjectConfig.create({
      jobId: created._id,
      recruiterId: input.recruiterId,
      creationMethod: "job_description",
      jobDescriptionText: jd,
      jobDescriptionFileName: input.jobDescriptionFileName?.trim() ?? "",
      jobTitle: visibleJobTitle,
    });

    return { projectId: String(created._id), projectTitle: created.title };
  }

  if (input.mode === "job_title") {
    const title = input.jobTitle.trim();
    if (!title) throw new Error("Job title is required");
    const internalProjectName = input.projectName?.trim() || title;
    const visibleJobTitle = input.visibleJobTitle?.trim() || title;
    const created = await Job.create({
      title: internalProjectName,
      description: `Hiring project for ${visibleJobTitle}`,
      skillsRequired: [],
      location: input.location?.trim() ?? "",
      salary: "",
      recruiterId: input.recruiterId,
      companyName: "TalentOS",
      createdAt: new Date(),
    });

    await HiringProjectConfig.create({
      jobId: created._id,
      recruiterId: input.recruiterId,
      creationMethod: "job_title",
      jobTitle: visibleJobTitle,
      department: input.department?.trim() ?? "",
      location: input.location?.trim() ?? "",
      employmentType: input.employmentType?.trim() ?? "",
    });

    return { projectId: String(created._id), projectTitle: created.title };
  }

  assertValidObjectId(input.sourceProjectId, "sourceProjectId");
  const sourceJob = await Job.findOne({ _id: input.sourceProjectId, recruiterId: input.recruiterId }).lean();
  if (!sourceJob) throw new Error("Source project not found");
  if (!input.newProjectName.trim()) throw new Error("New project name is required");

  const cloned = await Job.create({
    title: input.newProjectName.trim(),
    description: sourceJob.description,
    skillsRequired: sourceJob.skillsRequired ?? [],
    location: sourceJob.location ?? "",
    salary: sourceJob.salary ?? "",
    recruiterId: input.recruiterId,
    companyName: sourceJob.companyName ?? "TalentOS",
    createdAt: new Date(),
  });

  const sourceConfig = await HiringProjectConfig.findOne({ jobId: sourceJob._id }).lean();

  await HiringProjectConfig.create({
    jobId: cloned._id,
    recruiterId: input.recruiterId,
    creationMethod: "duplicate_existing",
    duplicatedFromJobId: sourceJob._id,
    jobDescriptionText: sourceConfig?.jobDescriptionText ?? "",
    jobDescriptionFileName: sourceConfig?.jobDescriptionFileName ?? "",
    jobTitle: cloned.title,
    department: sourceConfig?.department ?? "",
    location: sourceConfig?.location ?? sourceJob.location ?? "",
    employmentType: sourceConfig?.employmentType ?? "",
    cvEvaluationEnabled: sourceConfig?.cvEvaluationEnabled ?? null,
    aiInterviewEnabled: sourceConfig?.aiInterviewEnabled ?? null,
    interviewSetType: sourceConfig?.interviewSetType ?? "",
    interviewSetSourceId: sourceConfig?.interviewSetSourceId ?? "",
  });

  return { projectId: String(cloned._id), projectTitle: cloned.title };
}

export async function configureHiringProject(input: ConfigureProjectInput) {
  await connectMongoose();
  assertValidObjectId(input.recruiterId, "recruiterId");
  assertValidObjectId(input.projectId, "projectId");

  const ownedProject = await Job.findOne({ _id: input.projectId, recruiterId: input.recruiterId }).lean();
  if (!ownedProject) throw new Error("Hiring project not found");

  const update: Record<string, unknown> = {
    cvEvaluationEnabled: input.cvEvaluationEnabled,
    aiInterviewEnabled: input.aiInterviewEnabled,
  };
  if (input.aiInterviewEnabled) {
    update.interviewSetType = input.interviewSetType ?? "";
    update.interviewSetSourceId = input.interviewSetSourceId ?? "";
  } else {
    update.interviewSetType = "";
    update.interviewSetSourceId = "";
  }

  const updated = await HiringProjectConfig.findOneAndUpdate(
    { jobId: input.projectId, recruiterId: input.recruiterId },
    { $set: update },
    { new: true },
  ).lean();

  if (!updated) throw new Error("Project configuration not found");
  return { projectId: input.projectId, configured: true };
}
