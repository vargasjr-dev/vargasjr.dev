import { NextResponse } from "next/server";

import catalog from "@/content/plugin-catalog.json";

/**
 * GET /v1/plugins — the installable plugin catalog.
 *
 * The local CLI's catalog client (`plugin-catalog-cloud.ts`) fetches exactly
 * this URL from the cloud origin with no credentials, so the route is public
 * and cacheable: the catalog is curated repo metadata, not per-workspace
 * data. Rows follow the flattened platform shape the client validates
 * (`name`/`repo`/`ref` + optional descriptors); rows without an installable
 * git source are deliberately not served, since the client skips them.
 *
 * Lives beside the /v1 catch-all (which proxies everything else to the
 * embedded assistant's authenticated gateway) — the specific segment wins,
 * so catalog reads never require pairing.
 */
export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  return NextResponse.json(catalog, {
    headers: {
      "Cache-Control":
        "public, max-age=0, s-maxage=300, stale-while-revalidate=86400",
    },
  });
}
