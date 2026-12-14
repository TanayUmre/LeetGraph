import type { IncomingMessage, ServerResponse } from "node:http";
import { CardError, options } from "../src/options.js";
import { profile } from "../src/leetcode.js";
import { render, errorCard } from "../src/render.js";
export default async function card(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Security-Policy", "default-src 'none'; img-src data:");
  try {
    if (!["GET", "HEAD"].includes(req.method ?? "")) {
      res.setHeader("Allow", "GET, HEAD");
      throw new CardError(405, "Use GET or HEAD.");
    }
    const o = options(new URLSearchParams(req.url?.split(/\?(.*)/s)[1]));
    const body = render(await profile(o.username, o.hide.has("hide_avatar")), o);
    res.setHeader(
      "Cache-Control",
      "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    );
    res.end(body);
  } catch (e) {
    const err = e instanceof CardError ? e : new CardError(500, "Unable to generate this card.");
    res.statusCode = err.status;
    res.setHeader("Cache-Control", "no-store");
    res.end(errorCard(err.message));
  }
}
