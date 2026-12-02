import type { DayEventType, TransportType } from "@floc/core/vocabulary";

export type EventDraftFields = {
  type: DayEventType;
  title: string;
  time: string | null;
  allDay: boolean;
  note: string | null;
};

export type KeptFields = {
  transportType: TransportType | null;
  endTime: string | null;
};

export function eventInput(draft: EventDraftFields, existing?: KeptFields) {
  return {
    type: draft.type,
    title: draft.title,
    transportType: existing?.transportType ?? null,
    time: draft.time,
    endTime: existing?.endTime ?? null,
    allDay: draft.allDay,
    note: draft.note,
  };
}
