CREATE OR REPLACE FUNCTION public.admin_daily_stats_v3(_start date DEFAULT '2026-08-01'::date)
 RETURNS TABLE(day date, devices bigint, ios bigint, android bigint, played bigint, cpu_finished bigint, online_finished bigint, forfeits bigint, issues bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
with st as (select ((coalesce(_start, DATE '2026-08-01') - 1) at time zone 'Europe/Stockholm') t),
d as (select generate_series(coalesce(_start, DATE '2026-08-01'), (now() at time zone 'Europe/Stockholm')::date, interval '1 day')::date dd),
raw_versions AS MATERIALIZED (
 SELECT DISTINCT app_version FROM analytics_sessions WHERE platform IN ('ios','android')
 UNION SELECT DISTINCT app_version FROM analytics_events WHERE public.admin_is_app_activity_event(event_name) AND platform IN ('ios','android')
), latest_releases AS MATERIALIZED (
 SELECT release FROM (SELECT DISTINCT public.admin_issue_release(app_version) release FROM raw_versions) versions
 WHERE release IS NOT NULL ORDER BY release DESC LIMIT 1
),
appdev as (select device_id, (array_agg(platform order by last_seen_at desc))[1] plat from analytics_sessions where platform in ('ios','android') and device_id is not null and device_id not in (select device_id from excluded_stat_devices) group by 1),
gm as (
  select g.id, (g.updated_at at time zone 'Europe/Stockholm')::date dd, g.status::text AS status, g.forfeited_by, CASE WHEN g.forfeited_by_session_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM dice_roll_log l WHERE l.game_id=g.id) THEN 'unplayed' ELSE g.forfeited_by_session_id END, so.device_id
  from games g join game_players p on p.game_id=g.id and not p.is_bot
  join session_owners so on so.session_id=p.session_id join appdev a on a.device_id=so.device_id
  where g.updated_at > (select t from st)
  UNION ALL
  SELECT g.game_id,(g.activity_at AT TIME ZONE 'Europe/Stockholm')::date,g.status,g.forfeited_by,g.forfeited_by_session_id,so.device_id
  FROM admin_match_archive g JOIN admin_match_archive_players p ON p.game_id=g.game_id
  JOIN session_owners so USING(session_id) JOIN appdev a ON a.device_id=so.device_id
  WHERE g.activity_at > (SELECT t FROM st) AND NOT EXISTS(SELECT 1 FROM games live WHERE live.id=g.game_id)
),
act as (
  select (started_at at time zone 'Europe/Stockholm')::date dd, device_id, platform from analytics_sessions where platform in ('ios','android') and device_id is not null and device_id not in (select device_id from excluded_stat_devices) and started_at > (select t from st)
  union select (last_seen_at at time zone 'Europe/Stockholm')::date, device_id, platform from analytics_sessions where platform in ('ios','android') and device_id is not null and device_id not in (select device_id from excluded_stat_devices) and last_seen_at > (select t from st)
  union select (created_at at time zone 'Europe/Stockholm')::date, device_id, platform from analytics_events where public.admin_is_app_activity_event(event_name) and platform in ('ios','android') and device_id is not null and device_id not in (select device_id from excluded_stat_devices) and created_at > (select t from st)
  union select gm.dd, gm.device_id, a.plat from gm join appdev a using(device_id)
  union select ar.day,ar.device_id,a.plat from admin_activity_archive ar join appdev a using(device_id)
),
s as (select dd, count(distinct device_id) dev, count(distinct device_id) filter (where platform='ios') i, count(distinct device_id) filter (where platform='android') a from act group by 1),
pl as (
  select dd, count(distinct device_id) pl from (
    select (created_at at time zone 'Europe/Stockholm')::date dd, device_id from analytics_events
    where platform in ('ios','android') and device_id is not null and device_id not in (select device_id from excluded_stat_devices) and created_at > (select t from st)
      and event_name in ('game_started','quick_match_started','game_finished','quick_match_online_matched')
    union select ar.day,ar.device_id from admin_activity_archive ar join appdev a using(device_id) where ar.played
    union select dd, device_id from gm where status='playing' or (status='finished' and forfeited_by is null and forfeited_by_session_id is null)
    union select (l.created_at at time zone 'Europe/Stockholm')::date dd, so.device_id
    from dice_roll_log l join game_players p on p.game_id=l.game_id and p.player_index=l.player_index and not p.is_bot
    join session_owners so on so.session_id=p.session_id join appdev a on a.device_id=so.device_id
    where l.created_at > (select t from st)
  ) x group by 1
),
e as (
  select (created_at at time zone 'Europe/Stockholm')::date dd,
    count(*) filter (where event_name='game_finished' and game_mode='single_player') cpu,
    count(*) filter (where event_name='mp_issue' AND public.admin_is_significant_issue(metadata) and device_id not in (select device_id from excluded_stat_devices) and public.admin_issue_release(app_version) in (select release from latest_releases)) iss
  from analytics_events where public.admin_is_app_activity_event(event_name) and platform in ('ios','android') and created_at > (select t from st) group by 1
),
g as (
  select dd, count(distinct id) filter (where status='finished' and forfeited_by is null and forfeited_by_session_id is null) fin,
    count(distinct id) filter (where forfeited_by_session_id is not null and forfeited_by_session_id <> 'unplayed') ff
  from gm group by 1
)
select d.dd, coalesce(dev,0), coalesce(i,0), coalesce(a,0), coalesce(pl,0), coalesce(cpu,0), coalesce(fin,0), coalesce(ff,0), coalesce(iss,0)
from d left join s using(dd) left join pl using(dd) left join e using(dd) left join g using(dd) order by 1 desc;
$function$;

