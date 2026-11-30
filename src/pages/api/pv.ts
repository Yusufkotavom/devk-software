import type { APIRoute } from "astro";
import { incView } from "../../lib/views";

// Fire-and-forget page-view counter. Called by ViewCount.astro via fetch
// keepalive once per session per path. Returns the new total.
export const prerender = false;

export const POST: APIRoute = async ({ request, url }) => {
	const target = url.searchParams.get("p");
	const path = target ?? "/";
	// Only count same-site pathnames.
	if (typeof path !== "string" || !path.startsWith("/")) {
		return new Response(JSON.stringify({ ok: false }), {
			status: 400,
			headers: { "content-type": "application/json" },
		});
	}
	const views = await incView(path);
	return new Response(JSON.stringify({ ok: true, views }), {
		status: 200,
		headers: { "content-type": "application/json", "cache-control": "no-store" },
	});
};

// Some clients/proxies may probe with GET; keep it non-mutating.
export const GET: APIRoute = async () =>
	new Response(JSON.stringify({ ok: true }), {
		status: 200,
		headers: { "content-type": "application/json" },
	});
