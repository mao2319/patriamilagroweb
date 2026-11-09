-- Monedas regaladas a una cuenta (soporte/premios): el juego las cobra una sola vez.
create table if not exists public.coin_grants (
  id bigint generated always as identity primary key,
  email text not null references public.accounts (email) on delete cascade,
  amount integer not null check (amount > 0 and amount <= 1000000),
  note text,
  created_at timestamptz not null default now(),
  claimed_at timestamptz
);
create index if not exists coin_grants_pending on public.coin_grants (email) where claimed_at is null;
alter table public.coin_grants enable row level security;

-- Marca como cobradas las pendientes de ese correo y devuelve cuántas monedas eran (atómico).
create or replace function public.claim_coin_grants(p_email text)
returns integer
language sql
security definer
set search_path = public
as $$
  with claimed as (
    update public.coin_grants set claimed_at = now()
    where email = lower(p_email) and claimed_at is null
    returning amount
  )
  select coalesce(sum(amount), 0)::integer from claimed;
$$;
revoke all on function public.claim_coin_grants(text) from public, anon, authenticated;
grant execute on function public.claim_coin_grants(text) to service_role;

insert into public.coin_grants (email, amount, note)
select 'niyi.campos.oviedo@gmail.com', 10000, 'Regalo del administrador'
where exists (select 1 from public.accounts where email = 'niyi.campos.oviedo@gmail.com')
  and not exists (select 1 from public.coin_grants where email = 'niyi.campos.oviedo@gmail.com' and note = 'Regalo del administrador');
