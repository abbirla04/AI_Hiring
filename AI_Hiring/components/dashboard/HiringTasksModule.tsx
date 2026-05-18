"use client";

import Link from "next/link";
import ModuleCard from "@/components/dashboard/ModuleCard";

type Task = {
  title: string;
  value: number;
  tone: string;
};

type HiringTasksModuleProps = {
  tasks: Task[];
};

export default function HiringTasksModule({ tasks }: HiringTasksModuleProps) {
  return (
    <ModuleCard title="Hiring Tasks" subtitle="Action items for your team">
      <div className="space-y-3">
        {tasks.map((task) => (
          <div key={task.title} className="rounded-xl border border-[#e6eefc] bg-[#f8fbff] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-800">{task.title}</p>
              <span className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${task.tone}`}>{task.value}</span>
            </div>
          </div>
        ))}
        <Link
          href="/recruiter/jobs"
          className="inline-flex w-full items-center justify-center rounded-xl bg-[#3b82f6] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500"
        >
          Open Hiring Board
        </Link>
      </div>
    </ModuleCard>
  );
}

