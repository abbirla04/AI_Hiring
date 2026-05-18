"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Line,
  ComposedChart,
} from "recharts";

type AnalyticsChartProps = {
  data: Array<{ name: string; score: number }>;
};

export default function AnalyticsChart({ data }: AnalyticsChartProps) {
  const fallbackData: Array<{ name: string; score: number }> = [
    { name: "Cand 1", score: 91 },
    { name: "Cand 2", score: 88 },
    { name: "Cand 3", score: 82 },
    { name: "Cand 4", score: 79 },
  ];
  const hasUsableData = data.length > 0 && data.some((d) => d.score > 0);
  const chartData = hasUsableData ? data : fallbackData;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="text-base font-medium text-slate-900">Score Distribution</h3>
          {!hasUsableData ? (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">Sample</span>
          ) : null}
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fill: "#64748B", fontSize: 12 }} />
              <YAxis tick={{ fill: "#64748B", fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="score" fill="#475569" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-150 hover:shadow-md">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="text-base font-medium text-slate-900">Score Trend</h3>
          {!hasUsableData ? (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">Sample</span>
          ) : null}
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fill: "#64748B", fontSize: 12 }} />
              <YAxis tick={{ fill: "#64748B", fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#475569" strokeWidth={2} dot={{ r: 3, fill: "#475569" }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
