-- El ranking muestra a todos los jugadores que han entrado al juego (se
-- inscriben solos al llegar al lobby), aunque todavía no tengan puntaje: van
-- con 0, después de los que ya jugaron. Semanal: el mejor puntaje de la semana
-- (0 si esta semana no ha jugado).

create or replace function public.leaderboard(p_scope text, p_country text, p_limit integer)
returns table (rank bigint, player_id uuid, name text, country text, best integer)
language sql
stable
security invoker
set search_path = public
as $$
  with best as (
    select s.player_id, max(s.score)::integer as best
    from public.scores s
    where p_scope <> 'weekly' or s.created_at >= date_trunc('week', now())
    group by s.player_id
  ),
  ranked as (
    select rank() over (order by coalesce(b.best, 0) desc) as rank, p.id as player_id, p.name, p.country, coalesce(b.best, 0) as best
    from public.players p
    left join best b on b.player_id = p.id
    where p_scope <> 'country' or p.country = p_country
  )
  select * from ranked order by rank, name limit greatest(1, least(p_limit, 100));
$$;

create or replace function public.player_rank(p_scope text, p_country text, p_player uuid)
returns table (rank bigint, best integer)
language sql
stable
security invoker
set search_path = public
as $$
  with best as (
    select s.player_id, max(s.score)::integer as best
    from public.scores s
    where p_scope <> 'weekly' or s.created_at >= date_trunc('week', now())
    group by s.player_id
  ),
  ranked as (
    select rank() over (order by coalesce(b.best, 0) desc) as rank, p.id as player_id, coalesce(b.best, 0) as best
    from public.players p
    left join best b on b.player_id = p.id
    where p_scope <> 'country' or p.country = p_country
  )
  select rank, best from ranked where player_id = p_player;
$$;

revoke all on function public.leaderboard(text, text, integer) from public, anon, authenticated;
revoke all on function public.player_rank(text, text, uuid) from public, anon, authenticated;
grant execute on function public.leaderboard(text, text, integer) to service_role;
grant execute on function public.player_rank(text, text, uuid) to service_role;
