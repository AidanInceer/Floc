import "server-only";

import { and, eq, gte, inArray, isNull, lt, max, or } from "drizzle-orm";

import { addDays, type IsoDate } from "@floc/core/dates/dates";
import { START_TRIP_HREF } from "@floc/core/notifications/notification-href";
import { NEXT_TRIP_AFTER_DAYS, nextTripDue } from "@floc/core/notifications/reminders";
import { db } from "@/db";
import { trip, tripMembership, userNotificationSettings } from "@/db/schema";
import { bounded, LIMITS } from "@/server/limits";
import { remind } from "@/server/notifications/remind";

async function candidates(day: IsoDate) {
  const ends = Object.values(NEXT_TRIP_AFTER_DAYS).map((days) => addDays(day, -days));
  const rows = await db
    .select({ userId: tripMembership.userId, tripId: trip.id, endDate: trip.endDate, on: userNotificationSettings.notifyNextTrip })
    .from(tripMembership)
    .innerJoin(trip, eq(trip.id, tripMembership.tripId))
    .leftJoin(userNotificationSettings, eq(userNotificationSettings.userId, tripMembership.userId))
    .where(and(isNull(tripMembership.deletedAt), isNull(trip.deletedAt), inArray(trip.endDate, ends)))
    .orderBy(trip.id)
    .limit(LIMITS.reminderCandidates)
    .all();
  bounded(rows, "reminderCandidates", "next-trip");
  const first = new Map<string, { tripId: number; endDate: IsoDate }>();
  for (const r of rows) {
    if (r.on !== false && r.endDate && !first.has(r.userId)) first.set(r.userId, { tripId: r.tripId, endDate: r.endDate });
  }
  return first;
}

const liveFor = (userIds: string[]) =>
  and(inArray(tripMembership.userId, userIds), isNull(tripMembership.deletedAt), isNull(trip.deletedAt));

async function lastFinishedEnds(userIds: string[], day: IsoDate): Promise<Map<string, IsoDate | null>> {
  const rows = await db
    .select({ userId: tripMembership.userId, end: max(trip.endDate) })
    .from(tripMembership)
    .innerJoin(trip, eq(trip.id, tripMembership.tripId))
    .where(and(liveFor(userIds), lt(trip.endDate, day)))
    .groupBy(tripMembership.userId)
    .limit(userIds.length)
    .all();
  return new Map(rows.map((r) => [r.userId, r.end]));
}

async function withTripAhead(userIds: string[], day: IsoDate): Promise<Set<string>> {
  const rows = await db
    .selectDistinct({ userId: tripMembership.userId })
    .from(tripMembership)
    .innerJoin(trip, eq(trip.id, tripMembership.tripId))
    .where(and(liveFor(userIds), isNull(trip.archivedAt), or(isNull(trip.endDate), gte(trip.endDate, day))))
    .limit(userIds.length)
    .all();
  return new Set(rows.map((r) => r.userId));
}

export async function sendNextTripPrompts(day: IsoDate): Promise<number> {
  const asked = await candidates(day);
  const userIds = [...asked.keys()];
  if (userIds.length === 0) return 0;
  const [lastEnds, ahead] = await Promise.all([lastFinishedEnds(userIds, day), withTripAhead(userIds, day)]);
  let sent = 0;
  for (const [userId, anchor] of asked) {
    const kind = nextTripDue(anchor.endDate, day);
    if (!kind || lastEnds.get(userId) !== anchor.endDate || ahead.has(userId)) continue;
    const target = { userId, detail: null };
    if (await remind({ kind, keyTripId: anchor.tripId, tripId: null, href: START_TRIP_HREF, target })) sent += 1;
  }
  return sent;
}
