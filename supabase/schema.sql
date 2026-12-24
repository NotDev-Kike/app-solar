create table if not exists public.solardesk_user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.solardesk_user_data enable row level security;

revoke all on table public.solardesk_user_data from anon;
revoke all on table public.solardesk_user_data from public;
grant select, insert, update on table public.solardesk_user_data to authenticated;

create policy "Users can read only their own SolarDesk data"
  on public.solardesk_user_data
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert only their own SolarDesk data"
  on public.solardesk_user_data
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update only their own SolarDesk data"
  on public.solardesk_user_data
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
