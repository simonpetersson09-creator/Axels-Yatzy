import { readFileSync } from 'node:fs';
import postgres from 'postgres';
import { afterAll, expect, it } from 'vitest';

const db = process.env.SUPABASE_DB_URL ? postgres(process.env.SUPABASE_DB_URL, { max: 1, prepare: false }) : null;
afterAll(async () => { await db?.end(); });

const fn = (file: string, name: string) => {
  const src = readFileSync(`drizzle/migrations/${file}`, 'utf8');
  const m = src.match(new RegExp(`CREATE OR REPLACE FUNCTION public\\.${name}\\([\\s\\S]*?\\$(function)?\\$;`));
  if (!m) throw new Error(`Missing ${name}`);
  return m[0].replace(/public\./g, 'pg_temp.').replace(/(?<!\.)internal_score_total\(/g, 'pg_temp.internal_score_total(').replace(/(?<!\.)internal_local_match_scores\(/g, 'pg_temp.internal_local_match_scores(').replace('FUNCTION pg_temp.pg_temp.', 'FUNCTION pg_temp.').replace(/SET search_path TO 'public'/g, "SET search_path TO 'pg_temp'");
};

async function createSchema(sql: postgres.TransactionSql) {
  await sql.unsafe(`
    CREATE TEMP TABLE session_owners(session_id text PRIMARY KEY, device_id text) ON COMMIT DROP;
    CREATE TEMP TABLE games(id uuid PRIMARY KEY, status text, round int, forfeited_by text, updated_at timestamptz DEFAULT now()) ON COMMIT DROP;
    CREATE TEMP TABLE game_players(game_id uuid, session_id text, is_bot boolean DEFAULT false, scores jsonb, player_index integer) ON COMMIT DROP;
    CREATE TEMP TABLE online_match_scores(game_id uuid, session_id text, total int, top int, players int, finished_at timestamptz, source text, PRIMARY KEY(game_id, session_id)) ON COMMIT DROP;
    CREATE TEMP TABLE player_country_stats(session_id text, games_played int, created_at timestamptz) ON COMMIT DROP;
    CREATE TEMP TABLE dice_progress(session_id text, tier text, yatzy_matches int) ON COMMIT DROP;
    CREATE TEMP TABLE referral_rewards(session_id text, gold_until timestamptz) ON COMMIT DROP;
    CREATE TEMP TABLE player_avatars(session_id text, image text) ON COMMIT DROP;
    CREATE TEMP TABLE analytics_events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(), device_id text, event_name text, game_mode text, metadata jsonb, created_at timestamptz DEFAULT now()) ON COMMIT DROP;
  `);
  await sql.unsafe(fn('0121_durable_online_player_scores.sql', 'internal_score_total'));
  await sql.unsafe(fn('0122_online_scores_archive_humans_only.sql', 'internal_archive_online_scores'));
  await sql.unsafe(fn('0145_player_cards_include_computer_matches.sql', 'internal_local_match_scores'));
  await sql.unsafe(fn('0145_player_cards_include_computer_matches.sql', 'get_player_card'));
  await sql.unsafe(fn('0145_player_cards_include_computer_matches.sql', 'get_player_stats'));
  await sql.unsafe(`CREATE TRIGGER t BEFORE DELETE ON pg_temp.games FOR EACH ROW EXECUTE FUNCTION pg_temp.internal_archive_online_scores()`);
}

async function insertResults(sql: postgres.TransactionSql) {
  const id = '00000000-0000-0000-0000-0000000000a1';
  await sql`INSERT INTO pg_temp.session_owners VALUES ('a','da'),('b','db')`;
  await sql`INSERT INTO pg_temp.games(id,status,round) VALUES (${id},'finished',15)`;
  await sql`INSERT INTO pg_temp.game_players(game_id,session_id,is_bot,scores,player_index) VALUES
    (${id},'a',false,'{"chance":250}',0),
    (${id},'b',false,'{"chance":180}',1),
    (${id},'bot',true,'{"chance":300}',2)`;
  await sql`INSERT INTO pg_temp.analytics_events(device_id,event_name,game_mode,metadata) VALUES
    ('da','game_finished','single_player','{"event_id":"local-a","score":200,"aiCount":1}'),
    ('da','game_finished','single_player','{"event_id":"local-a","score":200,"aiCount":1}'),
    ('da','game_finished','single_player','{"event_id":"local-b","score":100,"aiCount":1}'),
    ('da','game_finished','single_player','{"event_id":"solo","score":350,"aiCount":0}'),
    ('da','game_finished','single_player','{"event_id":"forfeit","score":350,"aiCount":1,"forfeit":true}'),
    ('da','game_finished','multiplayer','{"event_id":"online-copy","score":350}'),
    ('db','game_finished','single_player','{"event_id":"local-c","score":300,"aiCount":1}')`;
  return id;
}

it.skipIf(!db)('player card combines computer and online results without retry duplicates, solo results or forfeits', async () => {
  if (!db) throw new Error('Missing SQL connection');
  await db.begin(async sql => {
    await createSchema(sql);
    await insertResults(sql);
    const card = (await sql`SELECT pg_temp.get_player_card('a') c`)[0].c;
    expect(card).toMatchObject({ online_matches: 1, online_wins: 0, avg_score: 183, best_score: 250 });
  });
});

it.skipIf(!db)('in-game player cards combine computer and online results for each human', async () => {
  if (!db) throw new Error('Missing SQL connection');
  await db.begin(async sql => {
    await createSchema(sql);
    const id = await insertResults(sql);
    const rows = await sql`SELECT pg_temp.get_player_stats(${id}) s`;
    expect(rows[0].s).toMatchObject([
      { player_index: 0, online_matches: 1, avg_score: 183, best_score: 250 },
      { player_index: 1, online_matches: 1, avg_score: 240, best_score: 300 },
      { player_index: 2, is_bot: true, avg_score: null, best_score: null },
    ]);
  });
});

it.skipIf(!db)('player card keeps combined results after cleanup deletes the finished game', async () => {
  if (!db) throw new Error('Missing SQL connection');
  await db.begin(async sql => {
    await createSchema(sql);
    const id = await insertResults(sql);
    const before = (await sql`SELECT pg_temp.get_player_card('a') c`)[0].c;
    await sql`DELETE FROM pg_temp.games WHERE id=${id}`;
    const after = (await sql`SELECT pg_temp.get_player_card('a') c`)[0].c;
    expect(after).toMatchObject({ online_matches: 1, online_wins: 0, avg_score: 183, best_score: 250 });
    expect(after.avg_score).toBe(before.avg_score);
    expect((await sql`SELECT count(*)::int n FROM pg_temp.online_match_scores`)[0].n).toBe(2);
  });
});
