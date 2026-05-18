import { redirect } from "next/navigation";

type SessionRedirectPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CandidateInterviewSessionRedirectPage({
  searchParams,
}: SessionRedirectPageProps) {
  const resolvedSearch = searchParams ? await searchParams : {};
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(resolvedSearch)) {
    if (typeof value === "string") query.set(key, value);
    if (Array.isArray(value)) {
      for (const item of value) query.append(key, item);
    }
  }

  const suffix = query.toString();
  redirect(`/candidate/interview/session${suffix ? `?${suffix}` : ""}`);
}
