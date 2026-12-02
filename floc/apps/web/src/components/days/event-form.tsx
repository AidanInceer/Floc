"use client";

import { useState, type ComponentProps } from "react";

import { EventHead, EventWhen } from "@/components/days/event-sheet/event-head";
import { EventTypeTiles } from "@/components/days/event-sheet/event-type-tiles";
import { useEventAutosave } from "@/components/days/use-event-autosave";
import { PlacePicker } from "@/components/social/place-picker";
import { DialogClose } from "@/components/system/dialog";
import { Button, buttonClass, busyMark, cx, panelBandClass, panelFieldClass, panelTitleClass } from "@/components/system/ui";
import type { DayEventType, TransportType } from "@/db/schema";
import { saveStatusLabel, type EventSaveStatus } from "@/lib/days/event-save";
import { TEXT_CAPS } from "@floc/core/text/text";

export type PlaceSearch = ComponentProps<typeof PlacePicker>["search"];

export type EventFormDefaults = {
  dayId: number;
  eventId?: number;
  type?: DayEventType;
  transportType?: TransportType | null;
  time?: string | null;
  endTime?: string | null;
  allDay?: boolean;
  title?: string | null;
  note?: string | null;
  placeName?: string | null;
};


export function EventForm({
  action,
  searchPlaces,
  defaults,
  dateLabel,
  autosave = false,
  onSaved,
}: {
  action: (formData: FormData) => Promise<void>;
  searchPlaces: PlaceSearch;
  defaults: EventFormDefaults;
  dateLabel: string;
  autosave?: boolean;
  onSaved?: () => void;
}) {
  const [type, setType] = useState<DayEventType>(defaults.type ?? "activity");
  const [how, setHow] = useState<TransportType | null>(defaults.transportType ?? null);
  const [allDay, setAllDay] = useState(defaults.allDay ?? false);
  const [title, setTitle] = useState(defaults.title ?? "");
  const { formRef, changed, formProps, status, retry } = useEventAutosave({ autosave, eventId: defaults.eventId, action, onSaved });

  const pickType = (next: DayEventType) => {
    setType(next);
    if (next !== "transport") setHow(null);
    changed({ type: next, transportType: next === "transport" ? how : null });
  };

  return (
    <form ref={formRef} {...formProps}>
      <input type="hidden" name="dayId" value={defaults.dayId} />
      {defaults.eventId ? <input type="hidden" name="eventId" value={defaults.eventId} /> : null}
      <EventHead
        dateLabel={dateLabel}
        type={type}
        how={how}
        title={title}
        onTitle={setTitle}
        aside={autosave ? <SaveStatus status={status} onRetry={retry} /> : null}
        autoFocus={!autosave}
        when={
          <EventWhen
            time={defaults.time}
            endTime={defaults.endTime}
            allDay={allDay}
            onAllDay={() => { setAllDay(!allDay); changed({ allDay: !allDay }); }}
          />
        }
      />
      <div className="px-5 py-4 max-sm:px-4">
        <EventTypeTiles type={type} how={how} onType={pickType} onHow={(next) => { setHow(next); changed({ transportType: next }); }} />
      </div>
      <div className={panelBandClass}>
        <PlacePicker
          name="place"
          look="panel"
          defaultName={defaults.placeName ?? ""}
          search={searchPlaces}
          onSelect={autosave ? (picked) => { if (picked.providerId) changed({}); } : undefined}
        />
      </div>
      <label className={cx("block", panelBandClass)}>
        <span className={cx(panelTitleClass, "mb-2")}>Notes</span>
        <textarea name="note" rows={2} maxLength={TEXT_CAPS.eventNote} defaultValue={defaults.note ?? ""} className={cx(panelFieldClass, "min-h-16 resize-y")} />
      </label>
      {autosave ? null : <EventFooter status={status} canSave={Boolean(title.trim())} label={defaults.eventId ? "Save event" : "Add event"} />}
    </form>
  );
}

function EventFooter({ status, canSave, label }: { status: EventSaveStatus; canSave: boolean; label: string }) {
  const busy = status === "saving";
  return (
    <footer className="flex items-center justify-end gap-2 border-t border-rule px-5 py-3 max-sm:px-4">
      {status === "failed" ? <span role="alert" className="mr-auto text-[13px] text-red">Could not save. Try again.</span> : null}
      <DialogClose className={buttonClass("secondary")}>Cancel</DialogClose>
      <Button type="submit" variant="primary" disabled={!canSave || busy} aria-busy={busy || undefined}>
        {label}
        {busyMark(busy)}
      </Button>
    </footer>
  );
}

function SaveStatus({ status, onRetry }: { status: EventSaveStatus; onRetry: () => void }) {
  return (
    <span className="opacity-75" role="status" aria-live="polite">
      {saveStatusLabel(status)}
      {status === "failed" ? (
        <>
          {" "}
          <button type="button" onClick={onRetry} className="underline">
            Retry
          </button>
        </>
      ) : null}
    </span>
  );
}
