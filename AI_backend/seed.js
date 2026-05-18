/**
 * Seed script — populates the Atlas DB with a realistic recruiter, multiple
 * jobs, candidates, and applications spread across all pipeline stages so
 * the recruiter UI (Jobs / Candidates / Analytics) has live data on first
 * login.
 *
 * Usage:
 *   node seed.js               # idempotent: re-runs are safe (truncates first)
 *   node seed.js --append      # don't truncate; just add more data
 */

require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const { connectDB } = require("./src/db");
const User = require("./src/models/User");
const Job = require("./src/models/Job");
const Application = require("./src/models/Application");
const Activity = require("./src/models/Activity");
const JobScoreConfig = require("./src/models/JobScoreConfig");
const InterviewSet = require("./src/models/InterviewSet");
const { computeFitScore } = require("./src/scoring/fitScore");

const APPEND = process.argv.includes("--append");

const RECRUITER = {
  name: "Demo Recruiter",
  email: "recruiter@example.com",
  password: "Password123!",
  companyName: "AI Hire Demo",
};

const JOBS = [
  {
    title: "Senior Frontend Engineer",
    description: "Build delightful candidate experiences in React and Next.js.",
    requirements: "4+ years React, TypeScript, accessibility-minded.",
    skillsRequired: ["React", "TypeScript", "Next.js", "Tailwind"],
    location: "Remote",
    salary: "$140k–$180k",
  },
  {
    title: "Backend Engineer (Node.js)",
    description: "Own our Express + MongoDB API surface and ranking pipeline.",
    requirements: "Node.js, Express, MongoDB, distributed systems experience.",
    skillsRequired: ["Node.js", "Express", "MongoDB", "Redis"],
    location: "Bangalore",
    salary: "₹30L–₹45L",
  },
  {
    title: "Data Scientist – Ranking",
    description: "Improve our resume-and-interview fit scoring model.",
    requirements: "Python, ML fundamentals, evaluation rigor.",
    skillsRequired: ["Python", "ML", "PyTorch", "Statistics"],
    location: "Delhi",
    salary: "₹25L–₹40L",
  },
  {
    title: "Product Designer",
    description: "Design recruiter dashboards and candidate flows end-to-end.",
    requirements: "Strong portfolio, systems thinking, Figma fluency.",
    skillsRequired: ["Figma", "Design Systems", "Prototyping"],
    location: "Mumbai",
    salary: "₹20L–₹30L",
  },
  {
    title: "Engineering Manager",
    description: "Lead a 6-person platform team across hiring + analytics.",
    requirements: "5+ years engineering management, technical depth.",
    skillsRequired: ["Leadership", "Coaching", "System Design"],
    location: "Remote",
    salary: "$170k–$210k",
  },
];

const CANDIDATES = [
  { name: "Rahul Sharma", email: "rahul.sharma@example.com", skills: ["React", "TypeScript", "Tailwind"], experience: 5, aiResumeScore: 91 },
  { name: "Priya Singh", email: "priya.singh@example.com", skills: ["React", "Next.js", "GraphQL"], experience: 4, aiResumeScore: 88 },
  { name: "Arjun Mehta", email: "arjun.mehta@example.com", skills: ["Node.js", "MongoDB", "Express"], experience: 6, aiResumeScore: 85 },
  { name: "Neha Kapoor", email: "neha.kapoor@example.com", skills: ["Python", "ML", "PyTorch"], experience: 3, aiResumeScore: 82 },
  { name: "Vikram Reddy", email: "vikram.reddy@example.com", skills: ["Node.js", "Redis", "Kubernetes"], experience: 7, aiResumeScore: 79 },
  { name: "Ananya Iyer", email: "ananya.iyer@example.com", skills: ["Figma", "Design Systems"], experience: 4, aiResumeScore: 92 },
  { name: "Karan Patel", email: "karan.patel@example.com", skills: ["React", "Storybook", "CSS"], experience: 2, aiResumeScore: 71 },
  { name: "Divya Nair", email: "divya.nair@example.com", skills: ["Leadership", "Coaching"], experience: 8, aiResumeScore: 87 },
  { name: "Aditya Rao", email: "aditya.rao@example.com", skills: ["Python", "Statistics", "Causal Inference"], experience: 5, aiResumeScore: 84 },
  { name: "Meera Joshi", email: "meera.joshi@example.com", skills: ["Figma", "Prototyping", "User Research"], experience: 3, aiResumeScore: 76 },
  { name: "Rohit Verma", email: "rohit.verma@example.com", skills: ["Node.js", "PostgreSQL"], experience: 5, aiResumeScore: 73 },
  { name: "Tanvi Shah", email: "tanvi.shah@example.com", skills: ["TypeScript", "React", "Testing"], experience: 6, aiResumeScore: 89 },
];

const STAGES = ["applied", "screening", "interview", "offer", "rejected", "hired"];

// Stage distribution per job index — gives every job a varied pipeline.
function pickStage(jobIdx, candIdx) {
  const dist = [
    [0, 0, 1, 1, 2, 2, 3, 4, 5],            // job 0: lots in screening/interview, some offers
    [0, 0, 0, 1, 2, 2, 3, 4],                // job 1: still triaging
    [0, 1, 1, 2, 3, 5],                      // job 2
    [0, 0, 1, 2, 2, 3, 4],                   // job 3
    [0, 1, 2, 3, 4, 5],                      // job 4
  ];
  const ladder = dist[jobIdx % dist.length];
  return STAGES[ladder[candIdx % ladder.length]];
}

