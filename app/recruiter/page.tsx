import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function RecruiterIndexPage() {
  const store = await cookies();
  const recruiterToken = store.get("recruiter_jwt")?.value;

  if (!recruiterToken) {
    redirect("/login");
  }

  redirect("/dashboard");
}
