CREATE OR REPLACE FUNCTION public.admin_is_significant_issue(_metadata jsonb)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path TO 'public'
AS $function$
 SELECT CASE
 WHEN coalesce(_metadata->>'kind','') IN ('turn_change_blocked','dice_result_fallback','dice_msg_ignored') THEN
   coalesce(_metadata->>'via' = 'late_after_timeout', false)
   OR CASE WHEN jsonb_typeof(_metadata->'waitedMs') = 'number' THEN (_metadata->>'waitedMs')::numeric > 3000 ELSE false END
   OR CASE WHEN jsonb_typeof(_metadata->'ms') = 'number' THEN (_metadata->>'ms')::numeric > 3000 ELSE false END
 WHEN coalesce(_metadata->>'kind','') = 'submit_failed' AND coalesce(_metadata->>'err','') = 'Spelet är inte aktivt' THEN false
 WHEN coalesce(_metadata->>'kind','') = 'dice_value_jump' AND jsonb_typeof(_metadata->'sinceResumeMs') = 'number'
   AND (_metadata->>'sinceResumeMs')::numeric BETWEEN 0 AND 5000 THEN false
 ELSE true END;
$function$;
REVOKE ALL ON FUNCTION public.admin_is_significant_issue(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_is_significant_issue(jsonb) TO service_role;
COMMENT ON FUNCTION public.admin_is_significant_issue(jsonb) IS 'Routine guards/fallbacks hidden unless ms/waitedMs > 3000 or late_after_timeout. Also hidden: score submit after the game already ended, and dice catch-up within 5 s of returning to the app. Other errors remain visible; diagnostics are retained.';