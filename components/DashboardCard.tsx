import Link from "next/link";

type DashboardCardProps = {
  label: string;
  value: string;
  /** Optional trend or label (e.g. "+8%" or a numeric change). */
  delta?: string | number;
  helper?: string;
  /** When set, the whole card is clickable and navigates client-side. */
  href?: string;
};

function formatDelta(delta: string | number): string {
  return typeof delta === "number" ? `${delta >= 0 ? "+" : ""}${delta}%` : delta;
}

export default function DashboardCard({ label, value, delta, helper, href }: DashboardCardProps) {
  const deltaText = delta !== undefined && delta !== "" ? formatDelta(delta) : null;

  const className =
    "rounded-xl border border-[#e6eefc] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-16px_rgba(59,130,246,0.4)]" +
    (href ? " block cursor-pointer focus-visible:outline focus-visible:ring-2 focus-visible:ring-blue-200" : "");

  const inner = (
    <>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-900">{value}</p>
      {deltaText ? <p className="mt-1 text-xs font-medium text-blue-600">{deltaText}</p> : null}
      {helper ? <p className="mt-2 text-xs text-slate-500">{helper}</p> : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    );
  }

  return <div className={className}>{inner}</div>;
}
