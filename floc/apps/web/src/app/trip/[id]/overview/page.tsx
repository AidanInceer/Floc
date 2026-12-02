import { Suspense } from "react";

import { requireTripAccess } from "@/server/access";
import { listDocuments } from "@/server/documents/documents";
import { documentsEnabled } from "@/server/documents/document-store";
import { readTripDays } from "@/server/itinerary/trip-days";
import { listAvailability } from "@/server/itinerary/availability";
import { listIdeas } from "@/server/ideas/ideas-read";
import { listInviteesByAnswer } from "@/server/trips/invites";
import { listExpenses, listSettlements, listSplits } from "@/server/money/money";
import { welcomeView } from "@/server/auth/welcome/welcome-view";
import { homeCurrenciesFor } from "@/server/auth/profile";
import { absoluteUrl } from "@/server/auth/email";
import { friendStatesFor } from "@/server/social/friends";
import { yourPosition } from "@floc/core/money/position";
import { settleUpFrom } from "@/server/money/settle-up";
import { tripStateFor } from "@floc/core/trip/trip-state";
import { readTripColor, tripPastel } from "@floc/core/trip/trip-color";
import { readTripMark } from "@floc/core/trip/mark/trip-mark";
import { readTags } from "@floc/core/trip/tags";
import { markedUserIds } from "@floc/core/dates/availability";
import { hasEnded, nightsBetween, today } from "@floc/core/dates/dates";
import { tripLegs } from "@floc/core/trip/overview/legs";
import { ideasStartOpen } from "@floc/core/trip/ideas";
import { overviewRoute } from "@floc/core/trip/overview/route";
import { recapShows } from "@floc/core/trip/overview/recap";
import { IdeasBox } from "@/components/trip/ideas/ideas-box";
import { IdeasRow } from "@/components/trip/ideas/ideas-row";
import { IdeasWaiting } from "@/components/trip/ideas/ideas-waiting";
import { OverviewCard } from "@/components/trip/overview/overview-card";
import { OverviewFiles } from "@/components/trip/overview/overview-files";
import { shortPlace } from "@floc/core/itinerary/names/place-name";
import { PhotosPlaceholder } from "@/components/trip/overview/media/photos-placeholder";
import { groupMedia } from "@floc/core/media/media";
import { mediaPlaceIds } from "@/server/media/media-rows";
import { readMediaView } from "@/server/media/media-view";
import { BookingsCard } from "@/components/trip/overview/stops/bookings-card";
import { OverviewStops } from "@/components/trip/overview/stops/overview-stops";
import { OverviewMap } from "@/components/trip/overview/overview-map";
import { googleMapsConfig } from "@/lib/maps/google-maps-config";
import { legRoutes } from "@/server/maps/leg-routes";
import { TripArrival } from "@/components/trip/overview/trip-arrival";
import { ToDoBanner } from "@/components/trip/overview/to-do-banner";
import { RecapFoot } from "@/components/trip/overview/recap/recap-foot";
import { readPacking, toDoFor } from "./to-do-for";
import { PanelPlaceholder, StreamedEstimate, StreamedGroup, StreamedPhotos } from "./streamed";
import { canUseFeature } from "@/server/billing/entitlements";
import { readEstimate } from "@/server/money/estimate/estimate-view";
import { WelcomeModal } from "@/components/onboarding/welcome/welcome-modal";
import { mintShareToken } from "@/server/trips/invite-link";
import { nudgeTargetsFor } from "@/server/trips/nudges";
import { NUDGE_TASKS } from "@floc/core/trip/nudge/nudge";
import { readPlanNote } from "@/server/notifications/plan-note";

export const metadata = { title: "Overview" };

function noteFrom(viewerId: string, tripId: number, change: string | string[] | undefined) {
  const id = typeof change === "string" ? Number(change) : Number.NaN;
  return Number.isSafeInteger(id) && id > 0 ? readPlanNote(viewerId, tripId, id) : null;
}

function streamedPhotos(
  access: Parameters<typeof readMediaView>[0],
  legs: { placeId: number; no: number; placeName: string }[],
  held: { placeId: number | null }[],
) {
  const stops = legs.map((leg) => ({ placeId: leg.placeId, no: leg.no, name: shortPlace(leg.placeName) }));
  return (
    <Suspense fallback={<PhotosPlaceholder groups={groupMedia(held, stops)} />}>
      <StreamedPhotos tripId={access.trip.id} view={readMediaView(access, stops)} />
    </Suspense>
  );
}

