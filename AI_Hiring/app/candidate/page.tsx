import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function CandidateIndexPage() {
  const store = await cookies();
  const candidateToken = store.get("candidate_jwt")?.value;

  if (!candidateToken) {
    redirect("/candidate/login");
  }

  redirect("/candidate/dashboard");
}
