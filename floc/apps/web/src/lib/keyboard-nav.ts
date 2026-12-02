export type NavAxis = "vertical" | "both";

const PREV: Record<NavAxis, string[]> = {
  vertical: ["ArrowUp"],
  both: ["ArrowUp", "ArrowLeft"],
};
const NEXT: Record<NavAxis, string[]> = {
  vertical: ["ArrowDown"],
  both: ["ArrowDown", "ArrowRight"],
};

export function stepIndex(key: string, index: number, count: number, axis: NavAxis = "both"): number | null {
  if (count <= 0) return null;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (PREV[axis].includes(key)) return (index - 1 + count) % count;
  if (NEXT[axis].includes(key)) return (index + 1) % count;
  return null;
}

export function rovingStop<T>(items: readonly T[], chosen: T | null, wanted: T | null): T | null {
  if (wanted !== null && items.includes(wanted)) return wanted;
  if (chosen !== null && items.includes(chosen)) return chosen;
  return items[0] ?? null;
}

const GRID_STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

export function gridTarget(
  key: string,
  weeks: readonly (readonly (string | null)[])[],
  from: string,
  isLive: (date: string) => boolean,
): string | null {
  const days = weeks.flat().filter((d): d is string => d !== null);
  const at = days.indexOf(from);
  if (at < 0) return null;
  if (key === "Home" || key === "End") {
    const row = weeks.find((week) => week.includes(from))!;
    const live = row.filter((d): d is string => d !== null && isLive(d));
    return (key === "Home" ? live[0] : live[live.length - 1]) ?? null;
  }
  const step = GRID_STEP[key];
  if (!step) return null;
  for (let i = at + step; i >= 0 && i < days.length; i += step) {
    if (isLive(days[i])) return days[i];
  }
  return null;
}
