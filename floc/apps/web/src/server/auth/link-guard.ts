import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { account, oauthAccessToken, oauthConsent, oauthRefreshToken, pushToken, session, user } from "@/db/schema";
import { kickFromTripNotes } from "@/server/notes/live/live-kick";

export async function dropUnprovenPassword(userId: string, providerId: string): Promise<void> {
  if (providerId === "credential") return;

  const owner = await db
    .select({ emailVerified: user.emailVerified })
    .from(user)
    .where(eq(user.id, userId))
    .get();
  if (!owner || owner.emailVerified) return;

  await db.transaction(async (tx) => {
    await tx
      .delete(account)
      .where(and(eq(account.userId, userId), eq(account.providerId, "credential")));
    await tx.delete(session).where(eq(session.userId, userId));
    await tx.delete(oauthAccessToken).where(eq(oauthAccessToken.userId, userId));
    await tx.delete(oauthRefreshToken).where(eq(oauthRefreshToken.userId, userId));
    await tx.delete(oauthConsent).where(eq(oauthConsent.userId, userId));
    await tx.delete(pushToken).where(eq(pushToken.userId, userId));
  });
  kickFromTripNotes(null, userId);
}
