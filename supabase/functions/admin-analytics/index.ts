import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { diagnosticRows } from './diagnostics.ts';
import { verifyHubToken } from './hub-auth.ts';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-key, x-hub-token, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const json = (body: object, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    });

  const expectedKey = Deno.env.get("ADMIN_API_KEY");
  if (req.headers.has('x-hub-token')) {
    if (!await verifyHubToken(req.headers.get('x-hub-token'), Deno.env.get('HUB_SHARED_SECRET'))) {
      return json({ error: 'Unauthorized' }, 401);
    }
  } else {
    if (!expectedKey) return json({ error: "Admin endpoint not configured" }, 503);
    const providedKey = req.headers.get("x-admin-key") ?? "";
    if (!providedKey || !timingSafeEqual(providedKey, expectedKey)) {
      return json({ error: "Unauthorized" }, 401);
    }
  }

  const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
  // Authentication-only requests do not open a database connection or compute statistics.
  if (body.view === 'auth') return json({ authenticated: true });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  if (body.view === 'ios-app-open') {
    const { data, error } = await supabase.from('analytics_events')
      .select('metadata,created_at,app_version').eq('event_name', 'ios_app_open_diag').eq('platform', 'ios')
      .gte('created_at', new Date(Date.now() - 30 * 86400000).toISOString())
      .order('created_at', { ascending: false }).limit(600);
    if (error) return json({ error: 'Diagnostics unavailable' }, 500);
    return json({ diagnostics: diagnosticRows(data ?? []), limit: 600 });
  }
  if (body.view === 'best-times') {
    const { data, error } = await supabase.rpc("admin_best_times", { _start: "2026-11-01" });
    if (error) return json({ error: error.message }, 500);
    return json({ best: data ?? null });
  }
  if (body.view === 'suspects') {
    const { data, error } = await supabase.rpc('admin_suspect_players', { _days: 14 });
    if (error) return json({ error: 'Suspects unavailable' }, 500);
    return json({ suspects: data ?? [] });
  }
  if (body.view === 'review-suspect') {
    const decision = body.decision === 'excluded' ? 'excluded' : body.decision === 'normal' ? 'normal' : null;
    if (!decision || typeof body.deviceId !== 'string' || body.deviceId.length > 200) return json({ error: 'Bad request' }, 400);
    const { error } = await supabase.rpc('admin_review_suspect', { _device_id: body.deviceId, _decision: decision });
    if (error) return json({ error: 'Review failed' }, 500);
    return json({ ok: true });
  }
  if (body.view === 'cached') {
    const { data } = await supabase.from('admin_stats_cache').select('data,computed_at').eq('id', 1).maybeSingle();
    return json({ days: data?.data ?? null, computedAt: data?.computed_at ?? null });
  }
  // App devices only (ios/android), Stockholm days; computed in SQL so no row caps apply.
  const { data, error } = await supabase.rpc("admin_daily_stats_v8", { _start: "2026-11-01" });
  if (error) return json({ error: error.message }, 500);
  await supabase.from('admin_stats_cache').upsert({ id: 1, data: data ?? [], computed_at: new Date().toISOString() });
  return json({ days: data ?? [] });
});
