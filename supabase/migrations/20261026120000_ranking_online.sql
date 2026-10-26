-- El ranking marca con un punto verde a los jugadores que están conectados:
-- cada sesión del juego avisa, además, qué jugador es (su id del ranking).

alter table public.presence add column if not exists player_id uuid;
create index if not exists presence_player_idx on public.presence (player_id);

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

-- El ranking devuelve también si cada jugador está en línea (cambia el tipo: se recrea).
drop function if exists public.leaderboard(text, text, integer);

create function public.leaderboard(p_scope text, p_country text, p_limit integer)
returns table (rank bigint, player_id uuid, name text, country text, best integer, online boolean)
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
  live as (
    select distinct pr.player_id
    from public.presence pr
    where pr.player_id is not null and pr.last_seen > now() - interval '75 seconds'
  ),
  ranked as (
    select
      rank() over (order by coalesce(b.best, 0) desc) as rank,
      p.id as player_id,
      p.name,
      p.country,
      coalesce(b.best, 0) as best,
      exists (select 1 from live l where l.player_id = p.id) as online
    from public.players p
    left join best b on b.player_id = p.id
    where p_scope <> 'country' or p.country = p_country
  )
  select * from ranked order by rank, name limit greatest(1, least(p_limit, 100));
$$;

revoke all on function public.leaderboard(text, text, integer) from public, anon, authenticated;
grant execute on function public.leaderboard(text, text, integer) to service_role;
