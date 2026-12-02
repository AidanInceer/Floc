import { applyAppStoreNotification } from "@/server/billing/store/store-notifications";

import { readCappedJson, tooLarge, WEBHOOK_BODY_BYTES } from "@/server/http/request-body";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<Response> {
  const { tooLarge: oversized, json: body } = await readCappedJson(request, WEBHOOK_BODY_BYTES);
  if (oversized) return tooLarge();
  return new Response(null, { status: await applyAppStoreNotification(body) });
}
