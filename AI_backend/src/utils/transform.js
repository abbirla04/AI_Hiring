/**
 * Helpers for shaping Mongoose documents into the snake_case JSON the
 * recruiter frontend (`lib/api.ts`) expects, and the camelCase JSON the
 * candidate frontend (`lib/candidateApi.ts`) expects.
 */

function iso(d) {
  if (!d) return undefined;
  return d instanceof Date ? d.toISOString() : new Date(d).toISOString();
}

function jobToRecruiter(jobDoc) {
  return {
    id: String(jobDoc._id),
    user_id: jobDoc.recruiterId ? String(jobDoc.recruiterId) : undefined,
    title: jobDoc.title,
    description: jobDoc.description,
    requirements: jobDoc.requirements ?? null,
    status: jobDoc.status || "published",
    created_at: iso(jobDoc.createdAt),
    updated_at: iso(jobDoc.updatedAt),
  };
}

function applicationToRecruiterDetail(appDoc, candidate) {
  return {
    id: String(appDoc._id),
    job_id: String(appDoc.jobId),
    candidate_name: candidate?.name || appDoc.candidateName || "",
    candidate_email: candidate?.email || appDoc.candidateEmail || "",
    status: appDoc.status,
    created_at: iso(appDoc.createdAt),
    updated_at: iso(appDoc.updatedAt || appDoc.createdAt),
    fit_score_breakdown: appDoc.fitScore
      ? {
          resume_score: appDoc.fitScore.resumeScore ?? 0,
          interview_score: appDoc.fitScore.interviewScore ?? 0,
          fit_score: appDoc.fitScore.fitScore ?? 0,
        }
      : null,
  };
}

function applicationToCandidate(appDoc) {
  return {
    _id: String(appDoc._id),
    candidateId: String(appDoc.candidateId),
    jobId: appDoc.jobId && typeof appDoc.jobId === "object" && appDoc.jobId._id
      ? jobToCandidate(appDoc.jobId)
      : String(appDoc.jobId),
    status: appDoc.status,
    aiInterviewScore: appDoc.aiInterviewScore ?? null,
    appliedAt: iso(appDoc.createdAt),
  };
}

function jobToCandidate(jobDoc) {
  return {
    _id: String(jobDoc._id),
    title: jobDoc.title,
    company: jobDoc.companyName || jobDoc.company || "",
    description: jobDoc.description,
    skillsRequired: jobDoc.skillsRequired || [],
    createdAt: iso(jobDoc.createdAt),
  };
}

function candidateProfile(userDoc) {
  return {
    _id: String(userDoc._id),
    name: userDoc.name,
    email: userDoc.email,
    skills: userDoc.skills || [],
    experience: userDoc.experience ?? 0,
    resumeUrl: userDoc.resumeUrl || undefined,
    aiResumeScore: userDoc.aiResumeScore ?? null,
    createdAt: iso(userDoc.createdAt),
  };
}

module.exports = {
  iso,
  jobToRecruiter,
  jobToCandidate,
  applicationToRecruiterDetail,
  applicationToCandidate,
  candidateProfile,
};
