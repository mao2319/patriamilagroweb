-- Ventana «En línea» del lobby: además de quién está jugando ahora, quiénes se
-- conectaron hoy y esta semana (hora de Colombia) y las visitas de los últimos
-- 7 días. Para eso cada jugador guarda su última conexión (players.last_seen),
-- que el latido de presencia actualiza (como mucho una vez por minuto). Las
-- sesiones de presence se siguen borrando a los 10 minutos: el historial vive
-- en players. Al aplicarla, last_seen arranca con el último puntaje o la última
-- edición del jugador, para que hoy y la semana no salgan vacíos.

alter table public.players add column if not exists last_seen timestamptz;

update public.players p
set last_seen = greatest(p.updated_at, coalesce((select max(s.created_at) from public.scores s where s.player_id = p.id), p.updated_at))
where p.last_seen is null;

create index if not exists players_last_seen_idx on public.players (last_seen desc);

create or replace function public.heartbeat(p_session uuid, p_visit boolean, p_player uuid)
returns table (online integer, views bigint)
language plpgsql
security invoker
set search_path = public
as $$
begin
  insert into public.presence (session_id, last_seen, player_id)
  values (p_session, now(), p_player)
  on conflict (session_id) do update set last_seen = now(), player_id = coalesce(excluded.player_id, public.presence.player_id);

  -- Última conexión del jugador (sin escribir en cada latido).
  if p_player is not null then
    update public.players
    set last_seen = now()
    where id = p_player and (last_seen is null or last_seen < now() - interval '1 minute');
  end if;

  if p_visit then
    insert into public.site_stats (key, value)
    values ('views', 1)
    on conflict (key) do update set value = public.site_stats.value + 1;
    insert into public.site_visits_daily (day, value)
    values ((now() at time zone 'America/Bogota')::date, 1)
    on conflict (day) do update set value = public.site_visits_daily.value + 1;
  end if;

  delete from public.presence where last_seen < now() - interval '10 minutes';

  return query
  select
    (select count(*)::integer from public.presence where last_seen > now() - interval '75 seconds'),
    coalesce((select s.value from public.site_stats s where s.key = 'views'), 0);
end;
$$;

revoke all on function public.heartbeat(uuid, boolean, uuid) from public, anon, authenticated;
grant execute on function public.heartbeat(uuid, boolean, uuid) to service_role;

create or replace function public.presence_detail(p_limit integer)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with live as (
    select session_id, player_id
    from public.presence
    where last_seen > now() - interval '75 seconds'
  ),
  bounds as (
    select
      (now() at time zone 'America/Bogota')::date as day,
      (date_trunc('day', now() at time zone 'America/Bogota') at time zone 'America/Bogota') as day_start,
      (date_trunc('week', now() at time zone 'America/Bogota') at time zone 'America/Bogota') as week_start
  ),
  people as (
    select p.id, p.name, p.country, p.last_seen,
      coalesce((select max(s.score) from public.scores s where s.player_id = p.id), 0)::integer as best
    from public.players p
    where p.id in (select player_id from live where player_id is not null)
  ),
  week_people as (
    select p.id, p.name, p.country, p.last_seen,
      coalesce((select max(s.score) from public.scores s where s.player_id = p.id), 0)::integer as best
    from public.players p, bounds b
    where p.last_seen >= b.week_start
  ),
  lim as (
    select greatest(1, least(p_limit, 100)) as n
  )
  select jsonb_build_object(
    'online', (select count(*) from live),
    'guests', (select count(*) from live l where l.player_id is null or not exists (select 1 from public.players p where p.id = l.player_id)),
    'views', coalesce((select s.value from public.site_stats s where s.key = 'views'), 0),
    'today', coalesce((select v.value from public.site_visits_daily v, bounds b where v.day = b.day), 0),
    'week', coalesce((select sum(v.value) from public.site_visits_daily v, bounds b where v.day >= date_trunc('week', b.day)::date), 0),
    'players', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'country', x.country, 'best', x.best) order by x.best desc, x.name)
      from (select * from people order by best desc, name limit (select n from lim)) x
    ), '[]'::jsonb),
    -- Quiénes se conectaron hoy y esta semana (lo más reciente primero), con los minutos desde su última conexión.
    'playersToday', (select count(*) from week_people w, bounds b where w.last_seen >= b.day_start),
    'playersWeek', (select count(*) from week_people),
    'todayPlayers', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'country', x.country, 'best', x.best, 'ago', x.ago) order by x.last_seen desc)
      from (
        select w.*, floor(extract(epoch from now() - w.last_seen) / 60)::integer as ago
        from week_people w, bounds b
        where w.last_seen >= b.day_start
        order by w.last_seen desc
        limit (select n from lim)
      ) x
    ), '[]'::jsonb),
    'weekPlayers', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'country', x.country, 'best', x.best, 'ago', x.ago) order by x.last_seen desc)
      from (
        select w.*, floor(extract(epoch from now() - w.last_seen) / 60)::integer as ago
        from week_people w
        order by w.last_seen desc
        limit (select n from lim)
      ) x
    ), '[]'::jsonb),
    -- Visitas de los últimos 7 días (hoy primero; los días sin visitas salen en 0).
    'days', (
      select jsonb_agg(jsonb_build_object('day', to_char(g.ts::date, 'YYYY-MM-DD'), 'value', coalesce(v.value, 0)) order by g.ts desc)
      from generate_series((select day from bounds) - 6, (select day from bounds), interval '1 day') as g(ts)
      left join public.site_visits_daily v on v.day = g.ts::date
    )
  );
$$;

revoke all on function public.presence_detail(integer) from public, anon, authenticated;
grant execute on function public.presence_detail(integer) to service_role;
