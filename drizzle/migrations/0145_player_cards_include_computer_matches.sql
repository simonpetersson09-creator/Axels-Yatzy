CREATE OR REPLACE FUNCTION public.internal_local_match_scores(p_session_id text)
RETURNS TABLE(total integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  WITH deduped AS (
    SELECT DISTINCT ON (coalesce(nullif(e.metadata->>'event_id', ''), e.id::text))
      CASE
        WHEN e.metadata->>'score' ~ '^[0-9]{1,4}$' THEN (e.metadata->>'score')::integer
        ELSE NULL
      END AS total,
      CASE
        WHEN e.metadata->>'aiCount' ~ '^[0-9]+$' THEN (e.metadata->>'aiCount')::integer
        ELSE 1
      END AS ai_count,
      coalesce(e.metadata->>'forfeit', 'false') = 'true' AS forfeited
    FROM public.analytics_events e
    JOIN public.session_owners so ON so.device_id = e.device_id
    WHERE so.session_id = p_session_id
      AND e.event_name = 'game_finished'
      AND e.game_mode = 'single_player'
    ORDER BY coalesce(nullif(e.metadata->>'event_id', ''), e.id::text), e.created_at, e.id
  )
  SELECT total FROM deduped
  WHERE ai_count > 0 AND NOT forfeited AND total BETWEEN 0 AND 1000;
$function$;

REVOKE ALL ON FUNCTION public.internal_local_match_scores(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.internal_local_match_scores(text) TO service_role;

CREATE OR REPLACE FUNCTION public.get_player_card(p_session_id text)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  WITH scored AS (
    SELECT gp.game_id, gp.session_id, internal_score_total(gp.scores) AS total
    FROM game_players gp JOIN games g ON g.id = gp.game_id
    WHERE g.status = 'finished' AND g.forfeited_by IS NULL AND g.round >= 15
      AND gp.game_id IN (SELECT game_id FROM game_players WHERE session_id = p_session_id)
  ),
  mine AS (
    SELECT s.total, (SELECT max(o.total) FROM scored o WHERE o.game_id = s.game_id) AS top,
           (SELECT count(*) FROM scored o WHERE o.game_id = s.game_id) AS n
    FROM scored s WHERE s.session_id = p_session_id
    UNION ALL
    SELECT a.total, a.top, a.players FROM online_match_scores a
    WHERE a.session_id = p_session_id AND NOT EXISTS (SELECT 1 FROM games g WHERE g.id = a.game_id)
  ),
  online_agg AS (
    SELECT count(*) AS online_matches, count(*) FILTER (WHERE total = top) AS wins
    FROM mine WHERE n > 1
  ),
  all_results AS (
    SELECT total FROM mine WHERE n > 1
    UNION ALL
    SELECT total FROM internal_local_match_scores(p_session_id)
  ),
  agg AS (
    SELECT round(avg(total))::int AS avg_score, max(total) AS best_score
    FROM all_results
  ),
  ranks AS (
    SELECT session_id, ROW_NUMBER() OVER (ORDER BY games_played DESC, created_at ASC) AS world_rank
    FROM player_country_stats
  )
  SELECT jsonb_build_object(
    'tier', coalesce((SELECT tier FROM dice_progress WHERE session_id = p_session_id), 'white'),
    'yatzy_matches', coalesce((SELECT yatzy_matches FROM dice_progress WHERE session_id = p_session_id), 0),
    'invite_gold', EXISTS (SELECT 1 FROM referral_rewards r WHERE r.session_id = p_session_id AND r.gold_until > now()),
    'matches', greatest(coalesce((SELECT games_played FROM player_country_stats WHERE session_id = p_session_id), 0), (SELECT online_matches FROM online_agg)),
    'online_matches', (SELECT online_matches FROM online_agg),
    'avg_score', (SELECT avg_score FROM agg),
    'best_score', (SELECT best_score FROM agg),
    'online_wins', (SELECT wins FROM online_agg),
    'world_rank', (SELECT world_rank FROM ranks WHERE session_id = p_session_id),
    'avatar', (SELECT image FROM player_avatars WHERE session_id = p_session_id)
  );
$function$;

CREATE OR REPLACE FUNCTION public.get_player_stats(p_game_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  WITH me AS (
    SELECT player_index, session_id, is_bot FROM game_players WHERE game_id = p_game_id
  ),
  ranks AS (
    SELECT session_id, ROW_NUMBER() OVER (ORDER BY games_played DESC, created_at ASC) AS world_rank
    FROM public.player_country_stats
  ),
  live AS (
    SELECT gp.session_id, gp.game_id, internal_score_total(gp.scores) AS total
    FROM game_players gp JOIN games g ON g.id = gp.game_id
    WHERE g.status = 'finished' AND g.forfeited_by IS NULL AND g.round >= 15
      AND gp.game_id IN (SELECT game_id FROM game_players WHERE session_id IN (SELECT session_id FROM me WHERE NOT is_bot))
  ),
  results AS (
    SELECT l.session_id, l.total, (SELECT max(o.total) FROM live o WHERE o.game_id = l.game_id) AS top
    FROM live l
    WHERE l.session_id IN (SELECT session_id FROM me WHERE NOT is_bot)
      AND EXISTS (SELECT 1 FROM game_players o WHERE o.game_id = l.game_id AND o.session_id <> l.session_id)
    UNION ALL
    SELECT a.session_id, a.total, a.top FROM online_match_scores a
    WHERE a.session_id IN (SELECT session_id FROM me WHERE NOT is_bot) AND a.players > 1
      AND NOT EXISTS (SELECT 1 FROM games g WHERE g.id = a.game_id)
  ),
  online_agg AS (
    SELECT session_id, count(*) AS online_matches, count(*) FILTER (WHERE total = top) AS wins_or_ties
    FROM results GROUP BY session_id
  ),
  all_results AS (
    SELECT session_id, total FROM results
    UNION ALL
    SELECT so.session_id, s.total
    FROM me
    JOIN session_owners so ON so.session_id = me.session_id
    CROSS JOIN LATERAL internal_local_match_scores(so.session_id) s
    WHERE NOT me.is_bot
  ),
  combined_agg AS (
    SELECT session_id, round(avg(total))::int AS avg_score, max(total) AS best_score
    FROM all_results GROUP BY session_id
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object(
      'player_index', me.player_index,
      'is_bot', me.is_bot,
      'matches', CASE WHEN me.is_bot THEN 0 ELSE greatest(coalesce(pcs.games_played, 0), coalesce(a.online_matches, 0)) END,
      'online_matches', CASE WHEN me.is_bot THEN 0 ELSE coalesce(a.online_matches, 0) END,
      'avg_score', CASE WHEN me.is_bot THEN NULL ELSE c.avg_score END,
      'best_score', CASE WHEN me.is_bot THEN NULL ELSE c.best_score END,
      'online_wins', CASE WHEN me.is_bot THEN 0 ELSE coalesce(a.wins_or_ties, 0) END,
      'world_rank', CASE WHEN me.is_bot THEN NULL ELSE r.world_rank END
    ) ORDER BY me.player_index), '[]'::jsonb)
  FROM me
  LEFT JOIN online_agg a ON a.session_id = me.session_id
  LEFT JOIN combined_agg c ON c.session_id = me.session_id
  LEFT JOIN player_country_stats pcs ON pcs.session_id = me.session_id
  LEFT JOIN ranks r ON r.session_id = me.session_id;
$function$;