-- Tabela de teste de infraestrutura (facilmente removível: drop table public.infra_notes cascade).
-- Cada usuário (inclusive visitante anônimo) enxerga e altera somente as próprias linhas.

create table public.infra_notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  body text not null default '',
  done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index infra_notes_owner_created_idx on public.infra_notes (owner_id, created_at desc);

alter table public.infra_notes enable row level security;

-- Visitantes anônimos usam o papel "authenticated". Para exigir conta permanente em uma tabela,
-- acrescente à política: and (select (auth.jwt() ->> 'is_anonymous')::boolean) is not true
create policy "infra_notes_select_own" on public.infra_notes for select to authenticated
  using (owner_id = (select auth.uid()));
create policy "infra_notes_insert_own" on public.infra_notes for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "infra_notes_update_own" on public.infra_notes for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "infra_notes_delete_own" on public.infra_notes for delete to authenticated
  using (owner_id = (select auth.uid()));

revoke all on public.infra_notes from anon;
grant select, insert, update, delete on public.infra_notes to authenticated;

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger infra_notes_set_updated_at before update on public.infra_notes
  for each row execute function public.set_updated_at();

-- Gera dados sintéticos para o usuário atual (security invoker: respeita a RLS).
create function public.infra_seed_notes() returns integer
language plpgsql security invoker set search_path = '' as $$
declare n integer;
begin
  insert into public.infra_notes (title, body) values
    ('Revisar indicadores do trimestre', 'Dado sintético.'),
    ('Alinhar prioridades com a equipe', 'Dado sintético.'),
    ('Validar protótipo no celular', 'Dado sintético.');
  get diagnostics n = row_count;
  return n;
end $$;

revoke execute on function public.infra_seed_notes() from public, anon;
grant execute on function public.infra_seed_notes() to authenticated;

-- Tempo real (respeita a RLS: cada usuário só recebe os próprios eventos).
alter publication supabase_realtime add table public.infra_notes;
