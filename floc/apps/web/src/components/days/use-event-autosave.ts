"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { useEventDraft } from "@/components/days/event-draft";
import { draftOfField, type EventDraft } from "@/lib/days/event-drafts";
import { flushOnClose, runEventSave, type EventSaveStatus } from "@/lib/days/event-save";

function titleOf(form: HTMLFormElement | null) {
  return (form?.elements.namedItem("title") as HTMLInputElement | null)?.value ?? "";
}

export function useEventAutosave({
  autosave,
  eventId,
  action,
  onSaved,
}: {
  autosave: boolean;
  eventId: number | undefined;
  action: (formData: FormData) => Promise<void>;
  onSaved?: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirty = useRef(false);
  const [status, setStatus] = useState<EventSaveStatus>("saved");
  const draft = useEventDraft(autosave ? eventId : undefined);
  const { drop, saving } = draft;

  const latest = useRef({ action, saving, drop });
  latest.current = { action, saving, drop };

  useEffect(() => {
    const form = formRef.current;
    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (!form || !autosave) return;
      if (flushOnClose({ dirty: dirty.current, title: titleOf(form) }) === "drop") {
        if (dirty.current) latest.current.drop();
        return;
      }
      dirty.current = false;
      const landed = latest.current.saving();
      void runEventSave(latest.current.action, new FormData(form)).then(landed);
    };
  }, [autosave]);

  const save = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    const form = formRef.current;
    if (!form || !dirty.current || !titleOf(form).trim()) return;
    dirty.current = false;
    form.requestSubmit();
  }, []);

  const saveSoon = useCallback(() => {
    if (!autosave) return;
    dirty.current = true;
    setStatus("waiting");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(save, 700);
  }, [autosave, save]);

  const changed = useCallback(
    (change: EventDraft) => {
      draft.change(change);
      saveSoon();
    },
    [draft, saveSoon],
  );

  const onFieldChange = useCallback(
    (event: ChangeEvent<HTMLFormElement>) => {
      const field = event.target;
      const change =
        field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement ? draftOfField(field.name, field.value) : null;
      if (change) draft.change(change);
      saveSoon();
    },
    [draft, saveSoon],
  );

  const onSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      setStatus("saving");
      const landed = latest.current.saving();
      const result = await runEventSave(latest.current.action, data);
      landed();
      if (result === "failed") dirty.current = true;
      setStatus(dirty.current ? (result === "failed" ? "failed" : "waiting") : result);
      if (result === "saved") onSaved?.();
    },
    [onSaved],
  );

  const retry = useCallback(() => {
    dirty.current = true;
    save();
  }, [save]);

  return {
    formRef,
    changed,
    status,
    retry,
    formProps: autosave ? { onSubmit, onChange: onFieldChange, onBlur: save } : { onSubmit },
  };
}
