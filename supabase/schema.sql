create table if not exists public.solardesk_projects (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  name text not null,
  client text not null,
  location text not null default '',
  capacity numeric(12, 3) not null default 0,
  status text not null default 'Nueva consulta',
  start_date date,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  extra jsonb not null default '{}'::jsonb,
  primary key (user_id, id)
);

create table if not exists public.solardesk_quotes (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  client text not null,
  created_at timestamptz not null default now(),
  monthly_kwh numeric(14, 3) not null default 0,
  rate numeric(14, 4) not null default 0,
  has_tariff boolean not null default false,
  panel_watt numeric(10, 2) not null default 550,
  panel_count integer not null default 0,
  capacity numeric(12, 3) not null default 0,
  monthly_production numeric(14, 3) not null default 0,
  monthly_savings numeric(14, 2) not null default 0,
  panel_cost numeric(14, 2) not null default 0,
  installation_cost numeric(14, 2) not null default 0,
  other_costs numeric(14, 2) not null default 0,
  total numeric(14, 2) not null default 0,
  currency text not null default 'HNL' check (currency in ('HNL', 'USD')),
  exchange_rate numeric(12, 6),
  status text not null default 'Borrador',
  extra jsonb not null default '{}'::jsonb,
  primary key (user_id, id)
);

create table if not exists public.solardesk_feedback (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  created_at timestamptz not null default now(),
  category text not null,
  title text not null,
  description text not null,
  status text not null default 'Pendiente',
  extra jsonb not null default '{}'::jsonb,
  primary key (user_id, id)
);

create table if not exists public.solardesk_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  country text not null default 'Honduras',
  engineer_name text not null default '',
  company_name text not null default '',
  phone text not null default '',
  email text not null default '',
  default_currency text not null default 'HNL' check (default_currency in ('HNL', 'USD')),
  usd_to_hnl numeric(12, 6),
  theme text not null default 'dark' check (theme in ('light', 'dark')),
  updated_at timestamptz not null default now(),
  extra jsonb not null default '{}'::jsonb
);

alter table public.solardesk_projects enable row level security;
alter table public.solardesk_quotes enable row level security;
alter table public.solardesk_feedback enable row level security;
alter table public.solardesk_settings enable row level security;

revoke all on table public.solardesk_projects from anon, public;
revoke all on table public.solardesk_quotes from anon, public;
revoke all on table public.solardesk_feedback from anon, public;
revoke all on table public.solardesk_settings from anon, public;

grant select, insert, update, delete on table public.solardesk_projects to authenticated;
grant select, insert, update, delete on table public.solardesk_quotes to authenticated;
grant select, insert, update, delete on table public.solardesk_feedback to authenticated;
grant select, insert, update, delete on table public.solardesk_settings to authenticated;

drop policy if exists "Users can manage their own SolarDesk projects" on public.solardesk_projects;
create policy "Users can manage their own SolarDesk projects"
  on public.solardesk_projects for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own SolarDesk quotes" on public.solardesk_quotes;
create policy "Users can manage their own SolarDesk quotes"
  on public.solardesk_quotes for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own SolarDesk feedback" on public.solardesk_feedback;
create policy "Users can manage their own SolarDesk feedback"
  on public.solardesk_feedback for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can manage their own SolarDesk settings" on public.solardesk_settings;
