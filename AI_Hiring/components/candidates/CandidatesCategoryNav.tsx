"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  type RecruitmentStageCategory,
  recruitmentCategoryLabel,
  RECRUITMENT_STAGE_CATEGORIES,
} from "@/lib/recruitmentStageCategory";

type Active = "all" | RecruitmentStageCategory;

function activeFromPath(pathname: string | null): Active {
  if (!pathname) return "all";
  const prefix = "/candidates/stage/";
  if (!pathname.startsWith(prefix)) return "all";
  const slug = pathname.slice(prefix.length).split("/")[0];
  if (slug && RECRUITMENT_STAGE_CATEGORIES.includes(slug as RecruitmentStageCategory)) {
    return slug as RecruitmentStageCategory;
  }
  return "all";
}

export default function CandidatesCategoryNav() {
  const pathname = usePathname();
  const active = activeFromPath(pathname);

  const base =
    "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition";
  const idle = "border border-slate-200/90 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50";
  const selected = "border border-slate-900 bg-slate-900 text-white shadow-sm";

  return (
    <div className="flex flex-wrap gap-2">
      <Link href="/candidates" className={`${base} ${active === "all" ? selected : idle}`}>
        All
      </Link>
      {RECRUITMENT_STAGE_CATEGORIES.map((cat) => (
        <Link
          key={cat}
          href={`/candidates/stage/${cat}`}
          className={`${base} ${active === cat ? selected : idle}`}
        >
          {recruitmentCategoryLabel(cat)}
        </Link>
      ))}
    </div>
  );
}
