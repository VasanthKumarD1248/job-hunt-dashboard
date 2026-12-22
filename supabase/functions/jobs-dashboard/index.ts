// Private job-hunt dashboard API.
// GET  (x-dash-key = read key)  -> applications + run counts
// POST (x-dash-key = write key) -> full sync from the local tracker (upsert + remove rows no longer tracked)
// Keys are never stored here: only their SHA-256 hashes, in table jh_meta. Tables have RLS on and no policies,
// so the public anon key cannot read them; this function uses the service role internally.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED = ["https://vasanthkumard1248.github.io", "http://localhost:8765", "null"];
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

function cors(origin: string | null) {
  const o = origin && ALLOWED.includes(origin) ? origin : ALLOWED[0];
  return {
    "Access-Control-Allow-Origin": o,
    "Access-Control-Allow-Headers": "x-dash-key, content-type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Vary": "Origin",
  };
}

async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

const COLS = ["id", "company", "role", "location", "country", "family", "tier", "score", "status", "source", "channel", "url",
  "applied_on", "follow_up_on", "found_on", "status_changed_on", "contact_name", "outreach_drafted_on", "outreach_count", "notes"];

Deno.serve(async (req) => {
  const h = { ...cors(req.headers.get("origin")), "Content-Type": "application/json", "Cache-Control": "no-store" };
  if (req.method === "OPTIONS") return new Response(null, { headers: h });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: h });

  const key = req.headers.get("x-dash-key") ?? "";
  const { data: meta } = await db.from("jh_meta").select("k, v");
  const m = Object.fromEntries((meta ?? []).map((r: { k: string; v: string }) => [r.k, r.v]));
  const hash = key ? await sha256(key) : "";

  if (req.method === "GET") {
    if (!m.read_hash || !safeEq(hash, m.read_hash)) return json({ error: "unauthorized" }, 401);
    const [apps, runs] = await Promise.all([
      db.from("jh_applications").select(COLS.join(",")).order("applied_on", { ascending: false, nullsFirst: false }),
      db.from("jh_runs").select("*").order("day"),
    ]);
    if (apps.error || runs.error) return json({ error: "db" }, 500);
    return json({ applications: apps.data, runs: runs.data, synced_at: m.synced_at ?? null, mode: m.mode ?? "shadow" });
  }

  if (req.method === "POST") {
    if (!m.write_hash || !safeEq(hash, m.write_hash)) return json({ error: "unauthorized" }, 401);
    const body = await req.json().catch(() => null);
    if (!body || !Array.isArray(body.applications)) return json({ error: "bad body" }, 400);
    const rows = body.applications.slice(0, 5000).map((a: Record<string, unknown>) =>
      Object.fromEntries(COLS.map((c) => [c, a[c] ?? null]))).filter((r: Record<string, unknown>) => r.id);
    const up = await db.from("jh_applications").upsert(rows, { onConflict: "id" });
    if (up.error) return json({ error: up.error.message }, 500);
    const ids = rows.map((r: Record<string, unknown>) => r.id as string);
    if (ids.length) await db.from("jh_applications").delete().not("id", "in", `(${ids.map((i) => `"${i.replace(/"/g, "")}"`).join(",")})`);
    if (Array.isArray(body.runs) && body.runs.length) await db.from("jh_runs").upsert(body.runs.slice(0, 2000), { onConflict: "day" });
    const now = new Date().toISOString();
    await db.from("jh_meta").upsert([{ k: "synced_at", v: now }, { k: "mode", v: String(body.mode ?? "shadow") }], { onConflict: "k" });
    return json({ ok: true, applications: rows.length, synced_at: now });
  }
  return json({ error: "method" }, 405);
});