create policy "Users can manage their own SolarDesk settings"
  on public.solardesk_settings for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create or replace function public.save_solardesk_data(
  p_projects jsonb,
  p_quotes jsonb,
  p_feedback jsonb,
  p_settings jsonb
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if coalesce(jsonb_typeof(p_projects), '') <> 'array'
    or coalesce(jsonb_typeof(p_quotes), '') <> 'array'
    or coalesce(jsonb_typeof(p_feedback), '') <> 'array'
    or coalesce(jsonb_typeof(p_settings), '') <> 'object' then
    raise exception 'Invalid SolarDesk data format';
  end if;

  delete from public.solardesk_projects where user_id = v_user_id;
  insert into public.solardesk_projects (
    user_id, id, name, client, location, capacity, status, start_date, notes,
    created_at, updated_at, extra
  )
  select
    v_user_id,
    item->>'id',
    coalesce(item->>'name', ''),
    coalesce(item->>'client', ''),
    coalesce(item->>'location', ''),
    coalesce(nullif(item->>'capacity', '')::numeric, 0),
    coalesce(item->>'status', 'Nueva consulta'),
    nullif(item->>'startDate', '')::date,
    coalesce(item->>'notes', ''),
    coalesce(nullif(item->>'createdAt', '')::timestamptz, now()),
    coalesce(nullif(item->>'updatedAt', '')::timestamptz, now()),
    item - array['id', 'name', 'client', 'location', 'capacity', 'status', 'startDate', 'notes', 'createdAt', 'updatedAt']
  from jsonb_array_elements(p_projects) as projects(item);

  delete from public.solardesk_quotes where user_id = v_user_id;
  insert into public.solardesk_quotes (
    user_id, id, client, created_at, monthly_kwh, rate, has_tariff, panel_watt,
    panel_count, capacity, monthly_production, monthly_savings, panel_cost,
    installation_cost, other_costs, total, currency, exchange_rate, status, extra
  )
  select
    v_user_id,
    item->>'id',
    coalesce(item->>'client', ''),
    coalesce(nullif(item->>'createdAt', '')::timestamptz, now()),
    coalesce(nullif(item->>'monthlyKwh', '')::numeric, 0),
    coalesce(nullif(item->>'rate', '')::numeric, 0),
    coalesce(nullif(item->>'hasTariff', '')::boolean, false),
    coalesce(nullif(item->>'panelWatt', '')::numeric, 550),
    coalesce(nullif(item->>'panelCount', '')::integer, 0),
    coalesce(nullif(item->>'capacity', '')::numeric, 0),
    coalesce(nullif(item->>'monthlyProduction', '')::numeric, 0),
    coalesce(nullif(item->>'monthlySavings', '')::numeric, 0),
    coalesce(nullif(item->>'panelCost', '')::numeric, 0),
    coalesce(nullif(item->>'installationCost', '')::numeric, 0),
    coalesce(nullif(item->>'otherCosts', '')::numeric, 0),
    coalesce(nullif(item->>'total', '')::numeric, 0),
    case when item->>'currency' in ('HNL', 'USD') then item->>'currency' else 'HNL' end,
    nullif(item->>'exchangeRate', '')::numeric,
    coalesce(item->>'status', 'Borrador'),
    item - array['id', 'client', 'createdAt', 'monthlyKwh', 'rate', 'hasTariff', 'panelWatt', 'panelCount', 'capacity', 'monthlyProduction', 'monthlySavings', 'panelCost', 'installationCost', 'otherCosts', 'total', 'currency', 'exchangeRate', 'status']
  from jsonb_array_elements(p_quotes) as quotes(item);

  delete from public.solardesk_feedback where user_id = v_user_id;
  insert into public.solardesk_feedback (
    user_id, id, created_at, category, title, description, status, extra
  )
  select
    v_user_id,
    item->>'id',
    coalesce(nullif(item->>'createdAt', '')::timestamptz, now()),
    coalesce(item->>'category', 'Opinión'),
    coalesce(item->>'title', ''),
    coalesce(item->>'description', ''),
    coalesce(item->>'status', 'Pendiente'),
    item - array['id', 'createdAt', 'category', 'title', 'description', 'status']
  from jsonb_array_elements(p_feedback) as feedback(item);

  insert into public.solardesk_settings (
    user_id, country, engineer_name, company_name, phone, email,
    default_currency, usd_to_hnl, theme, updated_at, extra
  )
  values (
    v_user_id,
    coalesce(nullif(p_settings->>'country', ''), 'Honduras'),
    coalesce(p_settings->>'engineerName', ''),
    coalesce(p_settings->>'companyName', ''),
    coalesce(p_settings->>'phone', ''),
    coalesce(p_settings->>'email', ''),
    case when p_settings->>'defaultCurrency' in ('HNL', 'USD') then p_settings->>'defaultCurrency' else 'HNL' end,
    nullif(p_settings->>'usdToHnl', '')::numeric,
    case when p_settings->>'theme' in ('light', 'dark') then p_settings->>'theme' else 'dark' end,
    now(),
    p_settings - array['country', 'engineerName', 'companyName', 'phone', 'email', 'defaultCurrency', 'usdToHnl', 'theme']
  )
  on conflict (user_id) do update set
    country = excluded.country,
    engineer_name = excluded.engineer_name,
    company_name = excluded.company_name,
    phone = excluded.phone,
    email = excluded.email,
    default_currency = excluded.default_currency,
    usd_to_hnl = excluded.usd_to_hnl,
    theme = excluded.theme,
    updated_at = excluded.updated_at,
    extra = excluded.extra;
end;
$$;

revoke all on function public.save_solardesk_data(jsonb, jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.save_solardesk_data(jsonb, jsonb, jsonb, jsonb) to authenticated;
