"use client";

import { useState, useTransition } from "react";

import { Button, ButtonLink, ErrorText, busyMark } from "@/components/system/ui";
import { sendVerificationEmail } from "@/lib/auth-client";

export function ConfirmEmailNotice({ email, returnTo }: { email: string; returnTo: string }) {
  const [pending, start] = useTransition();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resend = () => {
    setError(null);
    start(async () => {
      const { error: failed } = await sendVerificationEmail({ email, callbackURL: returnTo });
      if (failed) setError("We could not send that. Try again in a moment.");
      else setSent(true);
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {sent ? (
        <p role="status" className="text-sm text-ink-soft">Sent. Open the link in the email, then come back to this page.</p>
      ) : (
        <Button variant="primary" className="w-full" disabled={pending} onClick={resend}>
          Send the email again{busyMark(pending)}
        </Button>
      )}
      {error ? <ErrorText>{error}</ErrorText> : null}
      <ButtonLink href="/trips" className="w-full">Back to your trips</ButtonLink>
    </div>
  );
}
