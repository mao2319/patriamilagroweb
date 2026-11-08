-- Jugar en compañía: «Otra misión juntos». Al terminar una partida el anfitrión
-- elige otro mapa y la sala sigue (mismos jugadores, mismo canal); aquí solo se
-- actualiza qué mapa se juega, para los que lleguen después.
create or replace function public.coop_move(p_room uuid, p_session uuid, p_mission text, p_level text)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
begin
  update public.coop_rooms
  set mission_id = p_mission, level_id = p_level, last_seen = now()
  where id = p_room and host_session = p_session and not closed;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'closed');
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.coop_move(uuid, uuid, text, text) from public, anon, authenticated;
grant execute on function public.coop_move(uuid, uuid, text, text) to service_role;
