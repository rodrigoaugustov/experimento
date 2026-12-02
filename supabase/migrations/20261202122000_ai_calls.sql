-- Registro de chamadas à Edge Function "ai" para limitar uso por usuário.
-- RLS ligada e nenhuma política: só o service role (dentro da função) lê e grava.
create table public.ai_calls (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index ai_calls_user_created_idx on public.ai_calls (user_id, created_at desc);

alter table public.ai_calls enable row level security;
revoke all on public.ai_calls from anon, authenticated;
