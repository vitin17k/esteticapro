-- Owner-scoped, versioned workspace matching the existing application's data model.
-- Photos are compressed by the app and included in order documents. The entire
-- workspace is written atomically with optimistic revision checks.
create table if not exists public.esteticapro_workspaces (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 0 check (revision >= 0),
  vehicles jsonb not null default '[]'::jsonb check (jsonb_typeof(vehicles) = 'array'),
  employees jsonb not null default '[]'::jsonb check (jsonb_typeof(employees) = 'array'),
  services jsonb not null default '[]'::jsonb check (jsonb_typeof(services) = 'array'),
  company jsonb not null default '{}'::jsonb check (jsonb_typeof(company) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.esteticapro_workspaces enable row level security;
revoke all on table public.esteticapro_workspaces from anon, authenticated;
grant select, insert, update on table public.esteticapro_workspaces to authenticated;
create policy "owner_select_workspace" on public.esteticapro_workspaces
  for select to authenticated using (owner_id = (select auth.uid()));
create policy "owner_insert_workspace" on public.esteticapro_workspaces
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "owner_update_workspace" on public.esteticapro_workspaces
  for update to authenticated using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
