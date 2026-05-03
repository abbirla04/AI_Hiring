import { Types } from "mongoose";
import { connectMongoose } from "@/lib/db/mongoose";
import Application from "@/models/Application";
import Job from "@/models/Job";
import User from "@/models/User";

type CreateApplicationInput = {
  jobId: string;
  candidateId: string;
  candidateName?: string;
  candidateEmail?: string;
};

export async function createApplication(input: CreateApplicationInput) {
  await connectMongoose();

  if (!Types.ObjectId.isValid(input.jobId) || !Types.ObjectId.isValid(input.candidateId)) {
    throw new Error("Invalid candidateId or jobId");
  }

  const job = await Job.findById(input.jobId).lean();
  if (!job) {
    throw new Error("Job not found");
  }

  const exists = await Application.findOne({
    jobId: input.jobId,
    candidateId: input.candidateId,
  }).lean();
  if (exists) {
    throw new Error("Already applied");
  }

  await User.findOneAndUpdate(
    { _id: input.candidateId },
    {
      $setOnInsert: {
        name: input.candidateName?.trim() || "Candidate",
        email: input.candidateEmail?.trim() || `${input.candidateId}@local.candidate`,
        role: "candidate",
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const application = await Application.create({
    jobId: input.jobId,
    candidateId: input.candidateId,
    status: "applied",
    createdAt: new Date(),
  });

  return application.toObject();
}

export async function listCandidateApplications(candidateId: string) {
  await connectMongoose();
  if (!Types.ObjectId.isValid(candidateId)) {
    throw new Error("Invalid candidateId");
  }
  return Application.find({ candidateId })
    .populate("jobId")
    .sort({ createdAt: -1 })
    .lean();
}

export async function listRecruiterJobApplications(jobId: string, recruiterId: string) {
  await connectMongoose();
  if (!Types.ObjectId.isValid(jobId) || !Types.ObjectId.isValid(recruiterId)) {
    throw new Error("Invalid jobId or recruiterId");
  }

  const job = await Job.findOne({ _id: jobId, recruiterId }).lean();
  if (!job) {
    throw new Error("Job not found");
  }

  return Application.find({ jobId })
    .populate("candidateId", "name email")
    .sort({ createdAt: -1 })
    .lean();
}

export function computeDashboardStats(
  applications: Array<{ status?: string }>,
): { applied: number; interviews: number; offers: number } {
  let applied = 0;
  let interviews = 0;
  let offers = 0;
  for (const app of applications) {
    const status = (app.status ?? "").toLowerCase();
    if (status === "offer") offers += 1;
    else if (status === "interview") interviews += 1;
    else applied += 1;
  }
  return { applied, interviews, offers };
}
