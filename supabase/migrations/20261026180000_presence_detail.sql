-- Detalle del contador «en línea · visitas» del lobby: quiénes están jugando
-- ahora (nombre, país y mejor puntaje), cuántos invitados sin nombre y las
-- visitas de hoy, de esta semana y en total. Las visitas por día se cuentan
-- desde ahora (hora de Colombia).

create table if not exists public.site_visits_daily (
  day date primary key,
  value bigint not null default 0
);

alter table public.site_visits_daily enable row level security;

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
  people as (
    select p.id, p.name, p.country, coalesce((select max(s.score) from public.scores s where s.player_id = p.id), 0)::integer as best
    from public.players p
    where p.id in (select player_id from live where player_id is not null)
  ),
  today as (
    select (now() at time zone 'America/Bogota')::date as day
  )
  select jsonb_build_object(
    'online', (select count(*) from live),
    'guests', (select count(*) from live l where l.player_id is null or not exists (select 1 from public.players p where p.id = l.player_id)),
    'views', coalesce((select s.value from public.site_stats s where s.key = 'views'), 0),
    'today', coalesce((select v.value from public.site_visits_daily v, today t where v.day = t.day), 0),
    'week', coalesce((select sum(v.value) from public.site_visits_daily v, today t where v.day >= date_trunc('week', t.day)::date), 0),
    'players', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'country', x.country, 'best', x.best) order by x.best desc, x.name)
      from (select * from people order by best desc, name limit greatest(1, least(p_limit, 100))) x
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.presence_detail(integer) from public, anon, authenticated;
grant execute on function public.presence_detail(integer) to service_role;
