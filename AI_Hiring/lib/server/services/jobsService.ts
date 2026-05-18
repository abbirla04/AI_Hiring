import { Types } from "mongoose";
import { connectMongoose } from "@/lib/db/mongoose";
import Job from "@/models/Job";
import User from "@/models/User";
import Application from "@/models/Application";
import HiringProjectConfig from "@/models/HiringProjectConfig";

type CreateJobInput = {
  title: string;
  description: string;
  skillsRequired: string[];
  location?: string;
  salary?: string;
  companyName: string;
  recruiterId: string;
};

export async function createJob(input: CreateJobInput) {
  await connectMongoose();

  if (!Types.ObjectId.isValid(input.recruiterId)) {
    throw new Error("Invalid recruiterId");
  }

  await User.findOneAndUpdate(
    { _id: input.recruiterId },
    {
      $setOnInsert: {
        name: "Recruiter",
        email: `${input.recruiterId}@local.recruiter`,
        role: "recruiter",
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const job = await Job.create({
    title: input.title.trim(),
    description: input.description.trim(),
    skillsRequired: input.skillsRequired,
    location: input.location?.trim() ?? "",
    salary: input.salary?.trim() ?? "",
    recruiterId: input.recruiterId,
    companyName: input.companyName.trim(),
    createdAt: new Date(),
  });

  return job.toObject();
}

export async function listJobs() {
  await connectMongoose();
  return Job.find().sort({ createdAt: -1 }).lean();
}

export async function listJobsByRecruiter(recruiterId: string) {
  await connectMongoose();
  if (!Types.ObjectId.isValid(recruiterId)) {
    throw new Error("Invalid recruiterId");
  }
  return Job.find({ recruiterId }).sort({ createdAt: -1 }).lean();
}

export function computeSkillMatch(candidateSkills: string[], jobSkills: string[]): number {
  if (jobSkills.length === 0) return 100;
  const normalizedCandidate = candidateSkills.map((s) => s.toLowerCase().trim());
  const set = new Set(normalizedCandidate);
  const matched = jobSkills.filter((skill) => set.has(skill.toLowerCase().trim())).length;
  return Math.round((matched / jobSkills.length) * 100);
}

export async function deleteJobByRecruiter(jobId: string | undefined | null, recruiterId: string) {
  await connectMongoose();
  if (!Types.ObjectId.isValid(recruiterId)) {
    throw new Error("Invalid recruiterId");
  }

  // Accept plain ObjectId strings and wrapped values like ObjectId("...") from legacy payloads.
  const normalizedJobId =
    typeof jobId === "string" ? (jobId.match(/[a-f0-9]{24}/i)?.[0] ?? "") : "";
  if (!Types.ObjectId.isValid(normalizedJobId)) {
    throw new Error("Invalid jobId");
  }

  const deleted = await Job.findOneAndDelete({
    _id: new Types.ObjectId(normalizedJobId),
    recruiterId: new Types.ObjectId(recruiterId),
  }).lean();
  if (!deleted) {
    throw new Error("Hiring project not found");
  }

  await Promise.all([
    Application.deleteMany({ jobId: new Types.ObjectId(normalizedJobId) }),
    HiringProjectConfig.deleteMany({ jobId: new Types.ObjectId(normalizedJobId) }),
  ]);

  return { id: String(deleted._id) };
}
