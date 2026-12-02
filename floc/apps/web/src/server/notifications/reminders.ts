import "server-only";

import { and, eq, inArray, isNull, type SQL } from "drizzle-orm";

import { addDays } from "@floc/core/dates/dates";
import { paidIn } from "@floc/core/money/group-settle";
import { formatMoney } from "@floc/core/money/money";
import { tripHref } from "@floc/core/notifications/notification-href";
import { STILL_OWE_AFTER_DAYS, isStillOwe, reminderDay, remindersDue } from "@floc/core/notifications/reminders";
import type { ReminderKind } from "@floc/core/notifications/rules";
import { db } from "@/db";
import { trip, tripMembership, userNotificationSettings } from "@/db/schema";
import { LIMITS } from "@/server/limits";
import { listExpenses, listSettlements, listSplits, namesForUsers } from "@/server/money/money";
import { settleUpFrom } from "@/server/money/settle-up";
import { sendNextTripPrompts } from "@/server/notifications/next-trip";
import { remind, type Reminder, type Target } from "@/server/notifications/remind";

const liveTripsWhere = (dated: SQL) =>
  db
    .select({ id: trip.id, startDate: trip.startDate, endDate: trip.endDate })
    .from(trip)
    .where(and(isNull(trip.deletedAt), isNull(trip.archivedAt), dated))
    .all();

async function datedTrips(day: string) {
  const lastYear = `${Number(day.slice(0, 4)) - 1}${day.slice(4)}`;
  const owedEnds = Object.values(STILL_OWE_AFTER_DAYS).map((days) => addDays(day, -days));
  const [starting, ending] = await Promise.all([
    liveTripsWhere(inArray(trip.startDate, [addDays(day, 7), day, lastYear])),
    liveTripsWhere(inArray(trip.endDate, owedEnds)),
  ]);
  const byId = new Map([...starting, ...ending].map((t) => [t.id, t]));
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

async function listeners(tripIds: number[]): Promise<Map<number, Set<string>>> {
  const rows = await db
    .select({ tripId: tripMembership.tripId, userId: tripMembership.userId, on: userNotificationSettings.notifyReminders })
    .from(tripMembership)
    .leftJoin(userNotificationSettings, eq(userNotificationSettings.userId, tripMembership.userId))
    .where(and(inArray(tripMembership.tripId, tripIds), isNull(tripMembership.deletedAt)))
    .limit(tripIds.length * LIMITS.members)
    .all();
  const byTrip = new Map<number, Set<string>>(tripIds.map((id) => [id, new Set()]));
  for (const r of rows) if (r.on !== false) byTrip.get(r.tripId)?.add(r.userId);
  return byTrip;
}

async function debtors(tripId: number): Promise<Target[]> {
  const [expenses, splits, settlements] = await Promise.all([
    listExpenses(tripId),
    listSplits(tripId),
    listSettlements(tripId),
  ]);
  if (expenses.length === 0) return [];
  const { rows } = await settleUpFrom({ ledger: { expenses, splits, settlements }, viewerId: expenses[0].paidBy });
  const names = new Map((await namesForUsers([...new Set(rows.map((r) => r.payee))])).map((n) => [n.id, n.name]));
  const owed = new Map<string, string[]>();
  for (const row of rows) {
    const paid = paidIn(row);
    owed.set(row.payer, [...(owed.get(row.payer) ?? []), `${names.get(row.payee) ?? "someone"} ${formatMoney(paid.amountMinor, paid.currency)}`]);
  }
  return [...owed].map(([userId, parts]) => ({ userId, detail: parts.join(", ") }));
}

const tripReminder = (kind: ReminderKind, tripId: number, target: Target): Reminder => ({
  kind,
  keyTripId: tripId,
  tripId,
  href: tripHref(tripId, isStillOwe(kind) ? "money" : "overview"),
  target,
});

export async function sendDueReminders(now = new Date()): Promise<number> {
  const day = reminderDay(now);
  if (!day) return 0;

  const due = (await datedTrips(day)).flatMap((t) => {
    const kinds = remindersDue(t, day);
    return kinds.length === 0 ? [] : [{ id: t.id, kinds }];
  });
  if (due.length === 0) return sendNextTripPrompts(day);
  const listening = await listeners(due.map((t) => t.id));

  let sent = 0;
  for (const t of due) {
    const members = listening.get(t.id) ?? new Set<string>();
    const owing = t.kinds.some(isStillOwe) ? await debtors(t.id) : [];
    for (const kind of t.kinds) {
      const targets = isStillOwe(kind) ? owing : [...members].map((userId) => ({ userId, detail: null }));
      for (const target of targets.filter((x) => members.has(x.userId))) {
        if (await remind(tripReminder(kind, t.id, target))) sent += 1;
      }
    }
  }
  return sent + (await sendNextTripPrompts(day));
}