export default async function OverviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ change?: string | string[] }>;
}) {
  const [{ id }, { change }] = await Promise.all([params, searchParams]);
  const access = await requireTripAccess(id, `/trip/${id}/overview`);
  const { trip, members, isAdmin, viewer } = access;
  const tripId = trip.id;
  const files = documentsEnabled();

  const groupExtras = Promise.all([
    friendStatesFor(viewer.id, members.map((m) => m.userId)),
    listInviteesByAnswer(tripId),
  ]).then(([friendStates, invitees]) => ({
    friendStates,
    pendingInvitees: invitees.pending,
    declinedInvitees: invitees.declined,
  }));

  const now = today();
  const note = await noteFrom(viewer.id, tripId, change);
  const [availabilityRows, expenseRows, tripDays, splitRows, settlementRows, welcome, ideas, docs, homes, packing, heldPhotos] =
    await Promise.all([
      listAvailability(tripId),
      listExpenses(tripId),
      readTripDays(tripId),
      listSplits(tripId),
      listSettlements(tripId),
      welcomeView(viewer, members.filter((m) => m.userId !== viewer.id).map((m) => ({ id: m.userId, name: m.name })), trip.createdBy !== viewer.id ? trip.name : null),
      listIdeas(tripId, viewer.id),
      files ? listDocuments(tripId, viewer.id) : Promise.resolve([]),
      homeCurrenciesFor([...new Set([viewer.id, ...members.map((m) => m.userId)])]),
      readPacking(tripId, viewer.id),
      files ? mediaPlaceIds(tripId) : Promise.resolve([]),
    ]);

  const { days: dayRows, routeDays, transport } = tripDays;
  const { unresolved } = tripStateFor({
    trip,
    members,
    viewerId: viewer.id,
    viewerIsAdmin: isAdmin,
    availabilityUserIds: availabilityRows.map((r) => r.userId),
    days: dayRows,
    expenses: expenseRows,
    splits: splitRows,
    settlements: settlementRows,
  });

  const modes = new Map([...transport].map(([dayId, t]) => [dayId, t.mode]));
  const { legs, wholeTrip } = tripLegs({ days: routeDays, modes, files: docs, tripEnd: trip.endDate });
  const route = overviewRoute({ legs, days: routeDays, hops: transport });
  const google = googleMapsConfig();
  const photos = files ? streamedPhotos(access, legs, heldPhotos) : null;
  const estimate = canUseFeature("money.estimate", viewer.id).then((pro) =>
    pro ? readEstimate(trip, viewer.id, { expenses: expenseRows, splits: splitRows, days: routeDays }) : null,
  );
  const settle = await settleUpFrom({ ledger: { expenses: expenseRows, splits: splitRows, settlements: settlementRows }, viewerId: viewer.id, homes });
  const position = expenseRows.length === 0 ? null : yourPosition(settle.rows, viewer.id);
  const color = readTripColor(trip.colorKey);
  const tone = tripPastel(color, tripId);
  const ideasOpen = ideasStartOpen({ startDate: trip.startDate, endDate: trip.endDate, days: routeDays });
  const marked = markedUserIds(availabilityRows);
  const nudges = await nudgeTargetsFor(access, NUDGE_TASKS, {
    markedUserIds: marked,
    owedBy: settle.rows.filter((r) => r.payee === viewer.id).map((r) => r.payer),
  });
  const toDo = toDoFor({
    trip,
    today: now,
    viewerId: viewer.id,
    members: members.map((m) => ({ userId: m.userId, name: m.name })),
    markedUserIds: marked,
    ideas,
    settle: settle.rows,
    legs,
    nudges,
  }, packing);

  return (
    <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-7 px-4 pb-20 pt-6 sm:px-6">
      <ToDoBanner tripId={tripId} list={toDo} />
      <section className="rounded-md bg-sheet shadow-raised ring-1 ring-rule">
        <TripArrival href={`/trip/${tripId}/overview`} />
        <div data-overview-band className="relative grid rounded-t-md bg-sheet-2 lg:min-h-[34rem] lg:grid-cols-[minmax(0,1fr)_23.5rem]">
          <OverviewMap
            route={route}
            tone={tone}
            google={google}
            lines={google ? legRoutes(route) : null}
          />
          <div data-overview-card className="relative z-10 bg-sheet lg:col-start-2 lg:m-5 lg:self-start lg:rounded-md lg:shadow-lifted lg:ring-1 lg:ring-rule">
            <OverviewCard
              trip={{
                id: tripId,
                name: trip.name,
                startDate: trip.startDate,
                endDate: trip.endDate,
                archived: Boolean(trip.archivedAt),
                color,
                tone,
                mark: readTripMark(trip.mark),
                tags: readTags(trip.tags),
                nights: trip.startDate && trip.endDate ? nightsBetween(trip.startDate, trip.endDate) : 0,
              }}
              position={position}
              estimate={
                <Suspense fallback={null}>
                  <StreamedEstimate tripId={tripId} estimate={estimate} />
                </Suspense>
              }
              ideas={ideasOpen ? null : <IdeasRow ideas={ideas} />}
              recap={recapShows(trip.endDate, now) ? (
                <RecapFoot
                  tripId={tripId}
                  tripName={trip.name}
                  me={viewer.name}
                  others={members.filter((m) => m.userId !== viewer.id).map((m) => ({ id: m.userId, name: m.name }))}
                />
              ) : null}
            />
          </div>
        </div>
        <div className="flex items-center gap-x-7 gap-y-3 rounded-b-md border-t border-rule px-3 py-2.5 max-md:flex-col max-md:items-stretch">
          <Suspense fallback={<PanelPlaceholder />}>
            <StreamedGroup
              tripId={tripId}
              viewerId={viewer.id}
              members={members}
              isAdmin={isAdmin}
              inviteUrl={absoluteUrl(`/invite/${mintShareToken(trip.inviteToken)}`)}
              needDates={new Set(unresolved.availability.map((m) => m.userId))}
              extras={groupExtras}
            />
          </Suspense>
          {files ? <OverviewFiles tripId={tripId} files={docs} /> : null}
        </div>
      </section>

      <IdeasBox
        tripId={tripId}
        ideas={ideas}
        days={routeDays.map((d) => ({ id: d.dayId, date: d.date, place: d.placeName }))}
        startOpen={ideasOpen}
        waiting={<IdeasWaiting tripId={tripId} unvoted={nudges.ideas} />}
      />


      <OverviewStops
        tripId={tripId}
        legs={legs}
        events={new Map(dayRows.map((d) => [d.id, d.events]))}
        bookings={files && !hasEnded(trip.endDate) ? <BookingsCard tripId={tripId} legs={legs} wholeTrip={wholeTrip} /> : null}
        photos={photos}
        note={note}
      />

      {welcome ? <WelcomeModal {...welcome} /> : null}
    </div>
  );
}
