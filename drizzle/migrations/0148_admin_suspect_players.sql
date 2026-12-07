CREATE TABLE public.admin_suspect_reviews (
  device_id text PRIMARY KEY,
  decision text NOT NULL CHECK (decision IN ('excluded','normal')),
  decided_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.admin_suspect_reviews TO service_role;
ALTER TABLE public.admin_suspect_reviews ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.admin_suspect_players(_days integer DEFAULT 14)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
WITH ev AS (
  SELECT e.device_id,
         coalesce((e.metadata->>'occurred_at')::timestamptz, e.created_at) AS t,
         e.game_mode, coalesce((e.metadata->>'aiCount')::int, -1) AS ai
  FROM analytics_events e
  WHERE e.event_name = 'game_finished' AND e.platform IN ('ios','android')
    AND e.device_id IS NOT NULL
    AND e.created_at > now() - make_interval(days => _days)
    AND NOT EXISTS (SELECT 1 FROM excluded_stat_devices x WHERE x.device_id = e.device_id)
), g AS (
  SELECT *, extract(epoch FROM t - lag(t) OVER (PARTITION BY device_id ORDER BY t)) AS gap FROM ev
), chains AS (
  SELECT device_id, t, sum(CASE WHEN gap IS NULL OR gap > 900 THEN 1 ELSE 0 END) OVER (PARTITION BY device_id ORDER BY t) AS chain FROM g
), longest AS (
  SELECT device_id, max(extract(epoch FROM mx - mn) / 3600.0) AS hours
  FROM (SELECT device_id, chain, min(t) mn, max(t) mx FROM chains GROUP BY 1,2) c GROUP BY 1
), per_day AS (
  SELECT device_id, max(n) AS max_day FROM (
    SELECT device_id, (t AT TIME ZONE 'Europe/Stockholm')::date d, count(*) n FROM ev GROUP BY 1,2) x GROUP BY 1
), base AS (
  SELECT device_id, count(*) AS matches,
    count(*) FILTER (WHERE game_mode = 'single_player' AND ai = 0) AS solo,
    count(DISTINCT (t AT TIME ZONE 'Europe/Stockholm')::date) FILTER (
      WHERE extract(hour FROM t AT TIME ZONE 'Europe/Stockholm') BETWEEN 2 AND 5) AS night_days,
    max(t) AS last_at
  FROM ev GROUP BY 1
), rhythm AS (
  SELECT device_id, count(*) AS gaps, stddev_samp(gap) / nullif(avg(gap), 0) AS cv
  FROM g WHERE gap BETWEEN 60 AND 900 GROUP BY 1
), scored AS (
  SELECT b.*, p.max_day, round(l.hours::numeric, 1) AS longest_hours,
    CASE WHEN r.gaps >= 20 THEN round(r.cv::numeric, 2) END AS rhythm_cv,
    array_remove(ARRAY[
      CASE WHEN p.max_day >= 40 THEN 'many_per_day' END,
      CASE WHEN l.hours >= 4 THEN 'long_sessions' END,
      CASE WHEN r.gaps >= 20 AND r.cv < 0.15 THEN 'even_rhythm' END,
      CASE WHEN b.night_days >= 3 THEN 'night_play' END,
      CASE WHEN b.solo >= 5 THEN 'solo_matches' END
    ], NULL) AS signals
  FROM base b JOIN per_day p USING (device_id) JOIN longest l USING (device_id)
  LEFT JOIN rhythm r USING (device_id)
)
SELECT coalesce(jsonb_agg(jsonb_build_object(
  'device_id', s.device_id,
  'name', (SELECT pn.name FROM session_owners so JOIN player_names pn USING (session_id)
           WHERE so.device_id = s.device_id ORDER BY pn.updated_at DESC LIMIT 1),
  'matches', s.matches, 'max_day', s.max_day, 'longest_hours', s.longest_hours,
  'rhythm_cv', s.rhythm_cv, 'night_days', s.night_days, 'solo', s.solo,
  'signals', s.signals, 'last_at', s.last_at,
  'decision', rv.decision
) ORDER BY cardinality(s.signals) DESC, s.matches DESC), '[]'::jsonb)
FROM scored s LEFT JOIN admin_suspect_reviews rv USING (device_id)
WHERE cardinality(s.signals) >= 2 AND rv.decision IS DISTINCT FROM 'normal';
$$;

CREATE OR REPLACE FUNCTION public.admin_review_suspect(_device_id text, _decision text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _decision NOT IN ('excluded','normal') THEN RAISE EXCEPTION 'invalid decision'; END IF;
  INSERT INTO admin_suspect_reviews(device_id, decision) VALUES (_device_id, _decision)
  ON CONFLICT (device_id) DO UPDATE SET decision = excluded.decision, decided_at = now();
  IF _decision = 'excluded' THEN
    INSERT INTO leaderboard_excluded_sessions(session_id)
      SELECT session_id FROM session_owners WHERE device_id = _device_id
      ON CONFLICT DO NOTHING;
    DELETE FROM weekly_hall_of_fame WHERE session_id IN (SELECT session_id FROM session_owners WHERE device_id = _device_id);
    DELETE FROM weekly_game_completions WHERE session_id IN (SELECT session_id FROM session_owners WHERE device_id = _device_id);
    UPDATE world_leaders_cache SET updated_at = '2000-01-01';
  END IF;
END $$;

REVOKE ALL ON FUNCTION public.admin_suspect_players(integer) FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_review_suspect(text, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_suspect_players(integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_review_suspect(text, text) TO service_role;