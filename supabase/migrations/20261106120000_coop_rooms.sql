-- Jugar en compañía: un jugador abre una sala al empezar una misión y otros
-- (hasta 5 por sala, contando al anfitrión) se unen desde el lobby. La partida
-- en sí va por Supabase Realtime (Broadcast) en el canal secreto de la sala;
-- aquí solo se guarda quién está en cada sala para dejar entrar, avisar al
-- anfitrión y mostrar el botón «Unirse». Solo las usa el portal desde el
-- servidor (llave de servicio): RLS activo y sin políticas.

create table if not exists public.coop_rooms (
  id uuid primary key default gen_random_uuid(),
  -- Nombre del canal de Realtime (secreto: solo lo reciben los que entran).
  channel uuid not null default gen_random_uuid(),
  host_session uuid not null,
  host_player uuid,
  host_name text not null default '',
  host_country text,
  mission_id text not null,
  level_id text not null,
  max_players integer not null default 5 check (max_players between 2 and 5),
  -- El anfitrión permite que otros se unan (opción en Configuración).
  joinable boolean not null default true,
  closed boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);

create index if not exists coop_rooms_host_player_idx on public.coop_rooms (host_player) where not closed;
create index if not exists coop_rooms_host_session_idx on public.coop_rooms (host_session) where not closed;

create table if not exists public.coop_members (
  room_id uuid not null references public.coop_rooms (id) on delete cascade,
  session_id uuid not null,
  player_id uuid,
  name text not null default '',
  country text,
  joined_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  primary key (room_id, session_id)
);

alter table public.coop_rooms enable row level security;
alter table public.coop_members enable row level security;

-- Una sala está viva si el anfitrión avisó hace menos de 45 s (avisa cada 15 s);
-- un invitado sigue dentro si avisó hace menos de 45 s.

-- Miembros vivos de una sala (sin el anfitrión), para las respuestas.
create or replace function public.coop_members_of(p_room uuid)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object('session', m.session_id, 'player', m.player_id, 'name', m.name, 'country', m.country) order by m.joined_at), '[]'::jsonb)
  from public.coop_members m
  where m.room_id = p_room and m.last_seen > now() - interval '45 seconds';
$$;

-- El anfitrión abre su sala (cierra las que tuviera antes en esa pestaña).
create or replace function public.coop_open(p_session uuid, p_player uuid, p_name text, p_country text, p_mission text, p_level text, p_joinable boolean)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_room public.coop_rooms;
begin
  update public.coop_rooms set closed = true where host_session = p_session and not closed;
  if p_player is not null then
    update public.coop_rooms set closed = true where host_player = p_player and not closed;
  end if;
  insert into public.coop_rooms (host_session, host_player, host_name, host_country, mission_id, level_id, joinable)
  values (p_session, p_player, coalesce(p_name, ''), p_country, p_mission, p_level, coalesce(p_joinable, true))
  returning * into v_room;
  -- Limpieza: salas cerradas o abandonadas de hace más de un día.
  delete from public.coop_rooms where last_seen < now() - interval '1 day';
  return jsonb_build_object('room', v_room.id, 'channel', v_room.channel, 'max', v_room.max_players);
end;
$$;

-- Aviso periódico del anfitrión o de un invitado. Devuelve el estado de la sala
-- y quiénes están dentro (el anfitrión lo usa para aceptar a los que llegan).
create or replace function public.coop_beat(p_room uuid, p_session uuid, p_joinable boolean)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_room public.coop_rooms;
begin
  select * into v_room from public.coop_rooms where id = p_room;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'gone');
  end if;
  if v_room.host_session = p_session then
    update public.coop_rooms
    set last_seen = now(), joinable = coalesce(p_joinable, joinable)
    where id = p_room and not closed
    returning * into v_room;
    if not found then
      return jsonb_build_object('ok', false, 'reason', 'closed');
    end if;
  else
    if v_room.closed or v_room.last_seen < now() - interval '45 seconds' then
      return jsonb_build_object('ok', false, 'reason', 'host-left');
    end if;
    update public.coop_members set last_seen = now() where room_id = p_room and session_id = p_session;
    if not found then
      return jsonb_build_object('ok', false, 'reason', 'not-member');
    end if;
  end if;
  return jsonb_build_object('ok', true, 'host', v_room.host_session, 'members', public.coop_members_of(p_room));
