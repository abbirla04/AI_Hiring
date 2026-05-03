"use client";

import CandidateSidebar from "@/components/candidate/CandidateSidebar";

export default function CandidateLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eaf4ff] to-[#f8fbff]">
      <CandidateSidebar />
      <main className="min-h-[calc(100vh-64px)] px-4 pb-4 pt-2 sm:px-5 sm:pb-5 sm:pt-2 md:px-6 md:pb-6 md:pt-2">
        {children}
      </main>
    </div>
  );
}