async function run() {
  console.log("Connecting to MongoDB…");
  await connectDB(process.env.MONGO_URI);

  if (!APPEND) {
    console.log("Truncating existing collections…");
    await Promise.all([
      Application.deleteMany({}),
      Job.deleteMany({}),
      User.deleteMany({}),
      Activity.deleteMany({}),
      JobScoreConfig.deleteMany({}),
      InterviewSet.deleteMany({}),
    ]);
  }

  // Recruiter
  const passwordHash = await bcrypt.hash(RECRUITER.password, 10);
  const recruiter = await User.create({
    name: RECRUITER.name,
    email: RECRUITER.email,
    passwordHash,
    role: "recruiter",
    companyName: RECRUITER.companyName,
  });
  console.log(`Recruiter: ${recruiter.email} / ${RECRUITER.password}`);

  // Candidate users
  const candidatePwHash = await bcrypt.hash("Password123!", 10);
  const candidateDocs = await User.insertMany(
    CANDIDATES.map((c) => ({
      name: c.name,
      email: c.email,
      passwordHash: candidatePwHash,
      role: "candidate",
      skills: c.skills,
      experience: c.experience,
      aiResumeScore: c.aiResumeScore,
    })),
  );
  console.log(`Candidates: ${candidateDocs.length}`);

  // Jobs
  const jobDocs = await Job.insertMany(
    JOBS.map((j) => ({
      ...j,
      status: "published",
      recruiterId: recruiter._id,
      companyName: RECRUITER.companyName,
    })),
  );
  console.log(`Jobs: ${jobDocs.length}`);

  // Score configs (default 50/50 — exercise the formula in the recruiter UI).
  await JobScoreConfig.insertMany(
    jobDocs.map((j) => ({ jobId: j._id, resumeWeight: 0.5, interviewWeight: 0.5 })),
  );

  // Applications: 6-9 candidates per job, varied stages and scores.
  const applications = [];
  for (let ji = 0; ji < jobDocs.length; ji += 1) {
    const job = jobDocs[ji];
    const numApps = 6 + (ji % 3); // 6, 7, or 8 per job
    const shuffled = [...candidateDocs].sort(() => Math.random() - 0.5).slice(0, numApps);
    shuffled.forEach((cand, ci) => {
      const stage = pickStage(ji, ci);
      const resumeScore = cand.aiResumeScore ?? 70;
      // Interview score only present once a candidate moves past screening.
      const hasInterview = ["interview", "offer", "hired", "rejected"].includes(stage);
      const interviewScore = hasInterview
        ? Math.max(40, Math.min(100, resumeScore + (Math.random() * 20 - 10)))
        : 0;
      const fit = computeFitScore(resumeScore, interviewScore || null, {
        resumeWeight: 0.5,
        interviewWeight: 0.5,
      });
      applications.push({
        jobId: job._id,
        candidateId: cand._id,
        candidateName: cand.name,
        candidateEmail: cand.email,
        status: stage,
        aiResumeScore: resumeScore,
        aiInterviewScore: hasInterview ? Math.round(interviewScore * 10) / 10 : null,
        fitScore: {
          resumeScore,
          interviewScore: hasInterview ? Math.round(interviewScore * 10) / 10 : 0,
          fitScore: fit,
        },
      });
    });
  }
  const appDocs = await Application.insertMany(applications, { ordered: false }).catch((e) => {
    if (e.writeErrors) return e.insertedDocs;
    throw e;
  });
  console.log(`Applications: ${appDocs.length}`);

  // Activity feed entries — recent first.
  const acts = [];
  for (const job of jobDocs) {
    acts.push({
      recruiterId: recruiter._id,
      eventType: "job_created",
      entityType: "job",
      entityId: String(job._id),
      message: `Created hiring project "${job.title}"`,
    });
  }
  for (const a of appDocs.slice(0, 12)) {
    acts.push({
      recruiterId: recruiter._id,
      eventType: "application_created",
      entityType: "application",
      entityId: String(a._id),
      message: `New application from ${a.candidateName}`,
    });
  }
  await Activity.insertMany(acts);
  console.log(`Activity events: ${acts.length}`);

  // One sample interview set so the templates section isn't empty.
  await InterviewSet.create({
    name: "Frontend behavioural baseline",
    description: "Default behavioural questions for FE roles.",
    recruiterId: recruiter._id,
    questions: [
      { questionText: "Walk me through a tricky React performance issue you solved.", evaluationDimension: "technical_depth" },
      { questionText: "Describe a time you pushed back on a product decision.", evaluationDimension: "communication" },
      { questionText: "Why are you interested in this role?", evaluationDimension: "motivation" },
    ],
  });

  console.log("\n✅ Seed complete.");
  console.log("\nLogin:");
  console.log(`  Recruiter: ${RECRUITER.email} / ${RECRUITER.password}`);
  console.log(`  Candidate: ${CANDIDATES[0].email} / Password123!`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
