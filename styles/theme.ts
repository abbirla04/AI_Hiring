export const theme = {
  colors: {
    primary: "bg-slate-900 text-white",
    secondary: "bg-slate-100 text-slate-900",
    border: "border-gray-200",
    muted: "text-gray-500",
  },
  button: {
    primary:
      "bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed",
    secondary:
      "bg-white border border-gray-200 text-slate-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed",
  },
  card: "bg-white rounded-2xl shadow-sm border border-gray-200",
} as const;
