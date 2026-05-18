"use client";

import type { AppRole } from "@/lib/roleSelection";
import Card from "@/components/ui/Card";

type RoleOptionCardProps = {
  role: AppRole;
  title: string;
  description: string;
  onClick: (role: AppRole) => void;
};

export default function RoleOptionCard({ role, title, description, onClick }: RoleOptionCardProps) {
  return (
    <button type="button" onClick={() => onClick(role)} className="w-full text-left">
      <Card
        padding="p-6"
        className="transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-within:ring-2 focus-within:ring-slate-400/40"
      >
        <p className="text-lg font-semibold text-slate-900">{title}</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
      </Card>
    </button>
  );
}
