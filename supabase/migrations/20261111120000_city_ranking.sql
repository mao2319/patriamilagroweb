-- Ranking por ciudad (cada mapa): jugador, misiones completadas en ese mapa, su mejor
-- tiempo al completarlo, su mejor puntaje ahí, su posición nacional (su puesto entre los
-- jugadores de su país, por su mejor puntaje en todo el juego) y si está en línea. Además,
-- el mejor jugador de la semana en ese mapa y el puesto de un jugador.

create or replace function public.city_leaderboard(p_level text, p_limit integer)
returns table (
  rank bigint,
  player_id uuid,
  name text,
  country text,
  missions integer,
  best_time real,
  best integer,
  national_rank bigint,
  online boolean
)
language sql
stable
security invoker
set search_path = public
as $$
  with city as (
    select
      s.player_id,
      max(s.score)::integer as best,
      (count(*) filter (where s.won))::integer as missions,
      min(s.time_seconds) filter (where s.won) as best_time
    from public.scores s
    where s.level_id = p_level
    group by s.player_id
  ),
  overall as (
    select s.player_id, max(s.score) as top
    from public.scores s
    group by s.player_id
  ),
  national as (
    select o.player_id, p.country, rank() over (partition by p.country order by o.top desc) as national_rank
    from overall o
    join public.players p on p.id = o.player_id
    where p.country is not null
  ),
  live as (
    select distinct pr.player_id
    from public.presence pr
    where pr.player_id is not null and pr.last_seen > now() - interval '75 seconds'
  ),
  ranked as (
    select
      rank() over (order by c.best desc, c.missions desc, c.best_time asc nulls last) as rank,
      p.id as player_id,
      p.name,
      p.country,
      c.missions,
      c.best_time,
      c.best,
      n.national_rank,
      exists (select 1 from live l where l.player_id = p.id) as online
    from city c
    join public.players p on p.id = c.player_id
    left join national n on n.player_id = c.player_id
  )
  select * from ranked order by rank, name limit greatest(1, least(p_limit, 100));
$$;

-- El puesto de un jugador en el ranking de esa ciudad (nada si no la ha jugado).
create or replace function public.city_player_rank(p_level text, p_player uuid)
returns table (rank bigint, best integer, missions integer, best_time real)
language sql
stable
security invoker
set search_path = public
as $$
  with city as (
    select
      s.player_id,
      max(s.score)::integer as best,
      (count(*) filter (where s.won))::integer as missions,
      min(s.time_seconds) filter (where s.won) as best_time
    from public.scores s
    where s.level_id = p_level
    group by s.player_id
  ),
  ranked as (
    select rank() over (order by c.best desc, c.missions desc, c.best_time asc nulls last) as rank, c.*
    from city c
  )
  select rank, best, missions, best_time from ranked where player_id = p_player;
$$;

-- El mejor jugador de la semana en esa ciudad (desde el lunes).
create or replace function public.city_week_best(p_level text)
returns table (name text, country text, best integer, missions integer, best_time real)
language sql
stable
security invoker
set search_path = public
as $$
  select p.name, p.country, max(s.score)::integer as best,
    (count(*) filter (where s.won))::integer as missions,
    min(s.time_seconds) filter (where s.won) as best_time
  from public.scores s
  join public.players p on p.id = s.player_id
  where s.level_id = p_level and s.created_at >= date_trunc('week', now())
  group by p.id, p.name, p.country
  order by best desc, missions desc, best_time asc nulls last
  limit 1;
$$;

create index if not exists scores_level_idx on public.scores (level_id);

revoke all on function public.city_leaderboard(text, integer) from public, anon, authenticated;
revoke all on function public.city_player_rank(text, uuid) from public, anon, authenticated;
revoke all on function public.city_week_best(text) from public, anon, authenticated;
grant execute on function public.city_leaderboard(text, integer) to service_role;
grant execute on function public.city_player_rank(text, uuid) to service_role;
grant execute on function public.city_week_best(text) to service_role;
