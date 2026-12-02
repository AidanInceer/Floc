"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";

import { stepIndex } from "@/lib/keyboard-nav";

import { cx, segmentTrack, trackSegmentClass } from "./ui";

type Box = { left: number; top: number; width: number; height: number; slide: boolean };

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const CHOSEN = '[aria-pressed="true"], [aria-selected="true"], [aria-checked="true"], [aria-current], label:has(:checked)';
const same = (a: Box | null, b: Box | null) =>
  a?.left === b?.left && a?.top === b?.top && a?.width === b?.width && a?.height === b?.height;

export function SegmentTrack({ as: Tag = "div", className, children, ...props }: ComponentProps<"div"> & { as?: "div" | "nav" }) {
  const track = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const pressed = useRef(false);
  const chosen = useRef<HTMLElement | null>(null);

  const measure = useCallback(() => {
    const el = track.current?.querySelector<HTMLElement>(CHOSEN) ?? null;
    const slide = chosen.current !== null && el !== chosen.current;
    chosen.current = el;
    const next = el ? { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight, slide } : null;
    setBox((was) => (same(was, next) ? was : next));
  }, []);

  useIsoLayoutEffect(measure);

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const resized = new ResizeObserver(measure);
    resized.observe(node);
    node.addEventListener("change", measure);
    return () => {
      resized.disconnect();
      node.removeEventListener("change", measure);
    };
  }, [measure]);

  return (
    <Tag
      ref={track}
      {...props}
      onMouseDown={(event) => {
        pressed.current = (event.target as HTMLElement).closest("label") !== null;
        if (pressed.current) event.preventDefault();
      }}
      onClick={(event) => {
        if (!pressed.current || !(event.target instanceof HTMLInputElement)) return;
        pressed.current = false;
        event.target.blur();
      }}
      data-thumb={box ? "" : undefined}
      className={cx(segmentTrack, "group/track relative", className)}
    >
      {box ? (
        <span
          aria-hidden
          className={cx(
            "pointer-events-none absolute left-0 top-0 rounded-sm bg-sheet shadow-card",
            box.slide && "transition-[transform,width,height] duration-220 ease-(--ease) motion-reduce:transition-none",
          )}
          style={{ width: box.width, height: box.height, transform: `translate(${box.left}px, ${box.top}px)` }}
        />
      ) : null}
      {children}
    </Tag>
  );
}

export function PillToggle<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
  className?: string;
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const radios = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[role=radio]"));
    const next = stepIndex(event.key, radios.indexOf(event.target as HTMLElement), radios.length);
    if (next === null || !radios.includes(event.target as HTMLElement)) return;
    event.preventDefault();
    onChange(options[next].value);
    radios[next].focus();
  };
  return (
    <SegmentTrack
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cx("flex w-full items-center gap-1", className)}
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={opt.value === value}
          tabIndex={opt.value === value ? 0 : -1}
          onClick={() => onChange(opt.value)}
          className={cx(trackSegmentClass(opt.value === value), "flex-1 whitespace-nowrap px-4 py-1.5 text-sm")}
        >
          {opt.label}
        </button>
      ))}
    </SegmentTrack>
  );
}
