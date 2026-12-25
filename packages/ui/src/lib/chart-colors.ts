export type Accent = "indigo" | "emerald" | "sky" | "amber" | "pink" | "violet";

// Raw hex values for chart libraries (Recharts / react-native-svg) that can't
// resolve CSS custom properties.
export const CHART: Record<Accent, string> = {
  indigo: "#6366f1",
  emerald: "#10b981",
  sky: "#0ea5e9",
  amber: "#f59e0b",
  pink: "#ec4899",
  violet: "#8b5cf6",
};

// Tailwind class pairs for icon chips / accent surfaces.
export const ACCENTS: Record<Accent, { fg: string; bg: string }> = {
  indigo: { fg: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-100 dark:bg-indigo-500/15" },
  emerald: { fg: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-100 dark:bg-emerald-500/15" },
  sky: { fg: "text-sky-600 dark:text-sky-400", bg: "bg-sky-100 dark:bg-sky-500/15" },
  amber: { fg: "text-amber-600 dark:text-amber-400", bg: "bg-amber-100 dark:bg-amber-500/15" },
  pink: { fg: "text-pink-600 dark:text-pink-400", bg: "bg-pink-100 dark:bg-pink-500/15" },
  violet: { fg: "text-violet-600 dark:text-violet-400", bg: "bg-violet-100 dark:bg-violet-500/15" },
};