CREATE OR REPLACE FUNCTION public.internal_archive_admin_game()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
 INSERT INTO admin_match_archive VALUES (OLD.id,OLD.updated_at,OLD.status::text,CASE WHEN OLD.forfeited_by IS NOT NULL THEN 'marked' END,
  CASE WHEN OLD.forfeited_by_session_id IS NULL THEN NULL WHEN EXISTS(SELECT 1 FROM dice_roll_log l WHERE l.game_id=OLD.id) THEN 'marked' ELSE 'unplayed' END,'server')
 ON CONFLICT(game_id) DO UPDATE SET activity_at=EXCLUDED.activity_at,status=EXCLUDED.status,forfeited_by=EXCLUDED.forfeited_by,forfeited_by_session_id=EXCLUDED.forfeited_by_session_id,source='server';
 INSERT INTO admin_match_archive_players SELECT OLD.id,p.session_id FROM game_players p JOIN session_owners so USING(session_id) WHERE p.game_id=OLD.id AND NOT p.is_bot ON CONFLICT DO NOTHING;
 INSERT INTO admin_activity_archive(device_id,day,played)
 SELECT so.device_id,(OLD.updated_at AT TIME ZONE 'Europe/Stockholm')::date,OLD.status='playing' OR (OLD.status='finished' AND OLD.forfeited_by IS NULL AND OLD.forfeited_by_session_id IS NULL)
 FROM game_players p JOIN session_owners so USING(session_id) WHERE p.game_id=OLD.id AND NOT p.is_bot GROUP BY so.device_id
 ON CONFLICT(device_id,day) DO UPDATE SET played=admin_activity_archive.played OR EXCLUDED.played;
 INSERT INTO admin_activity_archive(device_id,day,played)
 SELECT DISTINCT so.device_id,(l.created_at AT TIME ZONE 'Europe/Stockholm')::date,true
 FROM dice_roll_log l JOIN game_players p ON p.game_id=l.game_id AND p.player_index=l.player_index AND NOT p.is_bot JOIN session_owners so USING(session_id) WHERE l.game_id=OLD.id
 ON CONFLICT(device_id,day) DO UPDATE SET played=true;
 RETURN OLD;
END;$function$;