end;
$$;

-- Un jugador pide unirse a la sala abierta de otro jugador (por su id).
create or replace function public.coop_join(p_host_player uuid, p_session uuid, p_player uuid, p_name text, p_country text)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_room public.coop_rooms;
  v_count integer;
begin
  select * into v_room
  from public.coop_rooms
  where host_player = p_host_player and not closed and last_seen > now() - interval '45 seconds'
  order by created_at desc
  limit 1
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'no-room');
  end if;
  if v_room.host_session = p_session or (p_player is not null and v_room.host_player = p_player) then
    return jsonb_build_object('ok', false, 'reason', 'self');
  end if;
  if not v_room.joinable then
    return jsonb_build_object('ok', false, 'reason', 'private');
  end if;
  -- Al entrar a una sala, sale de cualquier otra.
  delete from public.coop_members where session_id = p_session and room_id <> v_room.id;
  delete from public.coop_members where room_id = v_room.id and last_seen < now() - interval '45 seconds';
  select count(*) into v_count from public.coop_members where room_id = v_room.id and session_id <> p_session;
  -- El anfitrión ocupa un puesto.
  if v_count + 1 >= v_room.max_players then
    return jsonb_build_object('ok', false, 'reason', 'full');
  end if;
  insert into public.coop_members (room_id, session_id, player_id, name, country)
  values (v_room.id, p_session, p_player, coalesce(p_name, ''), p_country)
  on conflict (room_id, session_id) do update set last_seen = now(), player_id = excluded.player_id, name = excluded.name, country = excluded.country;
  return jsonb_build_object(
    'ok', true,
    'room', v_room.id,
    'channel', v_room.channel,
    'mission', v_room.mission_id,
    'level', v_room.level_id,
    'host', v_room.host_session,
    'hostName', v_room.host_name,
    'hostCountry', v_room.host_country,
    'max', v_room.max_players,
    'members', public.coop_members_of(v_room.id)
  );
end;
$$;

-- Salir: el anfitrión cierra la sala; un invitado solo sale de ella.
create or replace function public.coop_leave(p_room uuid, p_session uuid)
returns void
language sql
security invoker
set search_path = public
as $$
  update public.coop_rooms set closed = true where id = p_room and host_session = p_session;
  delete from public.coop_members where room_id = p_room and session_id = p_session;
$$;

-- Salas a las que se puede entrar ahora, por jugador anfitrión (para el botón
-- «Unirse» del lobby): abiertas, vivas, públicas y con puesto libre.
create or replace function public.coop_open_rooms()
returns table (host_player uuid, mission_id text, level_id text, players integer, max_players integer)
language sql
stable
security invoker
set search_path = public
as $$
  select r.host_player, r.mission_id, r.level_id,
    1 + (select count(*)::integer from public.coop_members m where m.room_id = r.id and m.last_seen > now() - interval '45 seconds'),
    r.max_players
  from public.coop_rooms r
  where not r.closed and r.joinable and r.host_player is not null and r.last_seen > now() - interval '45 seconds';
$$;

revoke all on function public.coop_members_of(uuid) from public, anon, authenticated;
revoke all on function public.coop_open(uuid, uuid, text, text, text, text, boolean) from public, anon, authenticated;
revoke all on function public.coop_beat(uuid, uuid, boolean) from public, anon, authenticated;
revoke all on function public.coop_join(uuid, uuid, uuid, text, text) from public, anon, authenticated;
revoke all on function public.coop_leave(uuid, uuid) from public, anon, authenticated;
revoke all on function public.coop_open_rooms() from public, anon, authenticated;
grant execute on function public.coop_members_of(uuid) to service_role;
grant execute on function public.coop_open(uuid, uuid, text, text, text, text, boolean) to service_role;
grant execute on function public.coop_beat(uuid, uuid, boolean) to service_role;
grant execute on function public.coop_join(uuid, uuid, uuid, text, text) to service_role;
grant execute on function public.coop_leave(uuid, uuid) to service_role;
grant execute on function public.coop_open_rooms() to service_role;
