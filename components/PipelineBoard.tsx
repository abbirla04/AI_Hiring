"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import EmptyState from "@/components/EmptyState";
import Skeleton from "@/components/Skeleton";
import StageBadge from "@/components/StageBadge";
import CandidateStatusDot from "@/components/CandidateStatusDot";
import { indicatorFromPipelineStage } from "@/lib/candidateIndicator";
import { patchApplicationStage, type RankedCandidate } from "@/lib/api";

const PIPELINE_STAGES = [
  "Applied",
  "Screening",
  "Interview",
  "Shortlisted",
  "Rejected",
  "Offer",
] as const;

type Stage = (typeof PIPELINE_STAGES)[number];

type PipelineBoardProps = {
  candidates: RankedCandidate[];
  onCandidatesChange: (next: RankedCandidate[]) => void;
  isLoading?: boolean;
};

function PipelineBoardSkeleton() {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2" aria-busy="true" aria-label="Loading pipeline">
      {PIPELINE_STAGES.map((stage) => (
        <div
          key={stage}
          className="flex w-72 shrink-0 flex-col space-y-3 rounded-xl bg-slate-100/60 p-3"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-6 w-8 rounded-full" />
          </div>
          <div className="flex min-h-[8rem] flex-1 flex-col gap-2">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

function normalizeStage(raw: string | undefined): Stage {
  if (raw && (PIPELINE_STAGES as readonly string[]).includes(raw)) {
    return raw as Stage;
  }
  return "Applied";
}

function groupCandidatesByStage(candidates: RankedCandidate[]): Record<Stage, RankedCandidate[]> {
  const buckets = PIPELINE_STAGES.reduce(
    (acc, stage) => {
      acc[stage] = [];
      return acc;
    },
    {} as Record<Stage, RankedCandidate[]>,
  );

  for (const c of candidates) {
    buckets[normalizeStage(c.stage)].push(c);
  }

  for (const stage of PIPELINE_STAGES) {
    buckets[stage].sort((a, b) => b.fit_score - a.fit_score);
  }

  return buckets;
}

function stageDroppableId(stage: Stage): string {
  return `stage:${stage}`;
}

function candidateDraggableId(applicationId: string): string {
  return `candidate:${applicationId}`;
}

type DroppableColumnProps = {
  stage: Stage;
  children: React.ReactNode;
};

function DroppableColumn({ stage, children }: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: stageDroppableId(stage),
    data: { type: "column" as const, stage },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex w-72 shrink-0 flex-col space-y-3 rounded-xl bg-slate-100/60 p-3 transition-colors duration-150 ${
        isOver ? "ring-2 ring-slate-300 ring-offset-1 ring-offset-slate-50" : ""
      }`}
    >
      {children}
    </div>
  );
}

type DraggableCandidateCardProps = {
  candidate: RankedCandidate;
};

function FitScoreHoverTooltip({ candidate }: { candidate: RankedCandidate }) {
  const r = candidate.resume_score ?? 0;
  const i = candidate.interview_score ?? 0;
  const f = candidate.fit_score;
  return (
    <div
      className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 w-52 -translate-x-1/2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-600 opacity-0 shadow-lg transition-opacity duration-150 group-hover/card:opacity-100"
      role="tooltip"
    >
      <p className="font-medium text-slate-900">Scores (0–10)</p>
      <ul className="mt-1.5 space-y-1">
        <li className="flex justify-between gap-2">
          <span className="text-slate-500">Resume</span>
          <span className="tabular-nums font-medium">{r.toFixed(2)}</span>
        </li>
        <li className="flex justify-between gap-2">
          <span className="text-slate-500">Interview</span>
          <span className="tabular-nums font-medium">{i.toFixed(2)}</span>
        </li>
        <li className="flex justify-between gap-2 border-t border-slate-200 pt-1 font-semibold text-slate-900">
          <span>Fit</span>
          <span className="tabular-nums">{f.toFixed(2)}</span>
        </li>
      </ul>
    </div>
  );
}

function DraggableCandidateCard({ candidate }: DraggableCandidateCardProps) {
  const id = candidateDraggableId(candidate.application_id);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    data: { type: "candidate" as const, candidate },
  });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group/card relative cursor-grab rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition duration-150 hover:-translate-y-0.5 hover:shadow-md ${
        isDragging ? "opacity-50 shadow-md ring-2 ring-slate-200" : ""
      }`}
    >
      <FitScoreHoverTooltip candidate={candidate} />
      <div className="flex gap-2">
        <button
          type="button"
          className="mt-0.5 flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-md border border-transparent text-slate-400 transition-colors duration-150 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-600 active:cursor-grabbing"
          aria-label={`Drag to move ${candidate.candidate_name || "candidate"}`}
          {...listeners}
          {...attributes}
        >
          <span className="text-xs leading-none tracking-tighter">⋮⋮</span>
        </button>

        <Link
          href={`/applications/${candidate.application_id}`}
          className="min-w-0 flex-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
        >
          <div className="flex items-center gap-2">
            <CandidateStatusDot kind={indicatorFromPipelineStage(candidate.stage)} />
            <p className="truncate text-sm font-medium text-slate-900">
              {candidate.candidate_name || "Unnamed candidate"}
            </p>
          </div>
          <div className="mt-1.5">
            <StageBadge stage={normalizeStage(candidate.stage)} />
          </div>
          <p className="mt-1 text-xs font-semibold tabular-nums text-slate-700">{candidate.fit_score.toFixed(2)}</p>
          <p className="mt-1 truncate text-xs text-slate-500">{candidate.candidate_email || "—"}</p>
        </Link>
      </div>
    </div>
  );
}

function CardPreview({ candidate }: { candidate: RankedCandidate }) {
  return (
    <div className="w-64 rounded-lg border border-slate-200 bg-white p-3 shadow-lg ring-2 ring-slate-200">
      <p className="truncate text-sm font-medium text-slate-900">
        {candidate.candidate_name || "Unnamed candidate"}
      </p>
      <div className="mt-1.5">
        <StageBadge stage={normalizeStage(candidate.stage)} />
      </div>
      <p className="mt-1 text-xs font-semibold tabular-nums text-slate-700">{candidate.fit_score.toFixed(2)}</p>
      <p className="mt-1 truncate text-xs text-slate-500">{candidate.candidate_email || "—"}</p>
    </div>
  );
}

export default function PipelineBoard({
  candidates,
  onCandidatesChange,
  isLoading = false,
}: PipelineBoardProps) {
  const [activeCandidate, setActiveCandidate] = useState<RankedCandidate | null>(null);
  const [boardError, setBoardError] = useState<string | null>(null);

  const buckets = useMemo(() => groupCandidatesByStage(candidates), [candidates]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  function onDragStart(event: DragStartEvent) {
    const data = event.active.data.current;
    if (data?.type === "candidate") {
      setActiveCandidate(data.candidate as RankedCandidate);
    }
  }

  async function onDragEnd(event: DragEndEvent) {
    setActiveCandidate(null);
    const { active, over } = event;
    if (!over) return;

    const overData = over.data.current as { type?: string; stage?: Stage } | undefined;
    const activeData = active.data.current as { type?: string; candidate?: RankedCandidate } | undefined;

    if (overData?.type !== "column" || !overData.stage) return;
    if (activeData?.type !== "candidate" || !activeData.candidate) return;

    const newStage = overData.stage;
    const candidate = activeData.candidate;
    const prevStage = normalizeStage(candidate.stage);
    if (newStage === prevStage) return;

    const snapshot = candidates.map((c) => ({ ...c }));
    const next = candidates.map((c) =>
      c.application_id === candidate.application_id ? { ...c, stage: newStage } : c,
    );
    onCandidatesChange(next);
    setBoardError(null);

    try {
      await patchApplicationStage(candidate.application_id, newStage);
    } catch (err) {
      onCandidatesChange(snapshot);
      setBoardError(err instanceof Error ? err.message : "Could not update stage");
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <PipelineBoardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {boardError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{boardError}</div>
      ) : null}

      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={onDragStart}
        onDragEnd={(e) => void onDragEnd(e)}
      >
        <div className="flex gap-4 overflow-x-auto pb-2">
          {PIPELINE_STAGES.map((stage) => (
            <DroppableColumn key={stage} stage={stage}>
              <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
                <StageBadge stage={stage} />
                <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-600 shadow-sm">
                  {buckets[stage].length}
                </span>
              </div>
              <div className="flex min-h-[8rem] flex-1 flex-col gap-3">
                {buckets[stage].length === 0 ? (
                  <EmptyState title={`No candidates in ${stage}`} className="py-6 px-1" />
                ) : (
                  buckets[stage].map((c) => <DraggableCandidateCard key={c.application_id} candidate={c} />)
                )}
              </div>
            </DroppableColumn>
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeCandidate ? <CardPreview candidate={activeCandidate} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
