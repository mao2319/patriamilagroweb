-- Jugadores en línea y visualizaciones del juego. Cada sesión del juego (una
-- por pestaña abierta) avisa cada 30 s que sigue conectada; «en línea» son las
-- que avisaron en el último minuto y pico. La primera vez que avisa cuenta una
-- visualización. Solo las usa el portal desde el servidor (llave de servicio):
-- RLS activo y sin políticas para anon/authenticated.

create table if not exists public.presence (
  session_id uuid primary key,
  last_seen timestamptz not null default now()
);

create index if not exists presence_seen_idx on public.presence (last_seen desc);

create table if not exists public.site_stats (
  key text primary key,
  value bigint not null default 0
);

alter table public.presence enable row level security;
alter table public.site_stats enable row level security;

-- Marca la sesión como conectada (y suma una visualización si es la primera
-- vez), limpia las sesiones viejas y devuelve cuántos hay en línea y el total
-- de visualizaciones.
create or replace function public.heartbeat(p_session uuid, p_visit boolean)
returns table (online integer, views bigint)
language plpgsql
security invoker
set search_path = public
as $$
begin
  insert into public.presence (session_id, last_seen)
  values (p_session, now())
  on conflict (session_id) do update set last_seen = now();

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

-- Solo el servidor (service_role) puede usar la función.
revoke all on function public.heartbeat(uuid, boolean) from public, anon, authenticated;
grant execute on function public.heartbeat(uuid, boolean) to service_role;
