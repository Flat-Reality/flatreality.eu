import { createClient } from "npm:@supabase/supabase-js@2.115.0";
import { newsletterEmail, site, type Article } from "./email.ts";

const root = Deno.env.get("SUPABASE_URL")!;
const db = createClient(root, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const endpoint = `${root}/functions/v1/channel-newsletter`;
const subscribers = "channel_newsletter_subscribers";
const from = "Flat Reality Channel <channel@flatreality.eu>";
const origins = new Set([site, "https://www.flatreality.eu", "http://localhost:5173", "http://127.0.0.1:5173"]);
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const emailPattern = /^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/;
type Delivery = { article_id: string; subscriber_id: string; article: Article; email: string; locale: string; token: string };

function headers(req: Request) {
  const origin = req.headers.get("Origin") ?? "";
  return {
    "Access-Control-Allow-Origin": origins.has(origin) ? origin : site,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
    "Vary": "Origin",
  };
}

function link(action: string, token: string, locale: string) {
  return `${site}${locale === "es" ? "/es" : ""}/channel/newsletter/#action=${action}&token=${token}`;
}

async function send(key: string, to: string, message: ReturnType<typeof newsletterEmail>, id: string, unsubscribe?: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": id },
    body: JSON.stringify({ from, to: [to], ...message, headers: unsubscribe ? {
      "List-Unsubscribe": `<${unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    } : undefined }),
  });
  if (!response.ok) throw new Error(`Email provider returned ${response.status}`);
}

async function deliver(key: string) {
  const { data, error } = await db.rpc("channel_newsletter_claim");
  if (error) throw new Error(error.code);
  let sent = 0;
  for (const row of data as Delivery[]) {
    const { data: active, error: lookupError } = await db.from(subscribers).select("id")
      .eq("id", row.subscriber_id).not("confirmed_at", "is", null).maybeSingle();
    if (lookupError) throw new Error(lookupError.code);
    if (!active) continue;
    const unsubscribe = link("unsubscribe", row.token, row.locale);
    const articleUrl = `${site}/channel/${encodeURIComponent(row.article.slug)}/`;
    try {
      await send(key, row.email, newsletterEmail(row.locale, articleUrl, row.article, unsubscribe),
        `channel/${row.article_id}/${row.subscriber_id}`, `${endpoint}/unsubscribe?token=${row.token}`);
    } catch (error) {
      console.error("Newsletter delivery failed:", error instanceof Error ? error.message : "unknown failure");
      continue;
    }
    const { error: saveError } = await db.from("channel_newsletter_deliveries").update({ sent_at: new Date().toISOString() })
      .eq("article_id", row.article_id).eq("subscriber_id", row.subscriber_id);
    if (saveError) throw new Error(saveError.code);
    sent++;
    // Keep requests spaced out for the sender's API rate limit.
    await new Promise(resolve => setTimeout(resolve, 600));
  }
  return sent;
}

Deno.serve(async (req) => {
  const json = (body: unknown, status = 200) => Response.json(body, { status, headers: headers(req) });
  try {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: headers(req) });
    const url = new URL(req.url);
    const action = url.pathname.split("/").filter(Boolean).at(-1);
    if (action === "confirm" || action === "unsubscribe") {
      const token = url.searchParams.get("token") ?? "";
      if (!uuid.test(token)) return json({ error: "invalid_link" }, 400);
      if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
      if (action === "unsubscribe") {
        const { error } = await db.from(subscribers).delete().eq("token", token);
        if (error) throw new Error(error.code);
        return json({ ok: true });
      }
      const { error } = await db.from(subscribers).update({ confirmed_at: new Date().toISOString() }).eq("token", token)
        .is("confirmed_at", null).gte("requested_at", new Date(Date.now() - 86400000).toISOString());
      if (error) throw new Error(error.code);
      const { data, error: lookupError } = await db.from(subscribers).select("id")
        .eq("token", token).not("confirmed_at", "is", null).maybeSingle();
      if (lookupError) throw new Error(lookupError.code);
      return data ? json({ ok: true }) : json({ error: "expired" }, 410);
    }
    if (action !== "channel-newsletter" && action !== "deliver") return json({ error: "not_found" }, 404);
    const { data: credentials, error } = await db.rpc("channel_newsletter_credentials");
    if (error) throw new Error(error.code);
    const key = Deno.env.get("RESEND_API_KEY") || credentials.channel_resend_api_key || credentials.resend_api_key;
    if (action === "deliver") {
      if (req.method !== "POST" || !credentials.channel_newsletter_cron ||
          req.headers.get("Authorization") !== `Bearer ${credentials.channel_newsletter_cron}`) return json({ error: "unauthorized" }, 401);
      return json({ sent: key ? await deliver(key) : 0 });
    }
    if (req.method === "GET") return json({ available: Boolean(key) });
    if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    if (!key) return json({ error: "unavailable" }, 503);

    const raw = await req.text();
    if (raw.length > 2000) return json({ error: "invalid_request" }, 400);
    const body = JSON.parse(raw);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const locale = body?.locale === "es" ? "es" : "en";
    if (body?.website) return json({ ok: true });
    if (body?.consent !== true || email.length > 254 || !emailPattern.test(email)) return json({ error: "invalid_request" }, 400);
    const { data: token, error: requestError } = await db.rpc("channel_newsletter_request", { p_email: email, p_locale: locale });
    if (requestError?.code === "P4290") return json({ error: "rate_limit" }, 429);
    if (requestError) throw new Error(requestError.code);
    if (token) await send(key, email, newsletterEmail(locale, link("confirm", token, locale)), `channel-confirm/${token}`);
    return json({ ok: true });
  } catch (error) {
    if (error instanceof SyntaxError) return json({ error: "invalid_request" }, 400);
    console.error("Newsletter request failed:", error instanceof Error ? error.message : "unknown failure");
    return json({ error: "unavailable" }, 503);
  }
});
