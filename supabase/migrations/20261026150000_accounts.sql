-- Cuentas con correo (opcionales) para guardar el progreso y jugar en otro
-- dispositivo. El portal manda un código de 6 dígitos con Resend; al
-- confirmarlo, el correo queda unido al jugador del ranking y el progreso se
-- guarda en la nube. Solo las usa el portal desde el servidor (llave de
-- servicio): RLS activo y sin políticas para anon/authenticated.

-- Códigos enviados (se guarda el hash, no el código) con vencimiento e intentos.
create table if not exists public.email_codes (
  email text primary key,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  sent_at timestamptz not null default now()
);

-- Una cuenta por correo, unida a un jugador del ranking.
create table if not exists public.accounts (
  email text primary key,
  player_id uuid not null references public.players (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists accounts_player_idx on public.accounts (player_id);

-- Sesiones de los dispositivos conectados a una cuenta (hash del token).
create table if not exists public.account_tokens (
  token_hash text primary key,
  email text not null references public.accounts (email) on delete cascade,
  created_at timestamptz not null default now(),
  last_used timestamptz not null default now()
);

-- Más secretos para el mismo jugador: cada dispositivo que entra con la cuenta
-- recibe el suyo (el ranking acepta cualquiera de ellos).
create table if not exists public.player_secrets (
  secret_hash text primary key,
  player_id uuid not null references public.players (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists player_secrets_player_idx on public.player_secrets (player_id);

-- Progreso en la nube (monedas, XP, compras, lo equipado, niveles…), en JSON.
create table if not exists public.cloud_profiles (
  email text primary key references public.accounts (email) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.email_codes enable row level security;
alter table public.accounts enable row level security;
alter table public.account_tokens enable row level security;
alter table public.player_secrets enable row level security;
alter table public.cloud_profiles enable row level security;
