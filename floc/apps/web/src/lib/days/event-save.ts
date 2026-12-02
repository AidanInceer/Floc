export type EventSaveStatus = "saved" | "waiting" | "saving" | "failed";

export async function runEventSave(
  action: (formData: FormData) => Promise<void>,
  formData: FormData,
): Promise<"saved" | "failed"> {
  try {
    await action(formData);
    return "saved";
  } catch {
    return "failed";
  }
}

export function flushOnClose({ dirty, title }: { dirty: boolean; title: string }): "save" | "drop" {
  return dirty && title.trim() ? "save" : "drop";
}

const LABELS: Record<EventSaveStatus, string> = {
  saved: "Saved",
  waiting: "Unsaved",
  saving: "Saving…",
  failed: "Not saved",
};

export function saveStatusLabel(status: EventSaveStatus): string {
  return LABELS[status];
}
