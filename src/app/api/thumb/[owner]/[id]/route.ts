import type { NextRequest } from "next/server";
import { fetchThumbnail, isValidRecipeId } from "@/lib/recipes/thumb";

/** A recipe's sample image never changes, so browsers and CDNs can keep it for a long time. */
const BROWSER_MAX_AGE = 60 * 60 * 24; // 1 day
const CDN_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const STALE_WHILE_REVALIDATE = 60 * 60 * 24 * 7;

/**
 * Proxies a recipe's sample image. Official image URLs are signed and expire
 * after about an hour, so they can't be stored with the scraped data or handed
 * to the browser directly.
 */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/thumb/[owner]/[id]">) {
  const { owner, id } = await ctx.params;
  if (!isValidRecipeId(owner) || !isValidRecipeId(id)) {
    return Response.json({ success: false, error: "Invalid recipe id" }, { status: 400 });
  }

  const image = await fetchThumbnail(owner, id);
  if (!image) {
    return Response.json(
      { success: false, error: "Sample image unavailable" },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  return new Response(image.body, {
    headers: {
      "Content-Type": image.contentType,
      "Content-Length": String(image.body.byteLength),
      "Cache-Control": `public, max-age=${BROWSER_MAX_AGE}, s-maxage=${CDN_MAX_AGE}, stale-while-revalidate=${STALE_WHILE_REVALIDATE}`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
