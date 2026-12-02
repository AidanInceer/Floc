"use client";

import { useState, type FocusEvent, type KeyboardEvent } from "react";

import { DateCell, type DateCellProps } from "@/components/availability/date-cell";
import { WEEKDAY_LABELS, formatMonth, monthGrid, type IsoMonth } from "@floc/core/dates/availability";
import { markKey, weekJoins, type DayMark } from "@floc/core/dates/day-marks";
import { gridTarget, rovingStop } from "@/lib/keyboard-nav";

export type DayView = Omit<DateCellProps, "date" | "join" | "mark"> & { mark: DayMark };

export function MonthGrid({ month, view }: { month: IsoMonth; view: (date: string) => DayView }) {
  const [focused, setFocused] = useState<string | null>(null);
  const weeks = monthGrid(month);
  const views = new Map<string, DayView>();
  for (const date of weeks.flat()) if (date) views.set(date, view(date));
  const isLive = (date: string) => {
    const v = views.get(date);
    return v !== undefined && (v.press !== null || v.activate !== null);
  };
  const live = [...views.keys()].filter(isLive);
  const chosen = live.find((d) => views.get(d)!.selected) ?? live.find((d) => views.get(d)!.today) ?? null;
  const stop = rovingStop(live, chosen, focused);

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const date = (event.target as HTMLElement).dataset.date;
    if (date) setFocused(date);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = (event.target as HTMLElement).dataset.date;
    const to = from ? gridTarget(event.key, weeks, from, isLive) : null;
    if (!to) return;
    event.preventDefault();
    setFocused(to);
    event.currentTarget.querySelector<HTMLElement>(`[data-date="${to}"]`)?.focus();
  };

  return (
    <div
      className="grid touch-none grid-cols-7 gap-y-[3px]"
      role="grid"
      aria-label={formatMonth(month)}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
    >
      <div aria-hidden className="contents">
        {WEEKDAY_LABELS.map((l, i) => (
          <span key={i} className="pb-1 text-center font-mono text-[11px] text-ink-faint">
            {l}
          </span>
        ))}
      </div>
      {weeks.map((week, wi) => {
        const days = week.map((d) => (d ? views.get(d)! : null));
        const joins = weekJoins(days.map((v) => (v ? markKey(v.mark) : null)));
        return (
          <div key={wi} role="row" className="contents">
            {week.map((date, di) =>
              date ? (
                <DateCell key={date} date={date} join={joins[di]} {...days[di]!} tabIndex={date === stop ? 0 : -1} />
              ) : (
                <span key={`pad-${wi}-${di}`} aria-hidden />
              ),
            )}
          </div>
        );
      })}
    </div>
  );
}
