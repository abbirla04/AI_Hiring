import RecruiterLayout from "@/components/recruiter/RecruiterLayout";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <RecruiterLayout>{children}</RecruiterLayout>;
}
