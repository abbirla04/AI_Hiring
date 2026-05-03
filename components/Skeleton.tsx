type SkeletonProps = {
  className?: string;
};

/**
 * Pulse placeholder for loading layouts. Base: animate-pulse bg-slate-200 rounded.
 */
export default function Skeleton({ className = "" }: SkeletonProps) {
  return <div className={`animate-pulse rounded bg-slate-200 ${className}`.trim()} />;
}
